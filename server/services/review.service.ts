import { and, avg, count, desc, eq, inArray } from "drizzle-orm"
import {
  db,
  orderItems,
  orders,
  productReviews,
  products,
  stores,
} from "@/lib/db"
import { badRequest, notFound } from "@/server/elysia/plugins/errors"
import { tenancyService } from "./tenancy.service"

function serializeReview(
  row: typeof productReviews.$inferSelect,
  productName?: string
) {
  return {
    id: row.id,
    storeId: row.storeId,
    productId: row.productId,
    orderId: row.orderId,
    rating: row.rating,
    title: row.title,
    body: row.body,
    authorName: row.authorName,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    ...(productName ? { productName } : {}),
  }
}

async function findOrderByTracking(storeSlug: string, trackingToken: string) {
  const [store] = await db
    .select()
    .from(stores)
    .where(eq(stores.slug, storeSlug))
  if (!store) notFound("Store not found")

  const [order] = await db
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.storeId, store.id),
        eq(orders.trackingToken, trackingToken)
      )
    )
  if (!order) notFound("Order not found")
  return order
}

export const reviewService = {
  async getProductAggregate(productId: string) {
    const [row] = await db
      .select({
        average: avg(productReviews.rating),
        count: count(),
      })
      .from(productReviews)
      .where(
        and(
          eq(productReviews.productId, productId),
          eq(productReviews.status, "published")
        )
      )

    const reviewCount = Number(row?.count ?? 0)
    const average =
      reviewCount === 0 ? 0 : Number.parseFloat(String(row?.average ?? 0))

    return {
      average: Math.round(average * 10) / 10,
      count: reviewCount,
    }
  },

  async getStoreAggregate(storeId: string) {
    const [row] = await db
      .select({
        average: avg(productReviews.rating),
        count: count(),
      })
      .from(productReviews)
      .where(
        and(
          eq(productReviews.storeId, storeId),
          eq(productReviews.status, "published")
        )
      )

    const reviewCount = Number(row?.count ?? 0)
    const average =
      reviewCount === 0 ? 0 : Number.parseFloat(String(row?.average ?? 0))

    return {
      average: Math.round(average * 10) / 10,
      count: reviewCount,
    }
  },

  async listPublicForProduct(productId: string, limit = 20) {
    const rows = await db
      .select()
      .from(productReviews)
      .where(
        and(
          eq(productReviews.productId, productId),
          eq(productReviews.status, "published")
        )
      )
      .orderBy(desc(productReviews.createdAt))
      .limit(Math.min(50, Math.max(1, limit)))

    return rows.map((row) => serializeReview(row))
  },

  async listForStore(storeId: string, userId: string) {
    await tenancyService.assertStoreOwner(storeId, userId)
    const rows = await db
      .select({
        review: productReviews,
        productName: products.name,
      })
      .from(productReviews)
      .innerJoin(products, eq(products.id, productReviews.productId))
      .where(eq(productReviews.storeId, storeId))
      .orderBy(desc(productReviews.createdAt))
      .limit(200)

    return rows.map(({ review, productName }) =>
      serializeReview(review, productName)
    )
  },

  async listReviewableItems(storeSlug: string, trackingToken: string) {
    const order = await findOrderByTracking(storeSlug, trackingToken)
    if (order.status !== "fulfilled") {
      badRequest("Reviews are available after the order is fulfilled")
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id))

    const productIds = [...new Set(items.map((i) => i.productId))]
    if (productIds.length === 0) return { orderId: order.id, items: [] }

    const existing = await db
      .select({ productId: productReviews.productId })
      .from(productReviews)
      .where(
        and(
          eq(productReviews.orderId, order.id),
          inArray(productReviews.productId, productIds)
        )
      )
    const reviewed = new Set(existing.map((e) => e.productId))

    const productRows = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
      })
      .from(products)
      .where(inArray(products.id, productIds))

    return {
      orderId: order.id,
      customerName: order.customerName,
      items: productRows.map((p) => ({
        productId: p.id,
        name: p.name,
        slug: p.slug,
        alreadyReviewed: reviewed.has(p.id),
      })),
    }
  },

  async createFromTracking(
    storeSlug: string,
    trackingToken: string,
    input: {
      productId: string
      rating: number
      title?: string | null
      body: string
      authorName?: string | null
      authorEmail?: string | null
    }
  ) {
    const order = await findOrderByTracking(storeSlug, trackingToken)
    if (order.status !== "fulfilled") {
      badRequest("You can only review after the order is fulfilled")
    }

    const rating = Math.round(input.rating)
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      badRequest("Rating must be between 1 and 5")
    }
    const body = input.body.trim()
    if (body.length < 10) {
      badRequest("Review must be at least 10 characters")
    }
    if (body.length > 2000) badRequest("Review is too long")

    const [item] = await db
      .select()
      .from(orderItems)
      .where(
        and(
          eq(orderItems.orderId, order.id),
          eq(orderItems.productId, input.productId)
        )
      )
    if (!item) badRequest("That product was not in this order")

    const [product] = await db
      .select()
      .from(products)
      .where(
        and(eq(products.id, input.productId), eq(products.storeId, order.storeId))
      )
    if (!product) notFound("Product not found")

    const [existing] = await db
      .select()
      .from(productReviews)
      .where(
        and(
          eq(productReviews.orderId, order.id),
          eq(productReviews.productId, input.productId)
        )
      )
    if (existing) badRequest("You already reviewed this product for this order")

    const authorName =
      input.authorName?.trim() || order.customerName || "Customer"

    try {
      const [row] = await db
        .insert(productReviews)
        .values({
          storeId: order.storeId,
          productId: input.productId,
          orderId: order.id,
          rating,
          title: input.title?.trim() || null,
          body,
          authorName,
          authorEmail: input.authorEmail?.trim().toLowerCase() || null,
          status: "published",
        })
        .returning()

      return serializeReview(row, product.name)
    } catch {
      badRequest("Could not save review — it may already exist")
      throw new Error("unreachable")
    }
  },

  async moderate(
    userId: string,
    reviewId: string,
    status: "published" | "hidden" | "flagged"
  ) {
    const [existing] = await db
      .select()
      .from(productReviews)
      .where(eq(productReviews.id, reviewId))
    if (!existing) notFound("Review not found")
    await tenancyService.assertStoreOwner(existing.storeId, userId)

    const [row] = await db
      .update(productReviews)
      .set({ status, updatedAt: new Date() })
      .where(eq(productReviews.id, reviewId))
      .returning()

    return serializeReview(row)
  },
}
