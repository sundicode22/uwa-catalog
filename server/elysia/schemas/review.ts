import { t } from "elysia"

export const createReviewBody = t.Object({
  productId: t.String(),
  rating: t.Number(),
  title: t.Optional(t.Nullable(t.String())),
  body: t.String(),
  authorName: t.Optional(t.Nullable(t.String())),
  authorEmail: t.Optional(t.Nullable(t.String())),
})

export const moderateReviewBody = t.Object({
  status: t.Union([
    t.Literal("published"),
    t.Literal("hidden"),
    t.Literal("flagged"),
  ]),
})
