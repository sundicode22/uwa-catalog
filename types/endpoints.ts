import type {
  CreateCategoryInput,
  CreateOrderInput,
  CreateDiscountCodeInput,
  DeliveryAgent,
  DeliveryZone,
  DeliveryZonePricingMode,
  DiscountCode,
  ProductReview,
  ReviewAggregate,
  ReviewStatus,
  CreateProductInput,
  CreateStoreInput,
  CreateStoreCustomerInput,
  UpdateStoreCustomerInput,
  CustomerListQuery,
  StoreCustomer,
  StoreTransactionListItem,
  TransactionListQuery,
  DashboardStats,
  Order,
  Category,
  ProductOptionsPayload,
  Product,
  ProductListQuery,
  OrderListQuery,
  Store,
  StoreWithCategories,
  UpdateCategoryInput,
  UpdateOrderStatusInput,
  UpdateDiscountCodeInput,
  ValidateDiscountResult,
  UpdateProductInput,
  UpdateStoreInput,
  UploadResult,
  FapshiEnvironment,
  FapshiSetupConfig,
  PaymentProviderConfig,
  RegisterInput,
  RegisterResult,
  ForgotPasswordInput,
  ResetPasswordInput,
  BillingSummary,
  BillingPlansResponse,
  CheckoutSessionResult,
  NotchPayVerifyResult,
  AccountSubscriptionPlan,
  PlanDefinition,
  WalletSummary,
  WalletLedgerEntry,
  WithdrawalRequest,
  WithdrawalStatus,
  AdminOverview,
  VisitorMetrics,
  AdminUserRow,
  AdminStoreRow,
  PlatformSettings,
} from "./domain"
import type { PaginationQuery, Paginated, PaginationMeta } from "./api"

export interface ApiEndpoints {
  "POST /auth/register": { body: RegisterInput; response: RegisterResult }
  "POST /auth/forgot-password": {
    body: ForgotPasswordInput
    response: { sent: true }
  }
  "POST /auth/reset-password": {
    body: ResetPasswordInput
    response: { reset: true }
  }

  "GET /health": { response: { status: string } }

  "GET /stores": { query?: PaginationQuery; response: Store[] }
  "POST /stores": { body: CreateStoreInput; response: Store }
  "GET /stores/:storeId": { params: { storeId: string }; response: Store }
  "PATCH /stores/:storeId": {
    params: { storeId: string }
    body: UpdateStoreInput
    response: Store
  }
  "GET /stores/slug/:slug": {
    params: { slug: string }
    response: StoreWithCategories
  }
  "GET /stores/:storeId/stats": {
    params: { storeId: string }
    response: DashboardStats
  }

  "GET /stores/:storeId/categories": {
    params: { storeId: string }
    response: Category[]
  }
  "POST /categories": { body: CreateCategoryInput; response: Category }
  "PATCH /categories/:id": {
    params: { id: string }
    body: UpdateCategoryInput
    response: Category
  }
  "DELETE /categories/:id": { params: { id: string }; response: { id: string } }

  "GET /stores/:storeId/products": {
    params: { storeId: string }
    query?: ProductListQuery
    response: Paginated<Product>
  }
  "GET /products/:id": { params: { id: string }; response: Product }
  "GET /products/:id/options": {
    params: { id: string }
    response: ProductOptionsPayload
  }
  "GET /stores/:storeId/products/slug/:slug": {
    params: { storeId: string; slug: string }
    response: Product
  }
  "POST /products": { body: CreateProductInput; response: Product }
  "PATCH /products/:id": {
    params: { id: string }
    body: UpdateProductInput
    response: Product
  }
  "DELETE /products/:id": { params: { id: string }; response: { id: string } }
  "POST /products/:id/duplicate": { params: { id: string }; response: Product }

  "GET /stores/:storeId/discounts": {
    params: { storeId: string }
    response: DiscountCode[]
  }
  "POST /discounts": {
    body: CreateDiscountCodeInput
    response: DiscountCode
  }
  "PATCH /discounts/:id": {
    params: { id: string }
    body: UpdateDiscountCodeInput
    response: DiscountCode
  }
  "DELETE /discounts/:id": { params: { id: string }; response: { id: string } }
  "POST /discounts/validate": {
    body: { storeId: string; code: string; subtotal: string }
    response: ValidateDiscountResult
  }

  "GET /stores/:storeId/orders": {
    params: { storeId: string }
    query?: OrderListQuery
    response: Paginated<Order>
  }
  "POST /orders": { body: CreateOrderInput; response: Order }
  "GET /stores/slug/:slug/orders/:token": {
    params: { slug: string; token: string }
    response: Order
  }
  "PATCH /orders/:id/status": {
    params: { id: string }
    body: UpdateOrderStatusInput
    response: Order
  }

