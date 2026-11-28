/**
 * Fapshi API client (Cameroon MTN MoMo / Orange Money).
 * Docs: https://docs.fapshi.com
 *
 * Setup-only for now — initiate-pay / status helpers are ready for the
 * checkout wiring pass; do not expose credentials to the browser.
 */

export type FapshiEnvironment = "sandbox" | "live"

export type FapshiCredentials = {
  apiUser: string
  apiKey: string
  environment: FapshiEnvironment
  webhookSecret?: string | null
}

const BASE_URLS: Record<FapshiEnvironment, string> = {
  sandbox: "https://sandbox.fapshi.com",
  live: "https://live.fapshi.com",
}

export function detectFapshiEnvironment(apiKey: string): FapshiEnvironment {
  return apiKey.trim().startsWith("FAK_TEST_") ? "sandbox" : "live"
}

export function fapshiBaseUrl(environment: FapshiEnvironment) {
  return BASE_URLS[environment]
}

async function fapshiFetch<T>(
  credentials: FapshiCredentials,
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(
    `${fapshiBaseUrl(credentials.environment)}${path}`,
    {
      ...init,
      headers: {
        "Content-Type": "application/json",
        apiuser: credentials.apiUser,
        apikey: credentials.apiKey,
        ...(init?.headers ?? {}),
      },
    }
  )

  const data = (await response.json().catch(() => ({}))) as T & {
    message?: string
  }

  if (!response.ok) {
    throw new Error(
      data.message || `Fapshi request failed (${response.status})`
    )
  }

  return data
}

/** Lightweight credential check — hits payment-status with a dummy id. */
export async function verifyFapshiCredentials(
  credentials: FapshiCredentials
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(
      `${fapshiBaseUrl(credentials.environment)}/payment-status/setup-check`,
      {
        method: "GET",
        headers: {
          apiuser: credentials.apiUser,
          apikey: credentials.apiKey,
        },
      }
    )

    // Auth failures are typically 401/403. 400/404 mean the key was accepted
    // but the transaction id is invalid — which is what we want for setup.
    if (response.status === 401 || response.status === 403) {
      const data = (await response.json().catch(() => ({}))) as {
        message?: string
      }
      return {
        ok: false,
        error: data.message || "Invalid Fapshi API credentials",
      }
    }

    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not reach Fapshi. Check your network and try again.",
    }
  }
}

/** Ready for the next pass — not used by checkout yet. */
export async function initiateFapshiPay(
  credentials: FapshiCredentials,
  input: {
    amount: number
    email?: string
    redirectUrl?: string
    userId?: string
    externalId?: string
    message?: string
  }
) {
  return fapshiFetch<{
    message: string
    link: string
    transId: string
    dateInitiated: string
  }>(credentials, "/initiate-pay", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

/** Ready for the next pass — not used by checkout yet. */
export async function getFapshiPaymentStatus(
  credentials: FapshiCredentials,
  transId: string
) {
  return fapshiFetch<Record<string, unknown>>(
    credentials,
    `/payment-status/${encodeURIComponent(transId)}`
  )
}
