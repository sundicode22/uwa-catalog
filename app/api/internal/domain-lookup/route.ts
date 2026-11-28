import { NextResponse } from "next/server"
import { domainService } from "@/server/services/domain.service"
import { isPlatformHost, normalizeRequestHost } from "@/lib/domains/map-path"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const host = normalizeRequestHost(searchParams.get("host"))
  if (!host || isPlatformHost(host)) {
    return NextResponse.json({ store: null })
  }

  const store = await domainService.getByCustomDomain(host)
  if (!store) {
    return NextResponse.json({ store: null })
  }

  return NextResponse.json({
    store: {
      id: store.id,
      slug: store.slug,
      customDomain: store.customDomain,
    },
  })
}
