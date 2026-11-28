"use client"

import { truncateText } from "@/lib/seo/text"
import { cn } from "@/lib/utils"

type SeoFieldHintsProps = {
  title: string
  description?: string
  storeName?: string
  className?: string
}

/** Live SERP-style preview so merchants write SEO-friendly copy. */
export function SeoFieldHints({
  title,
  description,
  storeName,
  className,
}: SeoFieldHintsProps) {
  const displayTitle = title.trim()
    ? storeName
      ? `${title.trim()} | ${storeName}`
      : title.trim()
    : "Product name appears here"
  const displayDescription = description?.trim()
    ? truncateText(description, 160)
    : "Add a clear description (what it is, who it is for, key details). This shows in Google and social shares."
  const titleLen = displayTitle.length
  const descLen = (description?.trim() ?? "").length

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-muted/30 p-3 text-sm",
        className
      )}
    >
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Search preview
      </p>
      <p className="truncate text-base text-[#1a0dab] dark:text-sky-400">
        {displayTitle}
      </p>
      <p className="mt-1 line-clamp-2 text-muted-foreground">{displayDescription}</p>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className={titleLen > 60 ? "text-amber-700" : undefined}>
          Title ~{titleLen}/60
        </span>
        <span
          className={
            descLen > 0 && (descLen < 70 || descLen > 160)
              ? "text-amber-700"
              : undefined
          }
        >
          Description {descLen}/160
        </span>
      </div>
    </div>
  )
}
