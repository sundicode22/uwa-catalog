import { and, asc, count, eq } from "drizzle-orm"
import { db, deliveryAgents, deliveryZones } from "@/lib/db"
import { badRequest, notFound } from "@/server/elysia/plugins/errors"
import { tenancyService } from "./tenancy.service"

function serializeZone(row: typeof deliveryZones.$inferSelect) {
  return {
    id: row.id,
    storeId: row.storeId,
    name: row.name,
    areasText: row.areasText,
    pricingMode: row.pricingMode,
    fee: row.fee,
    freeDeliveryMinimum: row.freeDeliveryMinimum,
    mapLat: row.mapLat,
    mapLng: row.mapLng,
    mapRadiusKm: row.mapRadiusKm ?? "3",
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function normalizeMapCoord(value: string | null | undefined, kind: "lat" | "lng") {
  if (value == null || value.trim() === "") return null
  const n = Number.parseFloat(value)
  if (!Number.isFinite(n)) badRequest(`Invalid map ${kind}`)
  if (kind === "lat" && (n < -90 || n > 90)) badRequest("Invalid map latitude")
  if (kind === "lng" && (n < -180 || n > 180)) badRequest("Invalid map longitude")
  return n.toFixed(6)
}

function normalizeMapRadius(value: string | null | undefined) {
  if (value == null || value.trim() === "") return "3"
  const n = Number.parseFloat(value)
  if (!Number.isFinite(n) || n < 0.5 || n > 100) {
    badRequest("Map radius must be between 0.5 and 100 km")
  }
  return n.toFixed(2)
}

function serializeAgent(row: typeof deliveryAgents.$inferSelect) {
  return {
    id: row.id,
    storeId: row.storeId,
    name: row.name,
    phone: row.phone,
    whatsapp: row.whatsapp,
    partnerType: row.partnerType ?? "in_house_driver",
    carrierCode: row.carrierCode ?? null,
    carrierOtherName: row.carrierOtherName ?? null,
    notes: row.notes ?? null,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export const deliveryService = {
  async listZones(storeId: string, userId?: string, activeOnly = false) {
    if (userId) await tenancyService.assertStoreOwner(storeId, userId)
    const rows = await db
      .select()
      .from(deliveryZones)
      .where(
        activeOnly
          ? and(eq(deliveryZones.storeId, storeId), eq(deliveryZones.isActive, true))
          : eq(deliveryZones.storeId, storeId)
      )
      .orderBy(asc(deliveryZones.sortOrder), asc(deliveryZones.name))
    return rows.map(serializeZone)
  },

  async countActiveZones(storeId: string) {
    const [row] = await db
      .select({ count: count() })
      .from(deliveryZones)
      .where(
        and(eq(deliveryZones.storeId, storeId), eq(deliveryZones.isActive, true))
      )
    return row?.count ?? 0
  },

  async getZone(zoneId: string, storeId: string) {
    const [row] = await db
      .select()
      .from(deliveryZones)
      .where(
        and(eq(deliveryZones.id, zoneId), eq(deliveryZones.storeId, storeId))
      )
    return row ? serializeZone(row) : null
  },

  async createZone(
    userId: string,
    input: {
      storeId: string
      name: string
      areasText?: string | null
      pricingMode?: "fixed" | "free_above_minimum"
      fee: string
      freeDeliveryMinimum?: string | null
      mapLat?: string | null
      mapLng?: string | null
      mapRadiusKm?: string | null
      isActive?: boolean
      sortOrder?: number
    }
  ) {
    await tenancyService.assertStoreOwner(input.storeId, userId)
    const name = input.name.trim()
    if (!name) badRequest("Zone name is required")
    const fee = parseFloat(input.fee)
    if (!Number.isFinite(fee) || fee < 0) badRequest("Invalid delivery fee")

    const mapLat = normalizeMapCoord(input.mapLat, "lat")
    const mapLng = normalizeMapCoord(input.mapLng, "lng")
    if ((mapLat && !mapLng) || (!mapLat && mapLng)) {
      badRequest("Both map latitude and longitude are required")
    }

    const [row] = await db
      .insert(deliveryZones)
      .values({
        storeId: input.storeId,
        name,
        areasText: input.areasText?.trim() || null,
        pricingMode: input.pricingMode ?? "fixed",
        fee: fee.toFixed(2),
        freeDeliveryMinimum: input.freeDeliveryMinimum?.trim() || null,
        mapLat,
        mapLng,
        mapRadiusKm: normalizeMapRadius(input.mapRadiusKm),
        isActive: input.isActive ?? true,
        sortOrder: input.sortOrder ?? 0,
      })
      .returning()

    return serializeZone(row)
  },

  async updateZone(
    userId: string,
    zoneId: string,
    input: {
      name?: string
      areasText?: string | null
      pricingMode?: "fixed" | "free_above_minimum"
      fee?: string
      freeDeliveryMinimum?: string | null
      mapLat?: string | null
      mapLng?: string | null
      mapRadiusKm?: string | null
      isActive?: boolean
      sortOrder?: number
    }
  ) {
    const [existing] = await db
      .select()
      .from(deliveryZones)
      .where(eq(deliveryZones.id, zoneId))
    if (!existing) notFound("Delivery zone not found")
    await tenancyService.assertStoreOwner(existing.storeId, userId)

    const patch: Partial<typeof deliveryZones.$inferInsert> = {
      updatedAt: new Date(),
    }
    if (input.name !== undefined) {
      const name = input.name.trim()
      if (!name) badRequest("Zone name is required")
      patch.name = name
    }
    if (input.areasText !== undefined) {
      patch.areasText = input.areasText?.trim() || null
    }
    if (input.pricingMode !== undefined) patch.pricingMode = input.pricingMode
    if (input.fee !== undefined) {
      const fee = parseFloat(input.fee)
      if (!Number.isFinite(fee) || fee < 0) badRequest("Invalid delivery fee")
      patch.fee = fee.toFixed(2)
    }
    if (input.freeDeliveryMinimum !== undefined) {
      patch.freeDeliveryMinimum = input.freeDeliveryMinimum?.trim() || null
    }
    if (input.mapLat !== undefined || input.mapLng !== undefined) {
      const latSource =
        input.mapLat !== undefined ? input.mapLat : existing.mapLat
      const lngSource =
        input.mapLng !== undefined ? input.mapLng : existing.mapLng
      const mapLat = normalizeMapCoord(latSource, "lat")
      const mapLng = normalizeMapCoord(lngSource, "lng")
      if ((mapLat && !mapLng) || (!mapLat && mapLng)) {
        badRequest("Both map latitude and longitude are required")
      }
      patch.mapLat = mapLat
      patch.mapLng = mapLng
    }
    if (input.mapRadiusKm !== undefined) {
      patch.mapRadiusKm = normalizeMapRadius(input.mapRadiusKm)
    }
    if (input.isActive !== undefined) patch.isActive = input.isActive
    if (input.sortOrder !== undefined) patch.sortOrder = input.sortOrder

    const [row] = await db
      .update(deliveryZones)
      .set(patch)
      .where(eq(deliveryZones.id, zoneId))
      .returning()

    return serializeZone(row)
  },

  async deleteZone(userId: string, zoneId: string) {
    const [existing] = await db
      .select()
      .from(deliveryZones)
      .where(eq(deliveryZones.id, zoneId))
    if (!existing) notFound("Delivery zone not found")
    await tenancyService.assertStoreOwner(existing.storeId, userId)
    await db.delete(deliveryZones).where(eq(deliveryZones.id, zoneId))
    return { ok: true }
  },

  async listAgents(storeId: string, userId?: string, activeOnly = false) {
    if (userId) await tenancyService.assertStoreOwner(storeId, userId)
    const rows = await db
      .select()
      .from(deliveryAgents)
      .where(
        activeOnly
          ? and(
              eq(deliveryAgents.storeId, storeId),
              eq(deliveryAgents.isActive, true)
            )
          : eq(deliveryAgents.storeId, storeId)
      )
      .orderBy(asc(deliveryAgents.name))
    return rows.map(serializeAgent)
  },

  async getAgent(agentId: string, storeId: string) {
    const [row] = await db
      .select()
      .from(deliveryAgents)
      .where(
        and(eq(deliveryAgents.id, agentId), eq(deliveryAgents.storeId, storeId))
      )
    return row ? serializeAgent(row) : null
  },

  async createAgent(
    userId: string,
    input: {
      storeId: string
      name: string
      phone: string
      whatsapp?: string | null
      partnerType?: "in_house_driver" | "external_carrier"
      carrierCode?: string | null
      carrierOtherName?: string | null
      notes?: string | null
      isActive?: boolean
    }
  ) {
    await tenancyService.assertStoreOwner(input.storeId, userId)
    const name = input.name.trim()
    const phone = input.phone.trim()
    const partnerType = input.partnerType ?? "in_house_driver"
    if (!name) badRequest("Partner name is required")
    if (!phone) badRequest("Contact phone is required")
    if (partnerType === "external_carrier" && !input.carrierCode?.trim()) {
      badRequest("Select a carrier for external partners")
    }

    const [row] = await db
      .insert(deliveryAgents)
      .values({
        storeId: input.storeId,
        name,
        phone,
        whatsapp: input.whatsapp?.trim() || null,
        partnerType,
        carrierCode:
          partnerType === "external_carrier"
            ? input.carrierCode?.trim() || null
            : null,
        carrierOtherName:
          partnerType === "external_carrier" && input.carrierCode === "other"
            ? input.carrierOtherName?.trim() || null
            : null,
        notes: input.notes?.trim() || null,
        isActive: input.isActive ?? true,
      })
      .returning()

    return serializeAgent(row)
  },

  async updateAgent(
    userId: string,
    agentId: string,
    input: {
      name?: string
      phone?: string
      whatsapp?: string | null
      partnerType?: "in_house_driver" | "external_carrier"
      carrierCode?: string | null
      carrierOtherName?: string | null
      notes?: string | null
      isActive?: boolean
    }
  ) {
    const [existing] = await db
      .select()
      .from(deliveryAgents)
      .where(eq(deliveryAgents.id, agentId))
    if (!existing) notFound("Delivery agent not found")
    await tenancyService.assertStoreOwner(existing.storeId, userId)

    const patch: Partial<typeof deliveryAgents.$inferInsert> = {
      updatedAt: new Date(),
    }
    if (input.name !== undefined) {
      const name = input.name.trim()
      if (!name) badRequest("Partner name is required")
      patch.name = name
    }
    if (input.phone !== undefined) {
      const phone = input.phone.trim()
      if (!phone) badRequest("Contact phone is required")
      patch.phone = phone
    }
    if (input.whatsapp !== undefined) {
      patch.whatsapp = input.whatsapp?.trim() || null
    }
    if (input.partnerType !== undefined) patch.partnerType = input.partnerType
    if (input.carrierCode !== undefined) {
      patch.carrierCode = input.carrierCode?.trim() || null
    }
    if (input.carrierOtherName !== undefined) {
      patch.carrierOtherName = input.carrierOtherName?.trim() || null
    }
    if (input.notes !== undefined) patch.notes = input.notes?.trim() || null
    if (input.isActive !== undefined) patch.isActive = input.isActive

    const [row] = await db
      .update(deliveryAgents)
      .set(patch)
      .where(eq(deliveryAgents.id, agentId))
      .returning()

    return serializeAgent(row)
  },

  async deleteAgent(userId: string, agentId: string) {
    const [existing] = await db
      .select()
      .from(deliveryAgents)
      .where(eq(deliveryAgents.id, agentId))
    if (!existing) notFound("Delivery agent not found")
    await tenancyService.assertStoreOwner(existing.storeId, userId)
    await db.delete(deliveryAgents).where(eq(deliveryAgents.id, agentId))
    return { ok: true }
  },
}
