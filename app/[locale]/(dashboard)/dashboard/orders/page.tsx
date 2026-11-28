"use client"

import { useState } from "react"
import { DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/data-table/data-table"
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar"
import { getOrderColumns } from "@/components/data-table/columns/order-columns"
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders"
import { useDeliveryAgents } from "@/hooks/use-delivery"
import { useStore } from "@/hooks/use-store"
import { buildCarrierTrackingUrl } from "@/lib/delivery/carriers"
import { downloadCsv } from "@/lib/export-csv"
import type { Order, OrderStatus } from "@/types/domain"

export default function OrdersPage() {
  const { store } = useStore()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const { data: result, isLoading } = useOrders(page, 10, {
    search,
    status: statusFilter,
  })
  const { data: agents = [] } = useDeliveryAgents(store?.id)
  const updateStatus = useUpdateOrderStatus()

  const orders = (result?.data as Order[] | undefined) ?? []
  const meta = result?.meta

  if (!store) {
    return <p className="text-muted-foreground">Create a store first.</p>
  }

  const columns = getOrderColumns({
    currency: store.currency,
    agents,
    onStatusChange: async (order, status: OrderStatus) => {
      await updateStatus.mutateAsync({
        params: { id: order.id },
        body: { status },
      })
    },
    onAssignAgent: async (order, agentId) => {
      const agent = agents.find((a) => a.id === agentId)
      let carrierTrackingNumber: string | null | undefined
      let carrierTrackingUrl: string | null | undefined
      if (agent?.partnerType === "external_carrier") {
        const entered = window.prompt(
          "Carrier tracking number (optional — leave blank to skip)"
        )
        if (entered?.trim()) {
          carrierTrackingNumber = entered.trim()
          carrierTrackingUrl = buildCarrierTrackingUrl(
            agent.carrierCode,
            carrierTrackingNumber,
            store.currency
          )
        }
      }
      await updateStatus.mutateAsync({
        params: { id: order.id },
        body: {
          deliveryAgentId: agentId,
          ...(carrierTrackingNumber !== undefined
            ? { carrierTrackingNumber, carrierTrackingUrl }
            : {}),
          status:
            agentId && order.status === "confirmed"
              ? "out_for_delivery"
              : undefined,
        },
      })
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Orders</h1>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={orders.length === 0}
          onClick={() =>
            downloadCsv("orders.csv", [
              [
                "Customer",
                "Phone",
                "Zone",
                "Total",
                "Status",
                "Source",
                "Date",
              ],
              ...orders.map((order) => [
                order.customerName,
                order.customerPhone,
                order.deliveryZoneName ?? "",
                order.total,
                order.status,
                order.source,
                new Date(order.createdAt).toLocaleString(),
              ]),
            ])
          }
        >
          <DownloadIcon className="size-4" />
          Export CSV
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        meta={meta}
        onPageChange={setPage}
        isLoading={isLoading}
        getRowId={(row) => row.id}
        toolbar={
          <DataTableToolbar
            search={search}
            onSearchChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            searchPlaceholder="Search by customer or phone..."
            filters={[
              {
                label: "Status",
                value: statusFilter,
                onChange: (value) => {
                  setStatusFilter(value)
                  setPage(1)
                },
                options: [
                  { label: "All statuses", value: "all" },
                  { label: "Pending", value: "pending" },
                  { label: "Confirmed", value: "confirmed" },
                  { label: "Out for delivery", value: "out_for_delivery" },
                  { label: "Fulfilled", value: "fulfilled" },
                  { label: "Cancelled", value: "cancelled" },
                ],
              },
            ]}
          />
        }
      />
    </div>
  )
}
