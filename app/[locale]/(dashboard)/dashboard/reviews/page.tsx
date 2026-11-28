"use client"

import { toast } from "sonner"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { StarRating } from "@/components/reviews/star-rating"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useMerchantReviews, useModerateReview } from "@/hooks/use-reviews"
import { useStore } from "@/hooks/use-store"
import { Link } from "@/i18n/navigation"

export default function ReviewsModerationPage() {
  const { store } = useStore()
  const storeId = store?.id
  const { data: reviews = [], isLoading } = useMerchantReviews(storeId)
  const moderate = useModerateReview(storeId ?? "")

  if (!storeId) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
        <p className="text-sm text-muted-foreground">Create a store first.</p>
        <Button asChild>
          <Link href="/dashboard/stores">Go to stores</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verified buyer reviews after fulfilled orders. Hide spam or abusive
          content; honest negative feedback should stay visible.
        </p>
      </div>

      <DashboardPanel>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No reviews yet. Share order tracking links so buyers can rate after
            fulfillment.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {reviews.map((review) => (
              <li key={review.id} className="space-y-2 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StarRating value={review.rating} readOnly size="sm" />
                    <Badge variant="outline">{review.status}</Badge>
                  </div>
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted-foreground"
                  >
                    {new Date(review.createdAt).toLocaleString()}
                  </time>
                </div>
                <p className="text-sm font-medium">
                  {review.productName ?? "Product"} · {review.authorName}
                </p>
                {review.title ? (
                  <p className="text-sm font-medium">{review.title}</p>
                ) : null}
                <p className="text-sm text-muted-foreground">{review.body}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {review.status !== "published" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={moderate.isPending}
                      onClick={() =>
                        moderate.mutate(
                          {
                            params: { reviewId: review.id },
                            body: { status: "published" },
                          },
                          {
                            onSuccess: () => toast.success("Review published"),
                          }
                        )
                      }
                    >
                      Publish
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={moderate.isPending}
                      onClick={() =>
                        moderate.mutate(
                          {
                            params: { reviewId: review.id },
                            body: { status: "hidden" },
                          },
                          {
                            onSuccess: () => toast.success("Review hidden"),
                          }
                        )
                      }
                    >
                      Hide
                    </Button>
                  )}
                  {review.status !== "flagged" ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={moderate.isPending}
                      onClick={() =>
                        moderate.mutate(
                          {
                            params: { reviewId: review.id },
                            body: { status: "flagged" },
                          },
                          {
                            onSuccess: () => toast.success("Review flagged"),
                          }
                        )
                      }
                    >
                      Flag
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </DashboardPanel>
    </div>
  )
}
