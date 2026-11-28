export function truncateText(text: string, maxLength = 160) {
  const normalized = text.replace(/\s+/g, " ").trim()
  if (normalized.length <= maxLength) return normalized
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`
}

export function buildProductDescription(
  productName: string,
  storeName: string,
  description?: string | null
) {
  if (description?.trim()) return truncateText(description)
  return truncateText(
    `Shop ${productName} from ${storeName}. View pricing, choose options, and order online in a few taps.`
  )
}

export function buildStoreDescription(
  storeName: string,
  description?: string | null,
  options?: {
    deliveryEnabled?: boolean
    pickupEnabled?: boolean
    cityHint?: string | null
  }
) {
  if (description?.trim()) return truncateText(description)
  const fulfillment: string[] = []
  if (options?.deliveryEnabled) fulfillment.push("delivery")
  if (options?.pickupEnabled !== false) fulfillment.push("pickup")
  const fulfillText =
    fulfillment.length > 0
      ? ` Order with ${fulfillment.join(" or ")}.`
      : " Place orders from any device."
  const place = options?.cityHint?.trim()
    ? ` in ${options.cityHint.trim()}`
    : ""
  return truncateText(
    `Browse the ${storeName} online catalog${place}. Explore products and compare prices.${fulfillText}`
  )
}
