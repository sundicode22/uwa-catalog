"use client"

import { useApiMutation } from "./use-api"
import { storeQueryKeys } from "@/lib/invalidate-keys"

export function useSetStoreDomain(storeId: string) {
  const keys = storeQueryKeys(storeId)
  return useApiMutation("POST /stores/:storeId/domain", "POST", {
    successMessage: "Domain saved — add the DNS records next",
    invalidateKeys: [keys.detail, keys.list],
  })
}

export function useVerifyStoreDomain(storeId: string) {
  const keys = storeQueryKeys(storeId)
  return useApiMutation("POST /stores/:storeId/domain/verify", "POST", {
    successMessage: "Domain verification checked",
    invalidateKeys: [keys.detail, keys.list],
  })
}

export function useClearStoreDomain(storeId: string) {
  const keys = storeQueryKeys(storeId)
  return useApiMutation("DELETE /stores/:storeId/domain", "DELETE", {
    successMessage: "Custom domain removed",
    invalidateKeys: [keys.detail, keys.list],
  })
}
