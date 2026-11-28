"use client"

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatMoney, formatMoneyCompact } from "@/lib/format"
import type { DashboardOrdersTrendPoint } from "@/types/domain"

const chartConfig = {
  orders: {
    label: "Orders",
    color: "var(--chart-1)",
  },
  revenueValue: {
    label: "Revenue",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig

interface OrdersRevenueChartProps {
  data: DashboardOrdersTrendPoint[]
  isLoading?: boolean
  currency?: string
}

export function OrdersRevenueChart({
  data,
  isLoading,
  currency = "USD",
}: OrdersRevenueChartProps) {
  const chartData = data.map((point) => ({
    ...point,
    revenueValue: parseFloat(point.revenue) || 0,
  }))

  return (
    <Card className="border-0 bg-white shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          Orders & revenue (7 days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[260px] w-full" />
        ) : (
          <ChartContainer config={chartConfig} className="h-[260px] w-full">
            <ComposedChart
              data={chartData}
              margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                yAxisId="orders"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={28}
              />
              <YAxis
                yAxisId="revenue"
                orientation="right"
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={(value) =>
                  formatMoneyCompact(value as number, currency)
                }
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => {
                      if (name === "revenueValue") {
                        return (
                          <span className="font-mono font-medium">
                            {formatMoney(value as number, currency)}
                          </span>
                        )
                      }
                      return (
                        <span className="font-mono font-medium">
                          {value as number}
                        </span>
                      )
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                yAxisId="orders"
                dataKey="orders"
                fill="var(--color-orders)"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Line
                yAxisId="revenue"
                type="monotone"
                dataKey="revenueValue"
                stroke="var(--color-revenueValue)"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
