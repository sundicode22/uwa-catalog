import { cn } from "@/lib/utils"
import { getSiteName } from "@/lib/seo/site"

/** Rounded product mark for logos, switchers, and collapsed sidebar. */
export function AppMark({
  className,
  size = "md",
  letter,
}: {
  className?: string
  size?: "sm" | "md" | "lg"
  letter?: string
}) {
  const initial = (letter ?? getSiteName()).trim().charAt(0).toUpperCase() || "S"
  const sizeClass =
    size === "sm" ? "size-7 text-xs" : size === "lg" ? "size-10 text-base" : "size-8 text-sm"

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl bg-primary font-logo font-bold text-primary-foreground shadow-sm",
        sizeClass,
        className
      )}
    >
      {initial}
    </span>
  )
}
