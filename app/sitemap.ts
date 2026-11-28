import type { MetadataRoute } from "next"
import {
  catalogEntryPath,
  getPublicCatalogIndex,
} from "@/lib/catalog/get-public-catalog-index"
import { db, stores } from "@/lib/db"
import { and, eq, isNotNull } from "drizzle-orm"
import { routing } from "@/i18n/routing"
import { absoluteUrl } from "@/lib/seo/site"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [entries, customDomainStores] = await Promise.all([
    getPublicCatalogIndex(),
    db
      .select({
        customDomain: stores.customDomain,
        updatedAt: stores.updatedAt,
      })
      .from(stores)
      .where(
        and(
          eq(stores.isPublished, true),
          eq(stores.domainStatus, "active"),
          isNotNull(stores.customDomain)
        )
      ),
  ])
  const now = new Date()

  const homeUrls: MetadataRoute.Sitemap = routing.locales.map((locale) => ({
    url:
      locale === routing.defaultLocale
        ? absoluteUrl("/")
        : absoluteUrl(`/${locale}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 1,
  }))

  const legalSlugs = ["terms", "privacy", "merchant", "cookies"] as const
  const legalUrls: MetadataRoute.Sitemap = routing.locales.flatMap((locale) =>
    legalSlugs.map((slug) => ({
      url:
        locale === routing.defaultLocale
          ? absoluteUrl(`/legal/${slug}`)
          : absoluteUrl(`/${locale}/legal/${slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    }))
  )

  const catalogUrls: MetadataRoute.Sitemap = entries.map((entry) => ({
    url: absoluteUrl(catalogEntryPath(entry)),
    lastModified: entry.updatedAt,
    changeFrequency: entry.type === "product" ? "weekly" : "daily",
    priority: entry.type === "product" ? 0.8 : 0.9,
  }))

  const domainUrls: MetadataRoute.Sitemap = customDomainStores
    .filter((row) => row.customDomain)
    .map((row) => {
      const host = row.customDomain!.replace(/^https?:\/\//, "").replace(/\/$/, "")
      return {
        url: `https://${host}/`,
        lastModified: row.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.95,
      }
    })

  return [...homeUrls, ...legalUrls, ...catalogUrls, ...domainUrls]
}
