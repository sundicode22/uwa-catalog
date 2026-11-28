import { Elysia, t } from "elysia"
import { authPlugin } from "../plugins/auth"
import { fapshiController } from "../controllers/fapshi.controller"

export const fapshiRoutes = new Elysia()
  .use(authPlugin)
  .get("/stores/:storeId/payments/fapshi", ({ params, userId }) =>
    fapshiController.get(userId, params.storeId)
  )
  .post(
    "/stores/:storeId/payments/fapshi",
    ({ params, userId, body }) =>
      fapshiController.upsert(userId, params.storeId, body),
    {
      body: t.Object({
        apiUser: t.String(),
        apiKey: t.Optional(t.String()),
        environment: t.Optional(
          t.Union([t.Literal("sandbox"), t.Literal("live")])
        ),
        webhookSecret: t.Optional(t.Nullable(t.String())),
        isEnabled: t.Optional(t.Boolean()),
        verify: t.Optional(t.Boolean()),
      }),
    }
  )
  .patch(
    "/stores/:storeId/payments/fapshi/enabled",
    ({ params, userId, body }) =>
      fapshiController.setEnabled(userId, params.storeId, body),
    { body: t.Object({ isEnabled: t.Boolean() }) }
  )
  .delete("/stores/:storeId/payments/fapshi", ({ params, userId }) =>
    fapshiController.disconnect(userId, params.storeId)
  )
