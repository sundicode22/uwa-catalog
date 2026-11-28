"use client"

import dynamic from "next/dynamic"
import {
  BanknoteIcon,
  ClipboardListIcon,
  PackageIcon,
  WalletIcon,
} from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome"
import { AttentionStrip } from "@/components/dashboard/attention-strip"
import { Skeleton } from "@/components/ui/skeleton"
import { useStore, useStoreStats } from "@/hooks/use-store"
import { useWalletSummary } from "@/hooks/use-wallet"
import { formatMoney } from "@/lib/format"
import { resolveStoreCurrency } from "@/lib/currency"
import { Link } from "@/i18n/navigation"

const OrdersRevenueChart = dynamic(
  () =>
    import("@/components/dashboard/orders-revenue-chart").then((module) => ({
      default: module.OrdersRevenueChart,
    })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[320px] w-full rounded-xl" />,
  }
)

const OrderStatusChart = dynamic(
  () =>
    import("@/components/dashboard/order-status-chart").then((module) => ({
      default: module.OrderStatusChart,
    })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[320px] w-full rounded-xl" />,
  }
)

export default function DashboardPage() {
  const { store, stores } = useStore()
  const { data: stats, isLoading } = useStoreStats(store?.id)
  const { data: wallet, isLoading: walletLoading } = useWalletSummary()

  if (!store && stores.length === 0) {
    return <DashboardWelcome />
  }

  const currency = resolveStoreCurrency(store)
  const primaryWallet = wallet?.accounts?.[0]
  const walletCurrency = primaryWallet?.currency ?? currency
  const walletBalance = primaryWallet?.availableBalanceFormatted ?? "0"

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {store?.name ? (
            <p className="text-sm text-muted-foreground">{store.name}</p>
          ) : null}
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        </div>
        <Link
          href="/dashboard/wallet"
          className="inline-flex items-center gap-2 rounded-lg bg-[#F1F3F5] px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-[#E8EAED]"
        >
          <WalletIcon className="size-4 text-primary" />
          Wallet · {formatMoney(walletBalance, walletCurrency)}
        </Link>
      </div>

      <AttentionStrip
        pendingOrders={stats?.pendingOrders}
        lowStock={stats?.lowStockProducts}
        pendingWithdrawals={wallet?.pendingWithdrawalsCount}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Wallet balance"
          value={formatMoney(walletBalance, walletCurrency)}
          hint={
            wallet?.pendingWithdrawalsCount
              ? `${wallet.pendingWithdrawalsCount} pending withdrawal(s)`
              : "Order earnings after platform fee"
          }
          icon={WalletIcon}
          isLoading={walletLoading}
        />
        <StatCard
          label="Total revenue"
          value={formatMoney(stats?.totalRevenue ?? "0", currency)}
          hint={`${stats?.totalOrders ?? 0} lifetime orders`}
          icon={BanknoteIcon}
          isLoading={isLoading}
        />
        <StatCard
          label="Orders this week"
          value={stats?.ordersThisWeek ?? 0}
          hint={`${stats?.pendingOrders ?? 0} pending`}
          icon={ClipboardListIcon}
          isLoading={isLoading}
        />
        <StatCard
          label="Active products"
          value={stats?.activeProducts ?? 0}
          hint={`${stats?.totalProducts ?? 0} total`}
          icon={PackageIcon}
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <OrdersRevenueChart
            data={stats?.ordersTrend ?? []}
            isLoading={isLoading}
            currency={currency}
          />
        </div>
        <OrderStatusChart
          data={stats?.orderStatusBreakdown ?? []}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
