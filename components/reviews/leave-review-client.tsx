"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { StarRating } from "@/components/reviews/star-rating"
import { useCreateReview, useReviewableItems } from "@/hooks/use-reviews"
import { ApiClientError } from "@/types/api"

export function LeaveReviewClient({
  storeSlug,
  token,
  storeName,
}: {
  storeSlug: string
  token: string
  storeName: string
}) {
  const { data, isLoading, refetch } = useReviewableItems(storeSlug, token)
  const createReview = useCreateReview()
  const [activeProductId, setActiveProductId] = useState<string | null>(null)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [authorName, setAuthorName] = useState("")

  const items = data?.items ?? []

  async function submit(productId: string) {
    try {
      await createReview.mutateAsync({
        params: { storeSlug, token },
        body: {
          productId,
          rating,
          title: title || null,
          body,
          authorName: authorName || data?.customerName || null,
        },
      })
      setActiveProductId(null)
      setTitle("")
      setBody("")
      setRating(5)
      await refetch()
    } catch (err) {
      if (!(err instanceof ApiClientError)) {
        toast.error("Could not submit review")
      }
    }
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>
  }

  if (!items.length) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-sm text-muted-foreground">
          No products available to review for this order.
        </p>
        <Button asChild variant="outline">
          <Link href={`/c/${storeSlug}`}>Back to {storeName}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">Rate your products</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verified reviews for {storeName}. Honest feedback only.
        </p>
      </div>

      <ul className="space-y-4">
        {items.map((item) => (
          <li
            key={item.productId}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{item.name}</p>
                {item.alreadyReviewed ? (
                  <p className="text-xs text-muted-foreground">
                    Already reviewed
                  </p>
                ) : null}
              </div>
              {!item.alreadyReviewed ? (
                <Button
                  type="button"
                  variant={
                    activeProductId === item.productId ? "secondary" : "outline"
                  }
                  size="sm"
                  onClick={() =>
                    setActiveProductId(
                      activeProductId === item.productId ? null : item.productId
                    )
                  }
                >
                  {activeProductId === item.productId ? "Cancel" : "Write review"}
                </Button>
              ) : null}
            </div>

            {activeProductId === item.productId ? (
              <div className="mt-4 space-y-3 border-t border-border pt-4">
                <div className="space-y-2">
                  <Label>Rating</Label>
                  <StarRating value={rating} onChange={setRating} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`title-${item.productId}`}>
                    Title (optional)
                  </Label>
                  <Input
                    id={`title-${item.productId}`}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={80}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`body-${item.productId}`}>Review</Label>
                  <Textarea
                    id={`body-${item.productId}`}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={4}
                    placeholder="What did you like? Quality, delivery, fit…"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`name-${item.productId}`}>
                    Display name (optional)
                  </Label>
                  <Input
                    id={`name-${item.productId}`}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={data?.customerName || "Your name"}
                  />
                </div>
                <Button
                  type="button"
                  disabled={createReview.isPending || body.trim().length < 10}
                  onClick={() => void submit(item.productId)}
                >
                  Submit review
                </Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="text-center">
        <Button asChild variant="outline">
          <Link href={`/c/${storeSlug}/orders/${token}`}>Back to order</Link>
        </Button>
      </div>
    </div>
  )
}
