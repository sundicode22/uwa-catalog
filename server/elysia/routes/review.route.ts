import { Elysia } from "elysia"
import { authPlugin } from "../plugins/auth"
import { reviewController } from "../controllers/review.controller"
import { createReviewBody, moderateReviewBody } from "../schemas/review"

export const reviewRoutes = new Elysia()
  .use(authPlugin)
  .get("/products/:productId/reviews", ({ params }) =>
    reviewController.listPublic(params.productId)
  )
  .get("/stores/:storeId/reviews/aggregate", ({ params }) =>
    reviewController.storeAggregate(params.storeId)
  )
  .get("/stores/:storeId/reviews", ({ params, userId }) =>
    reviewController.listMerchant(userId, params.storeId)
  )
  .get("/c/:storeSlug/orders/:token/reviewable", ({ params }) =>
    reviewController.reviewable(params.storeSlug, params.token)
  )
  .post(
    "/c/:storeSlug/orders/:token/reviews",
    ({ params, body }) =>
      reviewController.create(params.storeSlug, params.token, body),
    { body: createReviewBody }
  )
  .patch(
    "/reviews/:reviewId",
    ({ params, userId, body }) =>
      reviewController.moderate(userId, params.reviewId, body),
    { body: moderateReviewBody }
  )