  "GET /stores/:storeId/delivery-zones": {
    params: { storeId: string }
    response: DeliveryZone[]
  }
  "GET /stores/:storeId/delivery-zones/public": {
    params: { storeId: string }
    response: DeliveryZone[]
  }
  "POST /delivery-zones": {
    body: {
      storeId: string
      name: string
      areasText?: string | null
      pricingMode?: DeliveryZonePricingMode
      fee: string
      freeDeliveryMinimum?: string | null
      mapLat?: string | null
      mapLng?: string | null
      mapRadiusKm?: string | null
      isActive?: boolean
      sortOrder?: number
    }
    response: DeliveryZone
  }
  "PATCH /delivery-zones/:zoneId": {
    params: { zoneId: string }
    body: {
      name?: string
      areasText?: string | null
      pricingMode?: DeliveryZonePricingMode
      fee?: string
      freeDeliveryMinimum?: string | null
      mapLat?: string | null
      mapLng?: string | null
      mapRadiusKm?: string | null
      isActive?: boolean
      sortOrder?: number
    }
    response: DeliveryZone
  }
  "DELETE /delivery-zones/:zoneId": {
    params: { zoneId: string }
    response: { ok: true }
  }
  "GET /stores/:storeId/delivery-agents": {
    params: { storeId: string }
    response: DeliveryAgent[]
  }
  "POST /delivery-agents": {
    body: {
      storeId: string
      name: string
      phone: string
      whatsapp?: string | null
      partnerType?: "in_house_driver" | "external_carrier"
      carrierCode?: string | null
      carrierOtherName?: string | null
      notes?: string | null
      isActive?: boolean
    }
    response: DeliveryAgent
  }
  "PATCH /delivery-agents/:agentId": {
    params: { agentId: string }
    body: {
      name?: string
      phone?: string
      whatsapp?: string | null
      partnerType?: "in_house_driver" | "external_carrier"
      carrierCode?: string | null
      carrierOtherName?: string | null
      notes?: string | null
      isActive?: boolean
    }
    response: DeliveryAgent
  }
  "DELETE /delivery-agents/:agentId": {
    params: { agentId: string }
    response: { ok: true }
  }

  "POST /stores/:storeId/domain": {
    params: { storeId: string }
    body: { domain: string }
    response: {
      store: Store
      dns: {
        cnameHost: string
        cnameTarget: string
        txtHost: string
        txtValue: string
      }
    }
  }
  "POST /stores/:storeId/domain/verify": {
    params: { storeId: string }
    response: {
      store: Store
      verified: boolean
      error: string | null
      dns: {
        cnameHost: string
        cnameTarget: string
        txtHost: string
        txtValue: string
      }
    }
  }
  "DELETE /stores/:storeId/domain": {
    params: { storeId: string }
    response: Store
  }

  "GET /products/:productId/reviews": {
    params: { productId: string }
    response: { reviews: ProductReview[]; aggregate: ReviewAggregate }
  }
  "GET /stores/:storeId/reviews/aggregate": {
    params: { storeId: string }
    response: ReviewAggregate
  }
  "GET /stores/:storeId/reviews": {
    params: { storeId: string }
    response: ProductReview[]
  }
  "GET /c/:storeSlug/orders/:token/reviewable": {
    params: { storeSlug: string; token: string }
    response: {
      orderId: string
      customerName?: string
      items: Array<{
        productId: string
        name: string
        slug: string
        alreadyReviewed: boolean
      }>
    }
  }
  "POST /c/:storeSlug/orders/:token/reviews": {
    params: { storeSlug: string; token: string }
    body: {
      productId: string
      rating: number
      title?: string | null
      body: string
      authorName?: string | null
      authorEmail?: string | null
    }
    response: ProductReview
  }
  "PATCH /reviews/:reviewId": {
    params: { reviewId: string }
    body: { status: ReviewStatus }
    response: ProductReview
  }

  "GET /stores/:storeId/customers": {
    params: { storeId: string }
    query?: CustomerListQuery
    response: Paginated<StoreCustomer>
  }
  "GET /customers/:customerId": {
    params: { customerId: string }
    response: StoreCustomer
  }
  "POST /customers": {
    body: CreateStoreCustomerInput
    response: StoreCustomer
  }
  "PATCH /customers/:customerId": {
    params: { customerId: string }
    body: UpdateStoreCustomerInput
    response: StoreCustomer
  }

  "GET /stores/:storeId/transactions": {
    params: { storeId: string }
    query?: TransactionListQuery
    response: Paginated<StoreTransactionListItem>
  }

