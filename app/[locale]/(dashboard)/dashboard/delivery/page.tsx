"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { BikeIcon, MapPinIcon, PlusIcon, TrashIcon, TruckIcon } from "lucide-react"
import { carrierLabel, getCarriersForStore } from "@/lib/delivery/carriers"
import type { DeliveryPartnerType } from "@/types/domain"
import { toast } from "sonner"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useStore } from "@/hooks/use-store"
import {
  useCreateDeliveryAgent,
  useCreateDeliveryZone,
  useDeleteDeliveryAgent,
  useDeleteDeliveryZone,
  useDeliveryAgents,
  useDeliveryZones,
  useUpdateDeliveryAgent,
  useUpdateDeliveryZone,
} from "@/hooks/use-delivery"
import { feeFromZone } from "@/lib/checkout/totals"
import { formatMoney } from "@/lib/format"
import { resolveStoreCurrency } from "@/lib/currency"
import { Link } from "@/i18n/navigation"
import { useRouter } from "@/i18n/navigation"
import type { ZoneMapValue } from "@/components/delivery/delivery-zone-map"

const DeliveryZoneMap = dynamic(
  () =>
    import("@/components/delivery/delivery-zone-map").then(
      (m) => m.DeliveryZoneMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] items-center justify-center rounded-xl border border-border bg-muted text-sm text-muted-foreground">
        Loading map…
      </div>
    ),
  }
)

