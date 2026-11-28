import { Elysia, t } from "elysia"
import { authPlugin } from "../plugins/auth"
import { domainController } from "../controllers/domain.controller"

export const domainRoutes = new Elysia()
  .use(authPlugin)
  .post(
    "/stores/:storeId/domain",
    ({ params, userId, body }) =>
      domainController.setDomain(userId, params.storeId, body),
    { body: t.Object({ domain: t.String() }) }
  )
  .post("/stores/:storeId/domain/verify", ({ params, userId }) =>
    domainController.verifyDomain(userId, params.storeId)
  )
  .delete("/stores/:storeId/domain", ({ params, userId }) =>
    domainController.clearDomain(userId, params.storeId)
  )
