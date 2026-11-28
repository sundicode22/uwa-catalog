"use client"

import { Link } from "@/i18n/navigation"
import { AppMark } from "@/components/brand/app-mark"
import { getSiteName } from "@/lib/seo/site"
import { cn } from "@/lib/utils"

const sizeClasses = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-3xl",
} as const

const markSizes = {
  sm: "sm",
  md: "md",
  lg: "lg",
} as const

interface AppLogoProps {
  className?: string
  size?: keyof typeof sizeClasses
  asLink?: boolean
  href?: "/" | "/dashboard"
  showMark?: boolean
}

export function AppLogo({
  className,
  size = "md",
  asLink = true,
  href = "/",
  showMark = true,
}: AppLogoProps) {
  const name = getSiteName()

  const mark = (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-logo font-bold lowercase tracking-tight text-foreground",
        sizeClasses[size],
        className
      )}
    >
      {showMark ? <AppMark size={markSizes[size]} letter={name} /> : null}
      <span>{name}</span>
    </span>
  )

  if (!asLink) return mark

  return (
    <Link
      href={href}
      className="inline-flex shrink-0 transition-opacity hover:opacity-80"
    >
      {mark}
    </Link>
  )
}
