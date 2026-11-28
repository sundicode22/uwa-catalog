import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  calculateDeliveryFee,
  feeFromZone,
  postDiscountSubtotal,
} from "../lib/checkout/totals"

describe("delivery zone pricing", () => {
  it("returns zero for pickup", () => {
    assert.equal(
      calculateDeliveryFee({
        subtotal: 10000,
        fulfillmentType: "pickup",
        deliveryEnabled: true,
        deliveryFee: "1500",
      }),
      0
    )
  })

  it("uses zone fee when provided", () => {
    assert.equal(
      calculateDeliveryFee({
        subtotal: 5000,
        fulfillmentType: "delivery",
        deliveryEnabled: true,
        deliveryFee: "999",
        zone: { fee: "1500", pricingMode: "fixed" },
      }),
      1500
    )
  })

  it("honors free-above threshold on post-discount subtotal", () => {
    const afterDiscount = postDiscountSubtotal(20000, 2000)
    assert.equal(afterDiscount, 18000)
    assert.equal(
      feeFromZone(
        {
          fee: "2000",
          freeDeliveryMinimum: "15000",
          pricingMode: "free_above_minimum",
        },
        afterDiscount
      ),
      0
    )
  })

  it("keeps fee when below free threshold", () => {
    assert.equal(
      feeFromZone(
        {
          fee: "2000",
          freeDeliveryMinimum: "25000",
          pricingMode: "fixed",
        },
        10000
      ),
      2000
    )
  })
})
