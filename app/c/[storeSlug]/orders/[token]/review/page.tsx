import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LeaveReviewClient } from "@/components/reviews/leave-review-client"
import { getStoreBySlug } from "@/lib/catalog/get-store-by-slug"
import { buildPrivateMetadata } from "@/lib/seo/metadata"
import { orderService } from "@/server/services"

export async function generateMetadata(): Promise<Metadata> {
  return buildPrivateMetadata("Leave a review")
}

export default async function LeaveReviewPage({
  params,
}: {
  params: Promise<{ storeSlug: string; token: string }>
}) {
  const { storeSlug, token } = await params
  const store = await getStoreBySlug(storeSlug)
  if (!store) notFound()

  try {
    const order = await orderService.getByTrackingToken(storeSlug, token)
    if (order.status !== "fulfilled") {
      notFound()
    }
  } catch {
    notFound()
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <LeaveReviewClient
        storeSlug={storeSlug}
        token={token}
        storeName={store.name}
      />
    </div>
  )
}
