import { Elysia } from "elysia"
import { authPlugin } from "../plugins/auth"
import { deliveryController } from "../controllers/delivery.controller"
import {
  createDeliveryAgentBody,
  createDeliveryZoneBody,
  updateDeliveryAgentBody,
  updateDeliveryZoneBody,
} from "../schemas/delivery"

export const deliveryRoutes = new Elysia()
  .use(authPlugin)
  .get("/stores/:storeId/delivery-zones", ({ params, userId }) =>
    deliveryController.listZones(userId, params.storeId)
  )
  .get("/stores/:storeId/delivery-zones/public", ({ params }) =>
    deliveryController.listPublicZones(params.storeId)
  )
  .post(
    "/delivery-zones",
    ({ userId, body }) => deliveryController.createZone(userId, body),
    { body: createDeliveryZoneBody }
  )
  .patch(
    "/delivery-zones/:zoneId",
    ({ params, userId, body }) =>
      deliveryController.updateZone(userId, params.zoneId, body),
    { body: updateDeliveryZoneBody }
  )
  .delete("/delivery-zones/:zoneId", ({ params, userId }) =>
    deliveryController.deleteZone(userId, params.zoneId)
  )
  .get("/stores/:storeId/delivery-agents", ({ params, userId }) =>
    deliveryController.listAgents(userId, params.storeId)
  )
  .post(
    "/delivery-agents",
    ({ userId, body }) => deliveryController.createAgent(userId, body),
    { body: createDeliveryAgentBody }
  )
  .patch(
    "/delivery-agents/:agentId",
    ({ params, userId, body }) =>
      deliveryController.updateAgent(userId, params.agentId, body),
    { body: updateDeliveryAgentBody }
  )
  .delete("/delivery-agents/:agentId", ({ params, userId }) =>
    deliveryController.deleteAgent(userId, params.agentId)
  )
