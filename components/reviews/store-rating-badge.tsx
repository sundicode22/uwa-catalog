"use client"

import { RatingSummary } from "@/components/reviews/star-rating"
import { useStoreReviewAggregate } from "@/hooks/use-reviews"

export function StoreRatingBadge({ storeId }: { storeId: string }) {
  const { data } = useStoreReviewAggregate(storeId)
  if (!data || data.count <= 0) return null
  return (
    <RatingSummary average={data.average} count={data.count} className="mt-2" />
  )
}
