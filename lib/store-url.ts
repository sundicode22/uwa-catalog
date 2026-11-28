import type { Store } from "@/types/domain"
import { getSiteName, getSiteUrl } from "@/lib/seo/site"
import { getProductPath, getStorePath } from "@/lib/seo/paths"

export { getStorePath }

export function getStorefrontOrigin(store: Pick<Store, "customDomain" | "domainStatus">) {
  if (store.domainStatus === "active" && store.customDomain) {
    return `https://${store.customDomain.replace(/^https?:\/\//, "")}`
  }
  return getSiteUrl()
}

export function getStoreUrl(
  slug: string,
  origin?: string,
  store?: Pick<Store, "customDomain" | "domainStatus" | "slug">
) {
  if (store?.domainStatus === "active" && store.customDomain) {
    return `https://${store.customDomain.replace(/^https?:\/\//, "")}/`
  }
  const base =
    origin ??
    (typeof window !== "undefined" ? window.location.origin : getSiteUrl())
  return `${base}${getStorePath(slug)}`
}

export function getProductShareUrl(
  store: Pick<Store, "slug" | "customDomain" | "domainStatus">,
  productSlug: string
) {
  if (store.domainStatus === "active" && store.customDomain) {
    return `https://${store.customDomain.replace(/^https?:\/\//, "")}/products/${productSlug}`
  }
  return `${getSiteUrl()}${getProductPath(store.slug, productSlug)}`
}

export async function copyStoreLink(url: string) {
  const { toast } = await import("sonner")
  await navigator.clipboard.writeText(url)
  toast.success("Link copied to clipboard")
}

export async function shareStoreLink(store: Store, url: string) {
  if (navigator.share) {
    try {
      await navigator.share({
        title: store.name,
        text: `Browse ${store.name} on ${getSiteName()}`,
        url,
      })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return
    }
  }
  await copyStoreLink(url)
}

export async function shareProductLink(input: {
  productName: string
  priceLabel: string
  url: string
}) {
  const text = `${input.productName} — ${input.priceLabel}\n${input.url}`
  if (navigator.share) {
    try {
      await navigator.share({
        title: input.productName,
        text,
        url: input.url,
      })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return
    }
  }
  const wa = `https://wa.me/?text=${encodeURIComponent(text)}`
  window.open(wa, "_blank", "noopener,noreferrer")
}
