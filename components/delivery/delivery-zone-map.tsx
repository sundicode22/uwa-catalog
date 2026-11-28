"use client"

import { useEffect, useId, useRef, useState } from "react"
import { MapPinIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DEFAULT_MAP_CENTER, geocodePlace } from "@/lib/delivery/geocode"
import { cn } from "@/lib/utils"

type LeafletMap = {
  setView: (center: [number, number], zoom?: number) => void
  on: (event: string, handler: (e: { latlng: { lat: number; lng: number } }) => void) => void
  remove: () => void
  fitBounds: (bounds: unknown, options?: { padding?: number[] }) => void
}

type LeafletCircle = {
  setLatLng: (latlng: [number, number]) => void
  setRadius: (meters: number) => void
  getBounds: () => unknown
  remove: () => void
}

type LeafletMarker = {
  setLatLng: (latlng: [number, number]) => void
  remove: () => void
}

type LeafletNS = {
  map: (el: HTMLElement, opts?: { scrollWheelZoom?: boolean }) => LeafletMap
  tileLayer: (
    url: string,
    opts: { attribution: string; maxZoom: number }
  ) => { addTo: (map: LeafletMap) => void }
  circle: (
    latlng: [number, number],
    opts: { radius: number; color: string; fillColor: string; fillOpacity: number; weight: number }
  ) => LeafletCircle & { addTo: (map: LeafletMap) => LeafletCircle }
  marker: (latlng: [number, number]) => LeafletMarker & { addTo: (map: LeafletMap) => LeafletMarker }
}

declare global {
  interface Window {
    L?: LeafletNS
  }
}

export type ZoneMapValue = {
  lat: number | null
  lng: number | null
  radiusKm: number
}

interface DeliveryZoneMapProps {
  value: ZoneMapValue
  onChange: (next: ZoneMapValue) => void
  searchHint?: string
  className?: string
  height?: number
}

let leafletLoader: Promise<LeafletNS> | null = null

function loadLeaflet(): Promise<LeafletNS> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Leaflet is browser-only"))
  }
  if (window.L) return Promise.resolve(window.L)
  if (leafletLoader) return leafletLoader

  leafletLoader = new Promise((resolve, reject) => {
    const cssId = "leaflet-css-cdn"
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link")
      link.id = cssId
      link.rel = "stylesheet"
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      document.head.appendChild(link)
    }

    const existing = document.getElementById("leaflet-js-cdn") as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.L) resolve(window.L)
        else reject(new Error("Leaflet failed to load"))
      })
      return
    }

    const script = document.createElement("script")
    script.id = "leaflet-js-cdn"
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    script.async = true
    script.onload = () => {
      if (window.L) resolve(window.L)
      else reject(new Error("Leaflet failed to load"))
    }
    script.onerror = () => reject(new Error("Leaflet failed to load"))
    document.body.appendChild(script)
  })

  return leafletLoader
}

export function DeliveryZoneMap({
  value,
  onChange,
  searchHint,
  className,
  height = 280,
}: DeliveryZoneMapProps) {
  const mapId = useId().replace(/:/g, "")
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const circleRef = useRef<LeafletCircle | null>(null)
  const markerRef = useRef<LeafletMarker | null>(null)
  const [ready, setReady] = useState(false)
  const [search, setSearch] = useState(searchHint ?? "")
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    loadLeaflet()
      .then((L) => {
        if (cancelled || !containerRef.current || mapRef.current) return

        const center: [number, number] = [
          value.lat ?? DEFAULT_MAP_CENTER.lat,
          value.lng ?? DEFAULT_MAP_CENTER.lng,
        ]
        const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(
          center,
          value.lat ? 13 : 11
        )
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map)

        map.on("click", (e) => {
          onChange({
            lat: Number(e.latlng.lat.toFixed(6)),
            lng: Number(e.latlng.lng.toFixed(6)),
            radiusKm: value.radiusKm,
          })
        })

        mapRef.current = map
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) setError("Map could not load. You can still save zones without a pin.")
      })

    return () => {
      cancelled = true
      circleRef.current?.remove()
      markerRef.current?.remove()
      mapRef.current?.remove()
      circleRef.current = null
      markerRef.current = null
      mapRef.current = null
    }
    // mount once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const L = window.L
    const map = mapRef.current
    if (!L || !map || !ready) return

    if (value.lat == null || value.lng == null) {
      circleRef.current?.remove()
      markerRef.current?.remove()
      circleRef.current = null
      markerRef.current = null
      return
    }

    const latlng: [number, number] = [value.lat, value.lng]
    const radiusM = Math.max(0.2, value.radiusKm) * 1000

    if (!markerRef.current) {
      markerRef.current = L.marker(latlng).addTo(map)
    } else {
      markerRef.current.setLatLng(latlng)
    }

    if (!circleRef.current) {
      circleRef.current = L.circle(latlng, {
        radius: radiusM,
        color: "#ea580c",
        fillColor: "#fb923c",
        fillOpacity: 0.2,
        weight: 2,
      }).addTo(map)
    } else {
      circleRef.current.setLatLng(latlng)
      circleRef.current.setRadius(radiusM)
    }

    map.fitBounds(circleRef.current.getBounds(), { padding: [24, 24] })
  }, [value.lat, value.lng, value.radiusKm, ready])

  async function handleSearch() {
    setSearching(true)
    setError(null)
    try {
      const hit = await geocodePlace(search || searchHint || "Yaoundé")
      if (!hit) {
        setError("No place found. Try a city or neighborhood name.")
        return
      }
      onChange({
        lat: Number(hit.lat.toFixed(6)),
        lng: Number(hit.lng.toFixed(6)),
        radiusKm: value.radiusKm,
      })
    } catch {
      setError("Search failed. Try again in a moment.")
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[200px] flex-1 space-y-2">
          <Label htmlFor={`zone-map-search-${mapId}`}>Find on map</Label>
          <Input
            id={`zone-map-search-${mapId}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Douala Akwa, Yaoundé Bastos…"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                void handleSearch()
              }
            }}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          disabled={searching}
          onClick={() => void handleSearch()}
        >
          <SearchIcon className="size-4" />
          {searching ? "Searching…" : "Locate"}
        </Button>
      </div>

      <div
        ref={containerRef}
        className="z-0 overflow-hidden rounded-xl border border-border bg-muted"
        style={{ height }}
      />

      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPinIcon className="size-3.5 text-primary" />
          {value.lat != null && value.lng != null
            ? `${value.lat}, ${value.lng}`
            : "Click the map or search to pin this delivery area"}
        </span>
        <div className="flex items-center gap-2">
          <Label htmlFor={`zone-radius-${mapId}`} className="text-xs">
            Radius (km)
          </Label>
          <Input
            id={`zone-radius-${mapId}`}
            type="number"
            min={0.5}
            step={0.5}
            className="h-8 w-24"
            value={value.radiusKm}
            onChange={(e) =>
              onChange({
                ...value,
                radiusKm: Math.max(0.5, Number.parseFloat(e.target.value) || 1),
              })
            }
          />
        </div>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <p className="text-xs text-muted-foreground">
        Map pins give riders a clear coverage area when online delivery is on.
        Fees still come from the zone pricing below.
      </p>
    </div>
  )
}
