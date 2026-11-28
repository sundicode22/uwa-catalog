import type { DiscountCode, FulfillmentType } from "@/types/domain"

export function calculateSubtotal(
  items: { price: string; quantity: number }[]
) {
  return items.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  )
}

function parseMoney(value: string | null | undefined) {
  if (value == null || value === "") return null
  const parsed = parseFloat(value)
  return Number.isFinite(parsed) ? parsed : null
}

export type DeliveryFeeZoneInput = {
  fee: string
  freeDeliveryMinimum?: string | null
  pricingMode?: "fixed" | "free_above_minimum"
}

/**
 * Delivery fee engine.
 * - Prefer zone fees when a zone is provided.
 * - Free threshold uses the provided subtotal (callers should pass post-discount subtotal).
 * - Store-level fee is the fallback when no zone is passed.
 */
export function calculateDeliveryFee(input: {
  subtotal: number
  fulfillmentType: FulfillmentType
  deliveryEnabled: boolean
  deliveryFee: string
  freeDeliveryMinimum?: string | null
  zone?: DeliveryFeeZoneInput | null
}) {
  if (input.fulfillmentType !== "delivery" || !input.deliveryEnabled) return 0

  if (input.zone) {
    return feeFromZone(input.zone, input.subtotal)
  }

  const fee = parseMoney(input.deliveryFee) ?? 0
  if (fee <= 0) return 0
  const minimum = parseMoney(input.freeDeliveryMinimum ?? null)
  if (minimum !== null && input.subtotal >= minimum) return 0
  return fee
}

export function feeFromZone(zone: DeliveryFeeZoneInput, subtotal: number) {
  const fee = parseMoney(zone.fee) ?? 0
  const min = parseMoney(zone.freeDeliveryMinimum ?? null)
  const honorFreeThreshold =
    zone.pricingMode === "free_above_minimum" || min !== null
  if (honorFreeThreshold && min !== null && subtotal >= min) return 0
  return fee > 0 ? fee : 0
}

export function calculateDiscountAmount(input: {
  subtotal: number
  code?: DiscountCode | null
}) {
  if (!input.code) return 0
  const value = parseFloat(input.code.value)
  if (!Number.isFinite(value) || value <= 0) return 0
  if (input.code.minOrderTotal) {
    const min = parseFloat(input.code.minOrderTotal)
    if (Number.isFinite(min) && input.subtotal < min) return 0
  }
  if (input.code.type === "percent") {
    return Math.min(input.subtotal, (input.subtotal * value) / 100)
  }
  return Math.min(input.subtotal, value)
}

export function calculateOrderTotal(input: {
  subtotal: number
  deliveryFee: number
  discountAmount: number
}) {
  return Math.max(0, input.subtotal + input.deliveryFee - input.discountAmount)
}

/** Subtotal after discount — used for free-delivery threshold fairness. */
export function postDiscountSubtotal(subtotal: number, discountAmount: number) {
  return Math.max(0, subtotal - discountAmount)
}
