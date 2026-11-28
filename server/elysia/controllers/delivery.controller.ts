import { success } from "@/server/lib/response"
import { deliveryService } from "@/server/services/delivery.service"
import { requireAuth } from "../plugins/auth"

export const deliveryController = {
  async listZones(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    const zones = await deliveryService.listZones(storeId, ownerId)
    return success(zones)
  },

  async listPublicZones(storeId: string) {
    const zones = await deliveryService.listZones(storeId, undefined, true)
    return success(zones)
  },

  async createZone(
    userId: string | null,
    body: {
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
    const ownerId = requireAuth(userId)
    const zone = await deliveryService.createZone(ownerId, body)
    return success(zone)
  },

  async updateZone(
    userId: string | null,
    zoneId: string,
    body: {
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
    const ownerId = requireAuth(userId)
    const zone = await deliveryService.updateZone(ownerId, zoneId, body)
    return success(zone)
  },

  async deleteZone(userId: string | null, zoneId: string) {
    const ownerId = requireAuth(userId)
    return success(await deliveryService.deleteZone(ownerId, zoneId))
  },

  async listAgents(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    const agents = await deliveryService.listAgents(storeId, ownerId)
    return success(agents)
  },

  async createAgent(
    userId: string | null,
    body: {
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
    const ownerId = requireAuth(userId)
    const agent = await deliveryService.createAgent(ownerId, body)
    return success(agent)
  },

  async updateAgent(
    userId: string | null,
    agentId: string,
    body: {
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
    const ownerId = requireAuth(userId)
    const agent = await deliveryService.updateAgent(ownerId, agentId, body)
    return success(agent)
  },

  async deleteAgent(userId: string | null, agentId: string) {
    const ownerId = requireAuth(userId)
    return success(await deliveryService.deleteAgent(ownerId, agentId))
  },
}
