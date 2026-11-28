import { success } from "@/server/lib/response"
import { fapshiService } from "@/server/services/payments/fapshi.service"
import { requireAuth } from "../plugins/auth"
import type { FapshiEnvironment } from "@/server/services/payments/fapshi.client"

export const fapshiController = {
  async get(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    const config = await fapshiService.getConfig(storeId, ownerId)
    return success(config)
  },

  async upsert(
    userId: string | null,
    storeId: string,
    body: {
      apiUser: string
      apiKey?: string
      environment?: FapshiEnvironment
      webhookSecret?: string | null
      isEnabled?: boolean
      verify?: boolean
    }
  ) {
    const ownerId = requireAuth(userId)
    const config = await fapshiService.upsertSetup(ownerId, storeId, body)
    return success(config)
  },

  async setEnabled(
    userId: string | null,
    storeId: string,
    body: { isEnabled: boolean }
  ) {
    const ownerId = requireAuth(userId)
    const config = await fapshiService.setEnabled(
      ownerId,
      storeId,
      body.isEnabled
    )
    return success(config)
  },

  async disconnect(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    return success(await fapshiService.disconnect(ownerId, storeId))
  },
}
