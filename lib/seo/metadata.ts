import type { Metadata } from "next"
import { absoluteUrl, getSiteName } from "./site"
import { getProductPath, getStorePath } from "./paths"
import { buildProductDescription, buildStoreDescription } from "./text"
import { toOgImageUrl } from "./og-image"

type ProductImage = { url: string; publicId: string }

function buildRobots(indexable: boolean): Metadata["robots"] {
  if (indexable) {
    return {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    }
  }

  return { index: false, follow: false }
}

function buildOpenGraphImage(url: string, alt: string) {
  return [{ url: toOgImageUrl(url), width: 1200, height: 630, alt }]
}

function storefrontOrigin(customDomain?: string | null) {
  if (customDomain) return `https://${customDomain.replace(/^https?:\/\//, "")}`
  return null
}

export function buildPrivateMetadata(title: string): Metadata {
  return {
    title: { absolute: `${title} | ${getSiteName()}` },
    robots: buildRobots(false),
  }
}

export function buildStoreMetadata({
  storeName,
  storeSlug,
  description,
  coverImageUrl,
  logoUrl,
  isPublished,
  customDomain,
  deliveryEnabled,
  pickupEnabled,
}: {
  storeName: string
  storeSlug: string
  description?: string | null
  coverImageUrl?: string | null
  logoUrl?: string | null
  isPublished: boolean
  customDomain?: string | null
  deliveryEnabled?: boolean
  pickupEnabled?: boolean
}): Metadata {
  const title = `${storeName} | Online Catalog`
  const metaDescription = buildStoreDescription(storeName, description, {
    deliveryEnabled,
    pickupEnabled,
  })
  const customOrigin = storefrontOrigin(customDomain)
  const canonical = customOrigin
    ? `${customOrigin}/`
    : absoluteUrl(getStorePath(storeSlug))
  const image = coverImageUrl ?? logoUrl ?? undefined
  const keywords = [
    storeName,
    "online catalog",
    "product catalog",
    "online storefront",
    "shop online",
    "WhatsApp orders",
  ]
  if (deliveryEnabled) keywords.push("delivery", "order delivery")
  if (pickupEnabled !== false) keywords.push("pickup")

  return {
    title: { absolute: title },
    description: metaDescription,
    alternates: { canonical },
    robots: buildRobots(isPublished),
    openGraph: {
      type: "website",
      url: canonical,
      siteName: getSiteName(),
      title: storeName,
      description: metaDescription,
      ...(image ? { images: buildOpenGraphImage(image, storeName) } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: storeName,
      description: metaDescription,
      ...(image ? { images: [toOgImageUrl(image)] } : {}),
    },
    keywords,
  }
}

export function buildProductMetadata({
  productName,
  productSlug,
  storeName,
  storeSlug,
  description,
  price,
  currency,
  images,
  isPublished,
  customDomain,
}: {
  productName: string
  productSlug: string
  storeName: string
  storeSlug: string
  description?: string | null
  price: string
  currency: string
  images: ProductImage[]
  isPublished: boolean
  customDomain?: string | null
}): Metadata {
  const title = `${productName} · ${price} ${currency} | ${storeName}`
  const metaDescription = buildProductDescription(productName, storeName, description)
  const customOrigin = storefrontOrigin(customDomain)
  const productPath = getProductPath(storeSlug, productSlug)
  const canonical = customOrigin
    ? `${customOrigin}/products/${productSlug}`
    : absoluteUrl(productPath)
  const primaryImage = images[0]?.url

  return {
    title: { absolute: title },
    description: metaDescription,
    alternates: { canonical },
    robots: buildRobots(isPublished),
    openGraph: {
      type: "website",
      url: canonical,
      siteName: storeName,
      title: `${productName} · ${price} ${currency}`,
      description: metaDescription,
      ...(primaryImage
        ? { images: buildOpenGraphImage(primaryImage, productName) }
        : {}),
    },
    twitter: {
      card: primaryImage ? "summary_large_image" : "summary",
      title: `${productName} · ${price} ${currency}`,
      description: metaDescription,
      ...(primaryImage ? { images: [toOgImageUrl(primaryImage)] } : {}),
    },
    keywords: [productName, storeName, currency, price, "buy online"],
    other: {
      "product:price:amount": price,
      "product:price:currency": currency,
      "og:price:amount": price,
      "og:price:currency": currency,
    },
  }
}
