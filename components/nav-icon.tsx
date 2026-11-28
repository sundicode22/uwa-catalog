import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/** Rounded icon chip used in the main sidebar and settings secondary nav. */
export function NavIcon({
  icon: Icon,
  className,
  active = false,
}: {
  icon: LucideIcon
  className?: string
  active?: boolean
}) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg border border-transparent bg-muted/70 text-muted-foreground transition-colors",
        active && "border-primary/20 bg-primary/10 text-primary",
        className
      )}
    >
      <Icon className="size-3.5" strokeWidth={1.75} />
    </span>
  )
}
