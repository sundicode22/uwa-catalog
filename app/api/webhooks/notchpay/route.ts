import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db, withdrawalRequests } from "@/lib/db"
import { notchpayBillingService } from "@/server/services/billing/notchpay.service"
import { withdrawalService } from "@/server/services/withdrawal.service"

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get("x-notch-signature")

    // Attempt payout transfer settlement before billing handler
    try {
      const payload = JSON.parse(rawBody) as {
        event?: string
        data?: {
          reference?: string
          id?: string
          status?: string
          message?: string
        }
        reference?: string
        status?: string
      }
      const ref =
        payload.data?.reference ||
        payload.data?.id ||
        payload.reference ||
        null
      const status = (
        payload.data?.status ||
        payload.status ||
        ""
      ).toLowerCase()
      const event = (payload.event || "").toLowerCase()

      if (
        ref &&
        (event.includes("transfer") ||
          event.includes("payout") ||
          status === "complete" ||
          status === "completed" ||
          status === "success" ||
          status === "failed")
      ) {
        const [row] = await db
          .select()
          .from(withdrawalRequests)
          .where(eq(withdrawalRequests.providerRef, ref))

        if (row) {
          if (
            status === "complete" ||
            status === "completed" ||
            status === "success" ||
            status === "paid"
          ) {
            await withdrawalService.finalizeProviderPaid(row.id, ref, status)
          } else if (status === "failed" || status === "error") {
            await withdrawalService.markProviderFailed(
              row.id,
              payload.data?.message || "Provider reported transfer failure",
              status
            )
          }
        }
      }
    } catch {
      // Non-transfer payloads continue to billing webhook
    }

    await notchpayBillingService.handleWebhook(rawBody, signature)
    return NextResponse.json({ received: true })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Webhook handler failed"
    const status =
      error && typeof error === "object" && "status" in error
        ? (error as { status: number }).status
        : 400
    return NextResponse.json({ error: message }, { status })
  }
}
