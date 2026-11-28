"use client"

import { useProductReviews } from "@/hooks/use-reviews"
import { RatingSummary, StarRating } from "@/components/reviews/star-rating"

export function ProductReviewsSection({ productId }: { productId: string }) {
  const { data, isLoading } = useProductReviews(productId)
  const reviews = data?.reviews ?? []
  const aggregate = data?.aggregate ?? { average: 0, count: 0 }

  return (
    <section className="mt-12 space-y-4 border-t border-border pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Reviews</h2>
          <RatingSummary
            average={aggregate.average}
            count={aggregate.count}
            className="mt-1"
          />
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Be the first to leave a verified review after your order is fulfilled.
        </p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StarRating value={review.rating} readOnly size="sm" />
                <time
                  dateTime={review.createdAt}
                  className="text-xs text-muted-foreground"
                >
                  {new Date(review.createdAt).toLocaleDateString()}
                </time>
              </div>
              {review.title ? (
                <p className="mt-2 font-medium">{review.title}</p>
              ) : null}
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {review.body}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {review.authorName} · Verified purchase
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
