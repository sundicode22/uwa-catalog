import { randomBytes } from "crypto"
import { resolveTxt } from "dns/promises"
import { and, eq, ne, isNotNull } from "drizzle-orm"
import { db, stores } from "@/lib/db"
import { badRequest, forbidden, notFound } from "@/server/elysia/plugins/errors"
import { subscriptionService } from "./subscription.service"
import { tenancyService } from "./tenancy.service"
import { serializeStore } from "@/server/lib/serializers"

function normalizeHostname(raw: string) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/\.$/, "")
}

function isValidHostname(host: string) {
  if (!host || host.length > 253) return false
  if (host.includes("localhost") || host.includes(" ")) return false
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(host)
}

function platformHosts() {
  const hosts = new Set(
    [
      process.env.NEXT_PUBLIC_APP_HOST,
      process.env.VERCEL_URL,
      "localhost",
      "127.0.0.1",
    ]
      .filter(Boolean)
      .map((h) => normalizeHostname(String(h)))
  )
  return hosts
}

function verificationHost(domain: string) {
  return `_uwa-catalog-verify.${domain}`
}

function cnameTarget() {
  return (
    process.env.DOMAIN_CNAME_TARGET?.trim() ||
    "cname.vercel-dns.com"
  ).toLowerCase()
}

export const domainService = {
  normalizeHostname,
  platformHosts,
  verificationHost,
  cnameTarget,

  async getByCustomDomain(hostname: string) {
    const host = normalizeHostname(hostname)
    if (!host || platformHosts().has(host)) return null
    const [store] = await db
      .select()
      .from(stores)
      .where(
        and(
          eq(stores.customDomain, host),
          eq(stores.domainStatus, "active")
        )
      )
    return store ?? null
  },

  async setDomain(userId: string, storeId: string, rawDomain: string) {
    await tenancyService.assertStoreOwner(storeId, userId)
    const plan = await subscriptionService.getEffectivePlan(userId)
    if (plan !== "premium") {
      forbidden("Custom domains require a Premium plan")
    }

    const domain = normalizeHostname(rawDomain)
    if (!isValidHostname(domain)) {
      badRequest("Enter a valid domain like shop.yourbrand.com")
    }
    if (platformHosts().has(domain)) {
      badRequest("That domain is reserved for the platform")
    }

    const [taken] = await db
      .select({ id: stores.id })
      .from(stores)
      .where(and(eq(stores.customDomain, domain), ne(stores.id, storeId)))
    if (taken) badRequest("This domain is already connected to another store")

    const token = `uwa_${randomBytes(16).toString("hex")}`
    const [store] = await db
      .update(stores)
      .set({
        customDomain: domain,
        domainStatus: "pending_dns",
        domainVerificationToken: token,
        domainVerifiedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(stores.id, storeId))
      .returning()

    return {
      store: serializeStore(store),
      dns: {
        cnameHost: domain,
        cnameTarget: cnameTarget(),
        txtHost: verificationHost(domain),
        txtValue: token,
      },
    }
  },

  async clearDomain(userId: string, storeId: string) {
    await tenancyService.assertStoreOwner(storeId, userId)
    const [store] = await db
      .update(stores)
      .set({
        customDomain: null,
        domainStatus: "none",
        domainVerificationToken: null,
        domainVerifiedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(stores.id, storeId))
      .returning()
    if (!store) notFound("Store not found")
    return serializeStore(store)
  },

  async verifyDomain(userId: string, storeId: string) {
    await tenancyService.assertStoreOwner(storeId, userId)
    const store = await tenancyService.getOwnedStore(storeId, userId)
    if (!store.customDomain || !store.domainVerificationToken) {
      badRequest("Add a domain before verifying")
    }

    await db
      .update(stores)
      .set({ domainStatus: "verifying", updatedAt: new Date() })
      .where(eq(stores.id, storeId))

    const txtHost = verificationHost(store.customDomain)
    let txtOk = false
    let txtError: string | null = null
    try {
      const records = await resolveTxt(txtHost)
      const flat = records.map((parts) => parts.join(""))
      txtOk = flat.some((value) => value.includes(store.domainVerificationToken!))
      if (!txtOk) txtError = `TXT record at ${txtHost} does not match`
    } catch (error) {
      txtError =
        error instanceof Error
          ? `Could not resolve TXT for ${txtHost}: ${error.message}`
          : `Could not resolve TXT for ${txtHost}`
    }

    if (!txtOk) {
      const [failed] = await db
        .update(stores)
        .set({ domainStatus: "error", updatedAt: new Date() })
        .where(eq(stores.id, storeId))
        .returning()
      return {
        store: serializeStore(failed),
        verified: false,
        error: txtError,
        dns: {
          cnameHost: store.customDomain,
          cnameTarget: cnameTarget(),
          txtHost,
          txtValue: store.domainVerificationToken,
        },
      }
    }

    await attachVercelDomain(store.customDomain).catch(() => null)

    const [active] = await db
      .update(stores)
      .set({
        domainStatus: "active",
        domainVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(stores.id, storeId))
      .returning()

    return {
      store: serializeStore(active),
      verified: true,
      error: null,
      dns: {
        cnameHost: store.customDomain,
        cnameTarget: cnameTarget(),
        txtHost,
        txtValue: store.domainVerificationToken,
      },
    }
  },

  async listActiveCustomDomainStores() {
    return db
      .select({
        id: stores.id,
        slug: stores.slug,
        customDomain: stores.customDomain,
        updatedAt: stores.updatedAt,
      })
      .from(stores)
      .where(
        and(
          eq(stores.domainStatus, "active"),
          isNotNull(stores.customDomain),
          eq(stores.isPublished, true)
        )
      )
  },
}

async function attachVercelDomain(domain: string) {
  const token = process.env.VERCEL_TOKEN
  const projectId = process.env.VERCEL_PROJECT_ID
  if (!token || !projectId) return

  const teamId = process.env.VERCEL_TEAM_ID
  const qs = teamId ? `?teamId=${encodeURIComponent(teamId)}` : ""
  await fetch(
    `https://api.vercel.com/v10/projects/${encodeURIComponent(projectId)}/domains${qs}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: domain }),
    }
  )
}