export default function DeliveryPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tab = searchParams.get("tab") === "agents" ? "agents" : "zones"
  const { store } = useStore()
  const storeId = store?.id
  const currency = resolveStoreCurrency(store)
  const deliveryOn = store?.deliveryEnabled ?? false

  const { data: zones = [], isLoading: zonesLoading } = useDeliveryZones(storeId)
  const { data: agents = [], isLoading: agentsLoading } =
    useDeliveryAgents(storeId)

  const createZone = useCreateDeliveryZone(storeId ?? "")
  const updateZone = useUpdateDeliveryZone(storeId ?? "")
  const deleteZone = useDeleteDeliveryZone(storeId ?? "")
  const createAgent = useCreateDeliveryAgent(storeId ?? "")
  const updateAgent = useUpdateDeliveryAgent(storeId ?? "")
  const deleteAgent = useDeleteDeliveryAgent(storeId ?? "")

  const [zoneForm, setZoneForm] = useState({
    name: "",
    areasText: "",
    pricingMode: "fixed" as "fixed" | "free_above_minimum",
    fee: "0",
    freeDeliveryMinimum: "",
  })
  const [mapValue, setMapValue] = useState<ZoneMapValue>({
    lat: null,
    lng: null,
    radiusKm: 3,
  })
  const [previewSubtotal, setPreviewSubtotal] = useState("10000")
  const [agentForm, setAgentForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    partnerType: "in_house_driver" as DeliveryPartnerType,
    carrierCode: "dhl",
    carrierOtherName: "",
    notes: "",
  })
  const carriers = getCarriersForStore(currency)

  const previewFee = useMemo(() => {
    const subtotal = parseFloat(previewSubtotal) || 0
    return feeFromZone(
      {
        fee: zoneForm.fee,
        freeDeliveryMinimum: zoneForm.freeDeliveryMinimum || null,
        pricingMode: zoneForm.pricingMode,
      },
      subtotal
    )
  }, [zoneForm, previewSubtotal])

  const unpinnedActiveZones = zones.filter(
    (z) => z.isActive && (z.mapLat == null || z.mapLng == null)
  ).length

  if (!storeId) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Delivery</h1>
        <p className="text-sm text-muted-foreground">
          Create a store first, then map delivery zones and riders.
        </p>
        <Button asChild>
          <Link href="/dashboard/stores">Go to stores</Link>
        </Button>
      </div>
    )
  }

  async function handleCreateZone() {
    if (!zoneForm.name.trim()) {
      toast.error("Zone name is required")
      return
    }
    if (deliveryOn && (mapValue.lat == null || mapValue.lng == null)) {
      toast.error("Pin the zone on the map before enabling online delivery coverage")
      return
    }
    await createZone.mutateAsync({
      body: {
        storeId,
        name: zoneForm.name,
        areasText: zoneForm.areasText || null,
        pricingMode: zoneForm.pricingMode,
        fee: zoneForm.fee,
        freeDeliveryMinimum: zoneForm.freeDeliveryMinimum || null,
        mapLat: mapValue.lat != null ? String(mapValue.lat) : null,
        mapLng: mapValue.lng != null ? String(mapValue.lng) : null,
        mapRadiusKm: String(mapValue.radiusKm),
        isActive: true,
      },
    })
    setZoneForm({
      name: "",
      areasText: "",
      pricingMode: "fixed",
      fee: "0",
      freeDeliveryMinimum: "",
    })
    setMapValue({ lat: null, lng: null, radiusKm: 3 })
    toast.success("Delivery zone added")
  }

  async function handleCreateAgent() {
    if (!agentForm.name.trim() || !agentForm.phone.trim()) {
      toast.error("Name and phone are required")
      return
    }
    if (
      agentForm.partnerType === "external_carrier" &&
      !agentForm.carrierCode
    ) {
      toast.error("Select a carrier")
      return
    }
    await createAgent.mutateAsync({
      body: {
        storeId,
        name: agentForm.name,
        phone: agentForm.phone,
        whatsapp: agentForm.whatsapp || null,
        partnerType: agentForm.partnerType,
        carrierCode:
          agentForm.partnerType === "external_carrier"
            ? agentForm.carrierCode
            : null,
        carrierOtherName:
          agentForm.partnerType === "external_carrier" &&
          agentForm.carrierCode === "other"
            ? agentForm.carrierOtherName || null
            : null,
        notes: agentForm.notes || null,
        isActive: true,
      },
    })
    setAgentForm({
      name: "",
      phone: "",
      whatsapp: "",
      partnerType: "in_house_driver",
      carrierCode: "dhl",
      carrierOtherName: "",
      notes: "",
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Delivery</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pin coverage on the map, set precise fees, then assign riders when
          orders go out. Zone prices override the flat store fee when any zone
          is active.
        </p>
      </div>

      {deliveryOn ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">Online delivery is on</p>
          <p className="mt-1 text-amber-900/90">
            Only offer delivery where you can actually fulfill it. Pin each zone
            with a radius so buyers and riders know the coverage.{" "}
            {unpinnedActiveZones > 0
              ? `${unpinnedActiveZones} active zone${unpinnedActiveZones === 1 ? "" : "s"} still need a map pin.`
              : "All active zones are pinned."}{" "}
            Toggle delivery in{" "}
            <Link href="/dashboard/settings" className="underline underline-offset-2">
              settings
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Delivery is off in store settings. You can still draft zones and map
          pins now, then turn delivery on when you are ready to take orders.
        </div>
      )}

      <Tabs
        value={tab}
        onValueChange={(value) =>
          router.replace(`/dashboard/delivery?tab=${value}`)
        }
      >
        <TabsList>
          <TabsTrigger value="zones" className="gap-1.5">
            <MapPinIcon className="size-4" />
            Zones
          </TabsTrigger>
          <TabsTrigger value="agents" className="gap-1.5">
            <TruckIcon className="size-4" />
            Partners
          </TabsTrigger>
        </TabsList>

        <TabsContent value="zones" className="mt-4 space-y-4">
          <DashboardPanel>
            <div className="mb-4">
              <h2 className="text-base font-semibold">Add delivery zone</h2>
              <p className="text-sm text-muted-foreground">
                Search or click the map to pin coverage. Buyers pick a zone at
                checkout. Free-delivery thresholds use the cart total after
                discounts.
              </p>
            </div>

            <DeliveryZoneMap
              value={mapValue}
              onChange={setMapValue}
              searchHint={zoneForm.name || zoneForm.areasText || undefined}
              className="mb-6"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="zone-name">Zone name</Label>
                <Input
                  id="zone-name"
                  placeholder="Douala – Akwa"
                  value={zoneForm.name}
                  onChange={(e) =>
                    setZoneForm((s) => ({ ...s, name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zone-areas">Neighborhoods / areas</Label>
                <Input
                  id="zone-areas"
                  placeholder="Akwa, Bonanjo, Deido"
                  value={zoneForm.areasText}
                  onChange={(e) =>
                    setZoneForm((s) => ({ ...s, areasText: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Pricing mode</Label>
                <Select
                  value={zoneForm.pricingMode}
                  onValueChange={(value: "fixed" | "free_above_minimum") =>
                    setZoneForm((s) => ({ ...s, pricingMode: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed fee</SelectItem>
                    <SelectItem value="free_above_minimum">
                      Free above minimum
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="zone-fee">Delivery fee</Label>
                <Input
                  id="zone-fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={zoneForm.fee}
                  onChange={(e) =>
                    setZoneForm((s) => ({ ...s, fee: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zone-min">Free above (optional)</Label>
                <Input
                  id="zone-min"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 25000"
                  value={zoneForm.freeDeliveryMinimum}
                  onChange={(e) =>
                    setZoneForm((s) => ({
                      ...s,
                      freeDeliveryMinimum: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preview-subtotal">Pricing preview cart</Label>
                <Input
                  id="preview-subtotal"
                  type="number"
                  min="0"
                  value={previewSubtotal}
                  onChange={(e) => setPreviewSubtotal(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Cart {formatMoney(previewSubtotal || "0", currency)} →
                  delivery{" "}
                  <span className="font-medium text-foreground">
                    {formatMoney(previewFee, currency)}
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-4">
              <Button
                onClick={handleCreateZone}
                disabled={createZone.isPending}
                className="gap-2"
              >
                <PlusIcon className="size-4" />
                Add zone
              </Button>
            </div>
          </DashboardPanel>

          <DashboardPanel>
            <h2 className="mb-3 text-base font-semibold">Your zones</h2>
            {zonesLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : zones.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add your first delivery area and pin it on the map (e.g. Douala
                – Bonanjo).
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {zones.map((zone) => (
                  <li
                    key={zone.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium">{zone.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatMoney(zone.fee, currency)}
                        {zone.freeDeliveryMinimum
                          ? ` · free above ${formatMoney(zone.freeDeliveryMinimum, currency)}`
                          : ""}
                        {zone.areasText ? ` · ${zone.areasText}` : ""}
                        {zone.mapLat && zone.mapLng
                          ? ` · map ${zone.mapRadiusKm} km`
                          : " · not pinned"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={zone.isActive}
                          onCheckedChange={(checked) => {
                            if (
                              checked &&
                              deliveryOn &&
                              (zone.mapLat == null || zone.mapLng == null)
                            ) {
                              toast.error(
                                "Pin this zone on the map before activating it while delivery is on"
                              )
                              return
                            }
                            updateZone.mutate({
                              params: { zoneId: zone.id },
                              body: { isActive: checked },
                            })
                          }}
                        />
                        <span className="text-xs text-muted-foreground">
                          {zone.isActive ? "Active" : "Off"}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          deleteZone.mutate({
                            params: { zoneId: zone.id },
                          })
                        }
                      >
                        <TrashIcon className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </DashboardPanel>
        </TabsContent>

        <TabsContent value="agents" className="mt-4 space-y-4">
          <DashboardPanel>
            <div className="mb-4">
              <h2 className="text-base font-semibold">Add a delivery partner</h2>
              <p className="text-sm text-muted-foreground">
                Use your own drivers or an external carrier (DHL, Chronopost,
                etc.). You remain responsible for fulfillment — the platform is
                not the courier.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Partner type</Label>
                <Select
                  value={agentForm.partnerType}
                  onValueChange={(value: DeliveryPartnerType) =>
                    setAgentForm((s) => ({ ...s, partnerType: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_house_driver">
                      In-house driver
                    </SelectItem>
                    <SelectItem value="external_carrier">
                      External carrier
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {agentForm.partnerType === "external_carrier" ? (
                <div className="space-y-2">
                  <Label>Carrier</Label>
                  <Select
                    value={agentForm.carrierCode}
                    onValueChange={(value) =>
                      setAgentForm((s) => ({ ...s, carrierCode: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {carriers.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="agent-wa">WhatsApp (optional)</Label>
                  <Input
                    id="agent-wa"
                    value={agentForm.whatsapp}
                    onChange={(e) =>
                      setAgentForm((s) => ({ ...s, whatsapp: e.target.value }))
                    }
                  />
                </div>
              )}
              {agentForm.partnerType === "external_carrier" &&
              agentForm.carrierCode === "other" ? (
                <div className="space-y-2">
                  <Label htmlFor="carrier-other">Carrier name</Label>
                  <Input
                    id="carrier-other"
                    value={agentForm.carrierOtherName}
                    onChange={(e) =>
                      setAgentForm((s) => ({
                        ...s,
                        carrierOtherName: e.target.value,
                      }))
                    }
                    placeholder="Company name"
                  />
                </div>
              ) : null}
              <div className="space-y-2">
                <Label htmlFor="agent-name">
                  {agentForm.partnerType === "external_carrier"
                    ? "Label / account name"
                    : "Driver name"}
                </Label>
                <Input
                  id="agent-name"
                  value={agentForm.name}
                  onChange={(e) =>
                    setAgentForm((s) => ({ ...s, name: e.target.value }))
                  }
                  placeholder={
                    agentForm.partnerType === "external_carrier"
                      ? "DHL — Douala depot"
                      : "Jean"
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="agent-phone">Contact phone</Label>
                <Input
                  id="agent-phone"
                  value={agentForm.phone}
                  onChange={(e) =>
                    setAgentForm((s) => ({ ...s, phone: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="agent-notes">Notes (optional)</Label>
                <Input
                  id="agent-notes"
                  value={agentForm.notes}
                  onChange={(e) =>
                    setAgentForm((s) => ({ ...s, notes: e.target.value }))
                  }
                  placeholder="Pickup hours, account number…"
                />
              </div>
            </div>
            <div className="mt-4">
              <Button
                onClick={handleCreateAgent}
                disabled={createAgent.isPending}
                className="gap-2"
              >
                <PlusIcon className="size-4" />
                Add partner
              </Button>
            </div>
          </DashboardPanel>

          <DashboardPanel>
            <h2 className="mb-3 text-base font-semibold">Your partners</h2>
            {agentsLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : agents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add a driver or external carrier to dispatch deliveries.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {agents.map((agent) => (
                  <li
                    key={agent.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {agent.partnerType === "external_carrier" ? (
                          <TruckIcon className="mr-1.5 inline size-3.5" />
                        ) : (
                          <BikeIcon className="mr-1.5 inline size-3.5" />
                        )}
                        {agent.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {agent.partnerType === "external_carrier"
                          ? carrierLabel(
                              agent.carrierCode,
                              agent.carrierOtherName,
                              currency
                            )
                          : "In-house driver"}
                        {" · "}
                        {agent.phone}
                        {agent.whatsapp ? ` · WA ${agent.whatsapp}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={agent.isActive}
                        onCheckedChange={(checked) =>
                          updateAgent.mutate({
                            params: { agentId: agent.id },
                            body: { isActive: checked },
                          })
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          deleteAgent.mutate({
                            params: { agentId: agent.id },
                          })
                        }
                      >
                        <TrashIcon className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </DashboardPanel>
        </TabsContent>
      </Tabs>
    </div>
  )
}
