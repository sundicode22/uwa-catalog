import { success } from "@/server/lib/response"
import { domainService } from "@/server/services/domain.service"
import { requireAuth } from "../plugins/auth"

export const domainController = {
  async setDomain(
    userId: string | null,
    storeId: string,
    body: { domain: string }
  ) {
    const ownerId = requireAuth(userId)
    const result = await domainService.setDomain(ownerId, storeId, body.domain)
    return success(result)
  },

  async verifyDomain(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    const result = await domainService.verifyDomain(ownerId, storeId)
    return success(result)
  },

  async clearDomain(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    const store = await domainService.clearDomain(ownerId, storeId)
    return success(store)
  },
}
