export type CarrierCode =
  | "dhl"
  | "chronopost"
  | "ups"
  | "fedex"
  | "laposte"
  | "other"

export type CarrierOption = {
  code: CarrierCode
  label: string
  trackingUrlTemplate?: string
}

/** Curated carriers for CEMAC / Cameroon-first; usable elsewhere too. */
export const CARRIERS_BY_COUNTRY: Record<string, CarrierOption[]> = {
  CM: [
    { code: "dhl", label: "DHL", trackingUrlTemplate: "https://www.dhl.com/cm-en/home/tracking.html?tracking-id={tracking}" },
    { code: "chronopost", label: "Chronopost" },
    { code: "ups", label: "UPS", trackingUrlTemplate: "https://www.ups.com/track?tracknum={tracking}" },
    { code: "fedex", label: "FedEx", trackingUrlTemplate: "https://www.fedex.com/fedextrack/?trknbr={tracking}" },
    { code: "laposte", label: "La Poste / Campost" },
    { code: "other", label: "Other carrier" },
  ],
  DEFAULT: [
    { code: "dhl", label: "DHL", trackingUrlTemplate: "https://www.dhl.com/global-en/home/tracking.html?tracking-id={tracking}" },
    { code: "ups", label: "UPS", trackingUrlTemplate: "https://www.ups.com/track?tracknum={tracking}" },
    { code: "fedex", label: "FedEx", trackingUrlTemplate: "https://www.fedex.com/fedextrack/?trknbr={tracking}" },
    { code: "chronopost", label: "Chronopost" },
    { code: "laposte", label: "National post" },
    { code: "other", label: "Other carrier" },
  ],
}

export function countryFromCurrency(currency?: string | null): string {
  const c = (currency ?? "").toUpperCase()
  if (c === "XAF" || c === "XOF") return "CM"
  if (c === "EUR") return "DEFAULT"
  if (c === "USD") return "DEFAULT"
  return "CM"
}

export function getCarriersForStore(currency?: string | null): CarrierOption[] {
  const country = countryFromCurrency(currency)
  return CARRIERS_BY_COUNTRY[country] ?? CARRIERS_BY_COUNTRY.DEFAULT
}

export function buildCarrierTrackingUrl(
  carrierCode: string | null | undefined,
  trackingNumber: string | null | undefined,
  currency?: string | null
): string | null {
  if (!trackingNumber?.trim()) return null
  const carriers = getCarriersForStore(currency)
  const match = carriers.find((c) => c.code === carrierCode)
  if (!match?.trackingUrlTemplate) return null
  return match.trackingUrlTemplate.replace(
    "{tracking}",
    encodeURIComponent(trackingNumber.trim())
  )
}

export function carrierLabel(
  carrierCode: string | null | undefined,
  carrierOtherName?: string | null,
  currency?: string | null
): string | null {
  if (!carrierCode) return null
  if (carrierCode === "other") return carrierOtherName?.trim() || "Other carrier"
  const carriers = getCarriersForStore(currency)
  return carriers.find((c) => c.code === carrierCode)?.label ?? carrierCode
}
