"use client"

import { useApiMutation, useApiQuery } from "./use-api"
import type { DeliveryAgent, DeliveryZone } from "@/types/domain"

export function useDeliveryZones(storeId?: string) {
  return useApiQuery("GET /stores/:storeId/delivery-zones", {
    params: storeId ? { storeId } : undefined,
    enabled: !!storeId,
    queryKey: ["delivery-zones", storeId],
  })
}

export function usePublicDeliveryZones(storeId?: string) {
  return useApiQuery("GET /stores/:storeId/delivery-zones/public", {
    params: storeId ? { storeId } : undefined,
    enabled: !!storeId,
    queryKey: ["delivery-zones-public", storeId],
  })
}

export function useCreateDeliveryZone(storeId: string) {
  return useApiMutation("POST /delivery-zones", "POST", {
    successMessage: "Delivery zone created",
    invalidateKeys: [
      ["delivery-zones", storeId],
      ["delivery-zones-public", storeId],
    ],
  })
}

export function useUpdateDeliveryZone(storeId: string) {
  return useApiMutation("PATCH /delivery-zones/:zoneId", "PATCH", {
    successMessage: "Delivery zone updated",
    invalidateKeys: [
      ["delivery-zones", storeId],
      ["delivery-zones-public", storeId],
    ],
  })
}

export function useDeleteDeliveryZone(storeId: string) {
  return useApiMutation("DELETE /delivery-zones/:zoneId", "DELETE", {
    successMessage: "Delivery zone removed",
    invalidateKeys: [
      ["delivery-zones", storeId],
      ["delivery-zones-public", storeId],
    ],
  })
}

export function useDeliveryAgents(storeId?: string) {
  return useApiQuery("GET /stores/:storeId/delivery-agents", {
    params: storeId ? { storeId } : undefined,
    enabled: !!storeId,
    queryKey: ["delivery-agents", storeId],
  })
}

export function useCreateDeliveryAgent(storeId: string) {
  return useApiMutation("POST /delivery-agents", "POST", {
    successMessage: "Partner added",
    invalidateKeys: [["delivery-agents", storeId]],
  })
}

export function useUpdateDeliveryAgent(storeId: string) {
  return useApiMutation("PATCH /delivery-agents/:agentId", "PATCH", {
    successMessage: "Partner updated",
    invalidateKeys: [["delivery-agents", storeId]],
  })
}

export function useDeleteDeliveryAgent(storeId: string) {
  return useApiMutation("DELETE /delivery-agents/:agentId", "DELETE", {
    successMessage: "Partner removed",
    invalidateKeys: [["delivery-agents", storeId]],
  })
}

export type { DeliveryZone, DeliveryAgent }
