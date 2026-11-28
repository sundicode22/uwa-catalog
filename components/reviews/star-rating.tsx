"use client"

import { StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function StarRating({
  value,
  onChange,
  size = "md",
  readOnly = false,
  className,
}: {
  value: number
  onChange?: (value: number) => void
  size?: "sm" | "md"
  readOnly?: boolean
  className?: string
}) {
  const iconClass = size === "sm" ? "size-3.5" : "size-5"

  return (
    <div className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value)
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly || !onChange}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            className={cn(
              "rounded-sm p-0.5",
              !readOnly && onChange
                ? "cursor-pointer hover:scale-105"
                : "cursor-default"
            )}
            onClick={() => onChange?.(star)}
          >
            <StarIcon
              className={cn(
                iconClass,
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/40"
              )}
            />
          </button>
        )
      })}
    </div>
  )
}

export function RatingSummary({
  average,
  count,
  className,
}: {
  average: number
  count: number
  className?: string
}) {
  if (count <= 0) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        No reviews yet
      </p>
    )
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <StarRating value={average} readOnly size="sm" />
      <span className="text-sm tabular-nums text-muted-foreground">
        {average.toFixed(1)} · {count} review{count === 1 ? "" : "s"}
      </span>
    </div>
  )
}
