import { and, eq } from "drizzle-orm"
import { db, paymentProviderConfigs } from "@/lib/db"
import { badRequest, notFound } from "@/server/elysia/plugins/errors"
import { tenancyService } from "@/server/services/tenancy.service"
import {
  detectFapshiEnvironment,
  verifyFapshiCredentials,
  type FapshiCredentials,
  type FapshiEnvironment,
} from "./fapshi.client"

type FapshiStoredConfig = {
  apiUser: string
  apiKey: string
  environment: FapshiEnvironment
  webhookSecret?: string
}

function maskSecret(value: string) {
  if (value.length <= 8) return "••••••••"
  return `${value.slice(0, 4)}••••${value.slice(-4)}`
}

function serializePublic(
  row: typeof paymentProviderConfigs.$inferSelect,
  includeSecrets = false
) {
  const config = (row.encryptedConfig ?? {}) as Partial<FapshiStoredConfig>
  return {
    id: row.id,
    storeId: row.storeId,
    provider: "fapshi" as const,
    region: row.region,
    isEnabled: row.isEnabled,
    environment: (config.environment ?? "sandbox") as FapshiEnvironment,
    apiUser: config.apiUser ?? "",
    apiKeyMasked: config.apiKey ? maskSecret(config.apiKey) : null,
    hasApiKey: Boolean(config.apiKey),
    hasWebhookSecret: Boolean(config.webhookSecret),
    webhookSecretMasked: config.webhookSecret
      ? maskSecret(config.webhookSecret)
      : null,
    ...(includeSecrets
      ? {
          apiKey: config.apiKey ?? null,
          webhookSecret: config.webhookSecret ?? null,
        }
      : {}),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export const fapshiService = {
  async getConfig(storeId: string, userId?: string) {
    if (userId) await tenancyService.assertStoreOwner(storeId, userId)
    const [row] = await db
      .select()
      .from(paymentProviderConfigs)
      .where(
        and(
          eq(paymentProviderConfigs.storeId, storeId),
          eq(paymentProviderConfigs.provider, "fapshi")
        )
      )
    return row ? serializePublic(row) : null
  },

  /** Server-only — returns raw credentials for future checkout/webhook use. */
  async getCredentials(storeId: string): Promise<FapshiCredentials | null> {
    const [row] = await db
      .select()
      .from(paymentProviderConfigs)
      .where(
        and(
          eq(paymentProviderConfigs.storeId, storeId),
          eq(paymentProviderConfigs.provider, "fapshi"),
          eq(paymentProviderConfigs.isEnabled, true)
        )
      )
    if (!row) return null
    const config = (row.encryptedConfig ?? {}) as Partial<FapshiStoredConfig>
    if (!config.apiUser || !config.apiKey) return null
    return {
      apiUser: config.apiUser,
      apiKey: config.apiKey,
      environment: config.environment ?? detectFapshiEnvironment(config.apiKey),
      webhookSecret: config.webhookSecret ?? null,
    }
  },

  async upsertSetup(
    userId: string,
    storeId: string,
    input: {
      apiUser: string
      apiKey?: string
      environment?: FapshiEnvironment
      webhookSecret?: string | null
      isEnabled?: boolean
      verify?: boolean
    }
  ) {
    await tenancyService.assertStoreOwner(storeId, userId)

    const apiUser = input.apiUser.trim()
    if (!apiUser) badRequest("Fapshi API user is required")

    const [existing] = await db
      .select()
      .from(paymentProviderConfigs)
      .where(
        and(
          eq(paymentProviderConfigs.storeId, storeId),
          eq(paymentProviderConfigs.provider, "fapshi")
        )
      )

    const existingConfig = (existing?.encryptedConfig ??
      {}) as Partial<FapshiStoredConfig>
    const apiKey = (input.apiKey?.trim() || existingConfig.apiKey || "").trim()
    if (!apiKey) badRequest("Fapshi API key is required")

    const environment =
      input.environment ?? detectFapshiEnvironment(apiKey)

    if (input.verify !== false) {
      const check = await verifyFapshiCredentials({
        apiUser,
        apiKey,
        environment,
      })
      if (!check.ok) {
        badRequest(check.error)
      }
    }

    const nextConfig: FapshiStoredConfig = {
      apiUser,
      apiKey,
      environment,
      ...(input.webhookSecret !== undefined
        ? {
            webhookSecret: input.webhookSecret?.trim() || undefined,
          }
        : existingConfig.webhookSecret
          ? { webhookSecret: existingConfig.webhookSecret }
          : {}),
    }

    if (existing) {
      const [row] = await db
        .update(paymentProviderConfigs)
        .set({
          region: "CM",
          encryptedConfig: nextConfig,
          isEnabled: input.isEnabled ?? existing.isEnabled,
          updatedAt: new Date(),
        })
        .where(eq(paymentProviderConfigs.id, existing.id))
        .returning()
      return serializePublic(row)
    }

    const [row] = await db
      .insert(paymentProviderConfigs)
      .values({
        storeId,
        provider: "fapshi",
        region: "CM",
        encryptedConfig: nextConfig,
        isEnabled: input.isEnabled ?? false,
      })
      .returning()

    return serializePublic(row)
  },

  async setEnabled(userId: string, storeId: string, isEnabled: boolean) {
    await tenancyService.assertStoreOwner(storeId, userId)
    const [existing] = await db
      .select()
      .from(paymentProviderConfigs)
      .where(
        and(
          eq(paymentProviderConfigs.storeId, storeId),
          eq(paymentProviderConfigs.provider, "fapshi")
        )
      )
    if (!existing) notFound("Connect Fapshi credentials before enabling")

    const config = (existing.encryptedConfig ?? {}) as Partial<FapshiStoredConfig>
    if (!config.apiUser || !config.apiKey) {
      badRequest("Add your Fapshi API user and key before enabling")
    }

    const [row] = await db
      .update(paymentProviderConfigs)
      .set({ isEnabled, updatedAt: new Date() })
      .where(eq(paymentProviderConfigs.id, existing.id))
      .returning()

    return serializePublic(row)
  },

  async disconnect(userId: string, storeId: string) {
    await tenancyService.assertStoreOwner(storeId, userId)
    await db
      .delete(paymentProviderConfigs)
      .where(
        and(
          eq(paymentProviderConfigs.storeId, storeId),
          eq(paymentProviderConfigs.provider, "fapshi")
        )
      )
    return { ok: true as const }
  },
}
