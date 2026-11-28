"use client"

import { AlertTriangleIcon, ClockIcon, WalletIcon } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

interface AttentionStripProps {
  pendingOrders?: number
  lowStock?: number
  pendingWithdrawals?: number
  className?: string
}

export function AttentionStrip({
  pendingOrders = 0,
  lowStock = 0,
  pendingWithdrawals = 0,
  className,
}: AttentionStripProps) {
  const items = [
    pendingOrders > 0
      ? {
          key: "orders",
          href: "/dashboard/orders",
          icon: ClockIcon,
          label: `${pendingOrders} pending order${pendingOrders === 1 ? "" : "s"}`,
        }
      : null,
    lowStock > 0
      ? {
          key: "stock",
          href: "/dashboard/products",
          icon: AlertTriangleIcon,
          label: `${lowStock} low-stock product${lowStock === 1 ? "" : "s"}`,
        }
      : null,
    pendingWithdrawals > 0
      ? {
          key: "wallet",
          href: "/dashboard/wallet",
          icon: WalletIcon,
          label: `${pendingWithdrawals} pending withdrawal${pendingWithdrawals === 1 ? "" : "s"}`,
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string
    href: string
    icon: typeof ClockIcon
    label: string
  }>

  if (items.length === 0) return null

  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2.5",
        className
      )}
    >
      <p className="w-full text-xs font-medium text-amber-900/80 sm:w-auto sm:self-center">
        Needs attention
      </p>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-sm text-amber-950 transition-colors hover:bg-white"
        >
          <item.icon className="size-3.5 shrink-0" />
          {item.label}
        </Link>
      ))}
    </div>
  )
}
