import NextAuth from "next-auth"
import createIntlMiddleware from "next-intl/middleware"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { authConfig } from "./auth.config"
import { routing } from "./i18n/routing"
import {
  isPlatformHost,
  mapCustomHostPath,
  normalizeRequestHost,
} from "./lib/domains/map-path"

const intlMiddleware = createIntlMiddleware(routing)
const { auth } = NextAuth(authConfig)

function catalogLocaleResponse(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/c/")) {
    return null
  }

  const response = NextResponse.next()
  const cookie = request.cookies.get("NEXT_LOCALE")?.value
  const locale =
    cookie && routing.locales.includes(cookie as (typeof routing.locales)[number])
      ? cookie
      : request.headers.get("accept-language")?.toLowerCase().includes("fr")
        ? "fr"
        : routing.defaultLocale
  response.headers.set("x-next-intl-locale", locale)
  return response
}

async function customDomainRewrite(request: NextRequest) {
  const host = normalizeRequestHost(request.headers.get("host"))
  if (!host || isPlatformHost(host)) return null

  const lookupUrl = new URL("/api/internal/domain-lookup", request.url)
  lookupUrl.searchParams.set("host", host)

  try {
    const response = await fetch(lookupUrl, {
      headers: { "x-internal-domain-lookup": "1" },
      next: { revalidate: 30 },
    })
    if (!response.ok) return null
    const data = (await response.json()) as {
      store: { slug: string; customDomain: string | null } | null
    }
    if (!data.store?.slug) return null

    const mapped = mapCustomHostPath(data.store.slug, request.nextUrl.pathname)
    if (mapped === null) {
      const appHost =
        process.env.NEXT_PUBLIC_APP_HOST ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        request.nextUrl.origin
      const target = new URL(request.nextUrl.pathname, appHost.startsWith("http") ? appHost : `https://${appHost}`)
      target.search = request.nextUrl.search
      return NextResponse.redirect(target)
    }

    const url = request.nextUrl.clone()
    url.pathname = mapped
    const rewrite = NextResponse.rewrite(url)
    rewrite.headers.set("x-store-slug", data.store.slug)
    if (data.store.customDomain) {
      rewrite.headers.set("x-custom-domain", data.store.customDomain)
    }
    const cookie = request.cookies.get("NEXT_LOCALE")?.value
    const locale =
      cookie &&
      routing.locales.includes(cookie as (typeof routing.locales)[number])
        ? cookie
        : request.headers.get("accept-language")?.toLowerCase().includes("fr")
          ? "fr"
          : routing.defaultLocale
    rewrite.headers.set("x-next-intl-locale", locale)
    return rewrite
  } catch {
    return null
  }
}

export const proxy = auth(async (request) => {
  const domainResponse = await customDomainRewrite(request)
  if (domainResponse) return domainResponse

  const catalogResponse = catalogLocaleResponse(request)
  if (catalogResponse) {
    return catalogResponse
  }

  if (request.nextUrl.pathname.startsWith("/api")) {
    return
  }

  return intlMiddleware(request)
})

export const config = {
  matcher: [
    "/",
    "/(en|fr)/:path*",
    "/c/:path*",
    "/dashboard/:path*",
    "/admin",
    "/admin/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/auth/:path*",
    "/products/:path*",
    "/orders/:path*",
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
}
