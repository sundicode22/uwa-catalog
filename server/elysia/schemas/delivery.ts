import { t } from "elysia"

export const createDeliveryZoneBody = t.Object({
  storeId: t.String(),
  name: t.String(),
  areasText: t.Optional(t.Nullable(t.String())),
  pricingMode: t.Optional(
    t.Union([t.Literal("fixed"), t.Literal("free_above_minimum")])
  ),
  fee: t.String(),
  freeDeliveryMinimum: t.Optional(t.Nullable(t.String())),
  mapLat: t.Optional(t.Nullable(t.String())),
  mapLng: t.Optional(t.Nullable(t.String())),
  mapRadiusKm: t.Optional(t.Nullable(t.String())),
  isActive: t.Optional(t.Boolean()),
  sortOrder: t.Optional(t.Number()),
})

export const updateDeliveryZoneBody = t.Object({
  name: t.Optional(t.String()),
  areasText: t.Optional(t.Nullable(t.String())),
  pricingMode: t.Optional(
    t.Union([t.Literal("fixed"), t.Literal("free_above_minimum")])
  ),
  fee: t.Optional(t.String()),
  freeDeliveryMinimum: t.Optional(t.Nullable(t.String())),
  mapLat: t.Optional(t.Nullable(t.String())),
  mapLng: t.Optional(t.Nullable(t.String())),
  mapRadiusKm: t.Optional(t.Nullable(t.String())),
  isActive: t.Optional(t.Boolean()),
  sortOrder: t.Optional(t.Number()),
})

export const createDeliveryAgentBody = t.Object({
  storeId: t.String(),
  name: t.String(),
  phone: t.String(),
  whatsapp: t.Optional(t.Nullable(t.String())),
  partnerType: t.Optional(
    t.Union([t.Literal("in_house_driver"), t.Literal("external_carrier")])
  ),
  carrierCode: t.Optional(t.Nullable(t.String())),
  carrierOtherName: t.Optional(t.Nullable(t.String())),
  notes: t.Optional(t.Nullable(t.String())),
  isActive: t.Optional(t.Boolean()),
})

export const updateDeliveryAgentBody = t.Object({
  name: t.Optional(t.String()),
  phone: t.Optional(t.String()),
  whatsapp: t.Optional(t.Nullable(t.String())),
  partnerType: t.Optional(
    t.Union([t.Literal("in_house_driver"), t.Literal("external_carrier")])
  ),
  carrierCode: t.Optional(t.Nullable(t.String())),
  carrierOtherName: t.Optional(t.Nullable(t.String())),
  notes: t.Optional(t.Nullable(t.String())),
  isActive: t.Optional(t.Boolean()),
})

export const assignDeliveryAgentBody = t.Object({
  deliveryAgentId: t.Nullable(t.String()),
  status: t.Optional(
    t.Union([
      t.Literal("confirmed"),
      t.Literal("out_for_delivery"),
      t.Literal("fulfilled"),
    ])
  ),
})