  "POST /uploads": {
    response: UploadResult
  }

  "GET /stores/:storeId/payment-providers": {
    params: { storeId: string }
    response: PaymentProviderConfig[]
  }

  "GET /stores/:storeId/payments/fapshi": {
    params: { storeId: string }
    response: FapshiSetupConfig | null
  }
  "POST /stores/:storeId/payments/fapshi": {
    params: { storeId: string }
    body: {
      apiUser: string
      apiKey?: string
      environment?: FapshiEnvironment
      webhookSecret?: string | null
      isEnabled?: boolean
      verify?: boolean
    }
    response: FapshiSetupConfig
  }
  "PATCH /stores/:storeId/payments/fapshi/enabled": {
    params: { storeId: string }
    body: { isEnabled: boolean }
    response: FapshiSetupConfig
  }
  "DELETE /stores/:storeId/payments/fapshi": {
    params: { storeId: string }
    response: { ok: true }
  }

  "GET /billing/plans": { response: BillingPlansResponse }
  "GET /billing": { response: BillingSummary }
  "GET /billing/admin/plans": { response: BillingPlansResponse }
  "PATCH /billing/admin/plans/:planId": {
    params: { planId: AccountSubscriptionPlan }
    body: {
      name?: string
      description?: string
      monthlyPriceUsd?: number
      monthlyPriceXaf?: number
      maxStores?: number
      maxProductsPerStore?: number
      features?: string[]
      sortOrder?: number
      isPopular?: boolean
      isActive?: boolean
    }
    response: { plan: PlanDefinition }
  }
  "POST /billing/stripe/checkout": {
    body: { plan: Exclude<AccountSubscriptionPlan, "free"> }
    response: CheckoutSessionResult
  }
  "POST /billing/stripe/portal": { response: CheckoutSessionResult }
  "POST /billing/notchpay/checkout": {
    body: { plan: Exclude<AccountSubscriptionPlan, "free"> }
    response: CheckoutSessionResult
  }
  "POST /billing/notchpay/verify": {
    body: { reference: string; paymentReference?: string }
    response: NotchPayVerifyResult
  }

  "GET /wallet": { response: WalletSummary }
  "GET /wallet/ledger": {
    query?: { page?: number; limit?: number; currency?: string }
    response: WalletLedgerEntry[]
  }
  "POST /wallet/withdrawals": {
    body: {
      amount: string
      currency: string
      payoutMethod: string
      payoutDetails: {
        accountName?: string
        phone?: string
        operator?: string
        notes?: string
      }
    }
    response: { withdrawal: WithdrawalRequest }
  }
  "GET /wallet/withdrawals": {
    query?: { page?: number; limit?: number }
    response: WithdrawalRequest[]
  }

  "GET /admin/overview": { response: AdminOverview }
  "GET /admin/withdrawals": {
    query?: { page?: number; limit?: number; status?: WithdrawalStatus; search?: string }
    response: WithdrawalRequest[]
  }
  "PATCH /admin/withdrawals/:id": {
    params: { id: string }
    body: { action: "approve" | "reject" | "mark_paid"; note?: string }
    response: { withdrawal: WithdrawalRequest }
  }
  "GET /admin/users": {
    query?: { page?: number; limit?: number; search?: string }
    response: AdminUserRow[]
  }
  "GET /admin/stores": {
    query?: { page?: number; limit?: number; search?: string }
    response: AdminStoreRow[]
  }
  "GET /admin/visitors": {
    query?: { storeId?: string; days?: number }
    response: VisitorMetrics
  }
  "GET /admin/settings": { response: { settings: PlatformSettings } }
  "PATCH /admin/settings": {
    body: { platformFeePercent?: number; minWithdrawalAmount?: number }
    response: { settings: PlatformSettings }
  }

  "POST /analytics/pageview": {
    body: {
      storeSlug: string
      path: string
      visitorId: string
      referrer?: string
      userAgent?: string
    }
    response: { recorded: boolean }
  }
}

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE"

export type EndpointKey = keyof ApiEndpoints

export type EndpointParams<K extends EndpointKey> = ApiEndpoints[K] extends {
  params: infer P
}
  ? P
  : never

export type EndpointQuery<K extends EndpointKey> = ApiEndpoints[K] extends {
  query?: infer Q
}
  ? Q
  : never

export type EndpointBody<K extends EndpointKey> = ApiEndpoints[K] extends {
  body?: infer B
}
  ? B
  : never

export type EndpointResponse<K extends EndpointKey> =
  ApiEndpoints[K] extends { response: infer R } ? R : never
