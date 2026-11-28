import { AppError } from "@/server/elysia/plugins/errors"

const DEFAULT_NOTCHPAY_API_URL = "https://api.notchpay.co"

function getApiUrl() {
  return (process.env.NOTCHPAY_API_URL ?? DEFAULT_NOTCHPAY_API_URL).replace(
    /\/$/,
    ""
  )
}

function getSecretKey() {
  return (
    process.env.NOTCHPAY_SECRET_KEY ??
    process.env.NOTCHPAY_PRIVATE_KEY ??
    process.env.NOTCHPAY_PUBLIC_KEY
  )
}

export function instantPayoutsEnabled() {
  return process.env.INSTANT_PAYOUTS_ENABLED === "true"
}

export type DisburseInput = {
  amountMinor: number
  currency: string
  phone: string
  operator?: string
  accountName?: string
  idempotencyKey: string
  description?: string
}

export type DisburseResult =
  | {
      ok: true
      providerRef: string
      providerStatus: string
      raw?: unknown
    }
  | {
      ok: false
      providerStatus: string
      failureReason: string
      raw?: unknown
    }

/**
 * Best-effort NotchPay transfer/disburse.
 * When Instant Payouts are disabled or the provider is not configured,
 * callers should keep the withdrawal in the manual admin queue.
 */
export async function disburseMobileMoney(
  input: DisburseInput
): Promise<DisburseResult> {
  if (!instantPayoutsEnabled()) {
    return {
      ok: false,
      providerStatus: "disabled",
      failureReason: "Instant payouts are disabled",
    }
  }

  const secret = getSecretKey()
  if (!secret) {
    return {
      ok: false,
      providerStatus: "not_configured",
      failureReason: "NotchPay secret key is not configured",
    }
  }

  const channel =
    input.operator?.toLowerCase() === "orange" ? "orange" : "mtn"

  try {
    const response = await fetch(`${getApiUrl()}/transfers`, {
      method: "POST",
      headers: {
        Authorization: secret,
        "Content-Type": "application/json",
        "X-Idempotency-Key": input.idempotencyKey,
      },
      body: JSON.stringify({
        amount: input.amountMinor,
        currency: input.currency.toUpperCase(),
        description: input.description ?? "Merchant wallet payout",
        beneficiary: {
          phone: input.phone,
          name: input.accountName,
          channel,
        },
        reference: input.idempotencyKey,
      }),
    })

    const data = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >
    const providerRef =
      (typeof data.reference === "string" && data.reference) ||
      (typeof data.id === "string" && data.id) ||
      (typeof (data.data as { id?: string } | undefined)?.id === "string"
        ? (data.data as { id: string }).id
        : null) ||
      input.idempotencyKey

    if (!response.ok) {
      return {
        ok: false,
        providerStatus: "failed",
        failureReason:
          (typeof data.message === "string" && data.message) ||
          `NotchPay transfer failed (${response.status})`,
        raw: data,
      }
    }

    const status =
      (typeof data.status === "string" && data.status) ||
      (typeof (data.data as { status?: string } | undefined)?.status === "string"
        ? (data.data as { status: string }).status
        : "processing")

    if (status === "failed" || status === "error") {
      return {
        ok: false,
        providerStatus: status,
        failureReason:
          (typeof data.message === "string" && data.message) ||
          "Transfer failed",
        raw: data,
      }
    }

    return {
      ok: true,
      providerRef,
      providerStatus: status,
      raw: data,
    }
  } catch (error) {
    return {
      ok: false,
      providerStatus: "error",
      failureReason:
        error instanceof Error ? error.message : "Transfer request failed",
    }
  }
}

export function assertInstantPayoutConfigured() {
  if (!instantPayoutsEnabled()) {
    throw new AppError(
      "BAD_REQUEST",
      "Instant payouts are not enabled on this environment",
      400
    )
  }
}
