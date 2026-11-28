"use client"

import { type ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { OrderItemsCell } from "@/components/data-table/order-items-cell"
import { createSelectColumn } from "@/components/data-table/select-column"
import { formatDateTime, formatMoney } from "@/lib/format"
import type { DeliveryAgent, Order, OrderStatus } from "@/types/domain"

const statusColors: Record<
  OrderStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  confirmed: "default",
  out_for_delivery: "default",
  fulfilled: "outline",
  cancelled: "destructive",
}

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "out_for_delivery",
  "fulfilled",
  "cancelled",
]

export function getOrderColumns(actions: {
  onStatusChange: (order: Order, status: OrderStatus) => void
  onAssignAgent?: (
    order: Order,
    agentId: string | null,
    tracking?: { number?: string; url?: string }
  ) => void
  agents?: DeliveryAgent[]
  currency?: string
}): ColumnDef<Order>[] {
  const currency = actions.currency ?? "USD"
  const agents = actions.agents ?? []

  return [
    createSelectColumn<Order>(),
    { accessorKey: "customerName", header: "Customer" },
    { accessorKey: "customerPhone", header: "Phone" },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => (
        <OrderItemsCell items={row.original.items} currency={currency} />
      ),
    },
    {
      id: "zone",
      header: "Zone",
      cell: ({ row }) =>
        row.original.deliveryZoneName ? (
          <span className="text-sm">{row.original.deliveryZoneName}</span>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => (
        <span className="tabular-nums font-medium">
          {formatMoney(row.original.total, currency)}
        </span>
      ),
    },
    {
      accessorKey: "source",
      header: "Source",
      cell: ({ row }) => (
        <Badge variant="outline">{row.original.source}</Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Select
          value={row.original.status}
          onValueChange={(value) =>
            actions.onStatusChange(row.original, value as OrderStatus)
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ALL_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                <Badge variant={statusColors[status]}>
                  {status.replaceAll("_", " ")}
                </Badge>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    ...(actions.onAssignAgent
      ? [
          {
            id: "partner",
            header: "Partner",
            cell: ({ row }: { row: { original: Order } }) =>
              row.original.fulfillmentType === "delivery" ? (
                <div className="flex min-w-[10rem] flex-col gap-1.5">
                  <Select
                    value={row.original.deliveryAgentId ?? "none"}
                    onValueChange={(value) =>
                      actions.onAssignAgent?.(
                        row.original,
                        value === "none" ? null : value
                      )
                    }
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Assign" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {agents
                        .filter((agent) => agent.isActive)
                        .map((agent) => (
                          <SelectItem key={agent.id} value={agent.id}>
                            {agent.partnerType === "external_carrier"
                              ? `Carrier · ${agent.name}`
                              : `Driver · ${agent.name}`}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {row.original.carrierTrackingNumber ? (
                    <span className="truncate text-xs text-muted-foreground">
                      Track: {row.original.carrierTrackingNumber}
                    </span>
                  ) : null}
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              ),
          } as ColumnDef<Order>,
        ]
      : []),
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => (
        <time
          dateTime={row.original.createdAt}
          className="whitespace-nowrap text-sm tabular-nums text-muted-foreground"
        >
          {formatDateTime(row.original.createdAt)}
        </time>
      ),
    },
  ]
}
