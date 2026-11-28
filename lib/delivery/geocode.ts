export type GeoPoint = { lat: number; lng: number; label: string }

/** Nominatim (OpenStreetMap) — keep usage light; for merchant zone pinning only. */
export async function geocodePlace(
  query: string,
  countryCode = "cm"
): Promise<GeoPoint | null> {
  const q = query.trim()
  if (q.length < 2) return null

  const url = new URL("https://nominatim.openstreetmap.org/search")
  url.searchParams.set("q", q)
  url.searchParams.set("format", "json")
  url.searchParams.set("limit", "1")
  url.searchParams.set("countrycodes", countryCode)

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "uwa-catalog-delivery-zones/1.0",
    },
  })
  if (!response.ok) return null

  const data = (await response.json()) as Array<{
    lat: string
    lon: string
    display_name: string
  }>
  const hit = data[0]
  if (!hit) return null

  return {
    lat: Number.parseFloat(hit.lat),
    lng: Number.parseFloat(hit.lon),
    label: hit.display_name,
  }
}

export const DEFAULT_MAP_CENTER = { lat: 3.848, lng: 11.502 } // Yaoundé
