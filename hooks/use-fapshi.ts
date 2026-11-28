"use client"

import { useApiMutation, useApiQuery } from "./use-api"

export function useFapshiSetup(storeId?: string) {
  return useApiQuery("GET /stores/:storeId/payments/fapshi", {
    params: storeId ? { storeId } : undefined,
    enabled: !!storeId,
    queryKey: ["payments", "fapshi", storeId],
  })
}

export function useSaveFapshiSetup(storeId: string) {
  return useApiMutation("POST /stores/:storeId/payments/fapshi", "POST", {
    successMessage: "Fapshi connected",
    invalidateKeys: [["payments", "fapshi", storeId]],
  })
}

export function useToggleFapshi(storeId: string) {
  return useApiMutation(
    "PATCH /stores/:storeId/payments/fapshi/enabled",
    "PATCH",
    {
      successMessage: "Fapshi updated",
      invalidateKeys: [["payments", "fapshi", storeId]],
    }
  )
}

export function useDisconnectFapshi(storeId: string) {
  return useApiMutation("DELETE /stores/:storeId/payments/fapshi", "DELETE", {
    successMessage: "Fapshi disconnected",
    invalidateKeys: [["payments", "fapshi", storeId]],
  })
}
