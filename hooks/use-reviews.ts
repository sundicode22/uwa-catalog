import { useApiMutation, useApiQuery } from "@/hooks/use-api"
import type { ProductReview, ReviewAggregate } from "@/types/domain"

export function useProductReviews(productId?: string) {
  return useApiQuery("GET /products/:productId/reviews", {
    params: { productId: productId ?? "" },
    queryKey: ["product-reviews", productId],
    enabled: !!productId,
  })
}

export function useStoreReviewAggregate(storeId?: string) {
  return useApiQuery("GET /stores/:storeId/reviews/aggregate", {
    params: { storeId: storeId ?? "" },
    queryKey: ["store-reviews-aggregate", storeId],
    enabled: !!storeId,
  })
}

export function useMerchantReviews(storeId?: string) {
  return useApiQuery("GET /stores/:storeId/reviews", {
    params: { storeId: storeId ?? "" },
    queryKey: ["merchant-reviews", storeId],
    enabled: !!storeId,
  })
}

export function useReviewableItems(storeSlug?: string, token?: string) {
  return useApiQuery("GET /c/:storeSlug/orders/:token/reviewable", {
    params: { storeSlug: storeSlug ?? "", token: token ?? "" },
    queryKey: ["reviewable", storeSlug, token],
    enabled: !!storeSlug && !!token,
  })
}

export function useCreateReview() {
  return useApiMutation("POST /c/:storeSlug/orders/:token/reviews", "POST", {
    successMessage: "Review submitted",
    invalidateKeys: [
      ["reviewable"],
      ["product-reviews"],
      ["store-reviews-aggregate"],
      ["merchant-reviews"],
    ],
  })
}

export function useModerateReview(storeId: string) {
  return useApiMutation("PATCH /reviews/:reviewId", "PATCH", {
    invalidateKeys: [
      ["merchant-reviews", storeId],
      ["product-reviews"],
      ["store-reviews-aggregate", storeId],
    ],
  })
}

export type { ProductReview, ReviewAggregate }
