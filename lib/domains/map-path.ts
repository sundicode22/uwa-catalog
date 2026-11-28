/** Map a custom-host pathname onto the storefront `/c/{slug}` tree. */
export function mapCustomHostPath(storeSlug: string, pathname: string) {
  if (pathname === "/" || pathname === "") {
    return `/c/${storeSlug}`
  }
  if (pathname.startsWith("/products/")) {
    return `/c/${storeSlug}${pathname}`
  }
  if (pathname.startsWith("/orders/")) {
    return `/c/${storeSlug}${pathname}`
  }
  if (pathname.startsWith("/c/")) {
    return pathname
  }
  // Platform surfaces should not be served on custom domains.
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/billing") ||
    pathname.startsWith("/api")
  ) {
    return null
  }
  return `/c/${storeSlug}${pathname.startsWith("/") ? pathname : `/${pathname}`}`
}

export function normalizeRequestHost(hostHeader: string | null) {
  if (!hostHeader) return null
  return hostHeader.split(":")[0]?.toLowerCase().replace(/\.$/, "") || null
}

export function isPlatformHost(host: string) {
  const configured = [
    process.env.NEXT_PUBLIC_APP_HOST,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL,
    "localhost",
    "127.0.0.1",
  ]
    .filter(Boolean)
    .map((value) =>
      String(value)
        .replace(/^https?:\/\//, "")
        .split("/")[0]
        .split(":")[0]
        .toLowerCase()
    )

  return configured.includes(host)
}
