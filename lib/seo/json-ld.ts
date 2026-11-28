import { absoluteUrl, getSiteName, getSiteUrl } from "./site"
import { getProductPath, getStorePath } from "./paths"

type ProductImage = { url: string; publicId: string }

export function buildLandingJsonLd(description: string) {
  const siteName = getSiteName()
  const siteUrl = getSiteUrl()

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: siteName,
        description,
        inLanguage: ["en", "fr"],
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#application`,
        name: siteName,
        url: siteUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  }
}

export function buildStoreJsonLd({
  storeName,
  storeSlug,
  description,
  coverImageUrl,
  logoUrl,
  customDomain,
  deliveryEnabled,
  pickupEnabled,
  currency,
}: {
  storeName: string
  storeSlug: string
  description?: string | null
  coverImageUrl?: string | null
  logoUrl?: string | null
  customDomain?: string | null
  deliveryEnabled?: boolean
  pickupEnabled?: boolean
  currency?: string | null
}) {
  const customOrigin = customDomain
    ? `https://${customDomain.replace(/^https?:\/\//, "")}`
    : null
  const url = customOrigin ?? absoluteUrl(getStorePath(storeSlug))
  const image = coverImageUrl ?? logoUrl ?? undefined
  const offerCatalog: Array<Record<string, unknown>> = []
  if (pickupEnabled !== false) {
    offerCatalog.push({
      "@type": "Offer",
      name: "Store pickup",
      availability: "https://schema.org/InStoreOnly",
    })
  }
  if (deliveryEnabled) {
    offerCatalog.push({
      "@type": "Offer",
      name: "Local delivery",
      availability: "https://schema.org/OnlineOnly",
      ...(currency
        ? { priceCurrency: currency, shippingDetails: { "@type": "OfferShippingDetails" } }
        : {}),
    })
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        url,
        name: storeName,
        description: description ?? undefined,
        publisher: { "@id": `${url}#store` },
      },
      {
        "@type": "Store",
        "@id": `${url}#store`,
        name: storeName,
        url,
        description: description ?? undefined,
        ...(image ? { image } : {}),
        ...(logoUrl ? { logo: logoUrl } : {}),
        ...(offerCatalog.length
          ? {
              makesOffer: offerCatalog,
            }
          : {}),
      },
    ],
  }
}

export function buildProductJsonLd({
  productId,
  productName,
  productSlug,
  description,
  price,
  currency,
  images,
  storeName,
  storeSlug,
  categoryName,
  inventory,
  customDomain,
  ratingAverage,
  ratingCount,
}: {
  productId: string
  productName: string
  productSlug: string
  description?: string | null
  price: string
  currency: string
  images: ProductImage[]
  storeName: string
  storeSlug: string
  categoryName?: string | null
  inventory?: number | null
  customDomain?: string | null
  ratingAverage?: number
  ratingCount?: number
}) {
  const customOrigin = customDomain
    ? `https://${customDomain.replace(/^https?:\/\//, "")}`
    : null
  const url = customOrigin
    ? `${customOrigin}/products/${productSlug}`
    : absoluteUrl(getProductPath(storeSlug, productSlug))
  const storeUrl = customOrigin
    ? `${customOrigin}/`
    : absoluteUrl(getStorePath(storeSlug))
  const availability =
    inventory !== null && inventory !== undefined && inventory <= 0
      ? "https://schema.org/OutOfStock"
      : "https://schema.org/InStock"

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: storeName,
            item: storeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: productName,
            item: url,
          },
        ],
      },
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: productName,
        description: description ?? undefined,
        sku: productId,
        image: images.map((image) => image.url),
        category: categoryName ?? undefined,
        brand: {
          "@type": "Brand",
          name: storeName,
        },
        ...(ratingCount && ratingCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: ratingAverage ?? 0,
                reviewCount: ratingCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
        offers: {
          "@type": "Offer",
          url,
          priceCurrency: currency,
          price,
          availability,
          seller: {
            "@type": "Organization",
            name: storeName,
          },
        },
      },
    ],
  }
}
