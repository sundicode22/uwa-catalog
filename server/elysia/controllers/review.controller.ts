import { success } from "@/server/lib/response"
import { reviewService } from "@/server/services/review.service"
import { requireAuth } from "../plugins/auth"

export const reviewController = {
  async listPublic(productId: string) {
    const [reviews, aggregate] = await Promise.all([
      reviewService.listPublicForProduct(productId),
      reviewService.getProductAggregate(productId),
    ])
    return success({ reviews, aggregate })
  },

  async storeAggregate(storeId: string) {
    return success(await reviewService.getStoreAggregate(storeId))
  },

  async listMerchant(userId: string | null, storeId: string) {
    const ownerId = requireAuth(userId)
    return success(await reviewService.listForStore(storeId, ownerId))
  },

  async reviewable(storeSlug: string, token: string) {
    return success(await reviewService.listReviewableItems(storeSlug, token))
  },

  async create(
    storeSlug: string,
    token: string,
    body: {
      productId: string
      rating: number
      title?: string | null
      body: string
      authorName?: string | null
      authorEmail?: string | null
    }
  ) {
    return success(
      await reviewService.createFromTracking(storeSlug, token, body)
    )
  },

  async moderate(
    userId: string | null,
    reviewId: string,
    body: { status: "published" | "hidden" | "flagged" }
  ) {
    const ownerId = requireAuth(userId)
    return success(
      await reviewService.moderate(ownerId, reviewId, body.status)
    )
  },
}
