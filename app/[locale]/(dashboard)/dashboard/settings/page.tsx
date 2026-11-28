"use client"

import { Suspense, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { isValidPhoneNumber } from "react-phone-number-input"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FormInput } from "@/components/ui/form-input"
import { PhoneInput } from "@/components/ui/phone-input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Link } from "@/i18n/navigation"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { DiscountCodesCard } from "@/components/dashboard/discount-codes-card"
import { DomainSettingsCard } from "@/components/dashboard/domain-settings-card"
import { FapshiSetupCard } from "@/components/dashboard/fapshi-setup-card"
import { SeoFieldHints } from "@/components/seo/seo-field-hints"
import {
  MobileSettingsTabs,
  SettingsMenu,
} from "@/components/settings/settings-menu"
import { StoreImageUpload } from "@/components/uploads/store-image-upload"
import { useStore } from "@/hooks/use-store"
import { useApiMutation } from "@/hooks/use-api"
import { STORE_CURRENCIES } from "@/lib/currencies"
import { storeQueryKeys } from "@/lib/invalidate-keys"
import {
  resolveSettingsSection,
  SETTINGS_SECTIONS,
} from "@/lib/settings-nav"

const schema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  logoUrl: z.string().nullable().optional(),
  coverImageUrl: z.string().nullable().optional(),
  whatsappNumber: z
    .string()
    .optional()
    .refine((value) => !value || isValidPhoneNumber(value), {
      message: "Enter a valid phone number",
    }),
  orderMode: z.enum(["whatsapp", "managed"]),
  catalogLayout: z.enum(["grid-2", "grid-3", "grid-4", "list", "masonry"]),
  isPublished: z.boolean(),
  currency: z.string().min(3).max(3),
  storefrontTier: z.enum(["basic", "premium"]),
  pickupEnabled: z.boolean(),
  deliveryEnabled: z.boolean(),
  deliveryFee: z.string(),
  freeDeliveryMinimum: z.string().optional(),
  lowStockThreshold: z.number().min(0),
  notifyOnNewOrder: z.boolean(),
  storefrontPaymentsEnabled: z.boolean(),
})

type SettingsValues = z.infer<typeof schema>

function SettingsPageInner() {
  const search = useSearchParams()
  const section = resolveSettingsSection(search.get("section"))
  const activeMeta = SETTINGS_SECTIONS.find((s) => s.id === section)
  const { store } = useStore()
  const updateStore = useApiMutation("PATCH /stores/:storeId", "PATCH", {
    successMessage: "Settings saved",
    invalidateKeys: store
      ? [
          ["GET /stores"],
          storeQueryKeys(store.id).stats,
          ["GET /products"],
        ]
      : [["GET /stores"]],
  })

  const form = useForm<SettingsValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      logoUrl: null,
      coverImageUrl: null,
      whatsappNumber: "",
      orderMode: "whatsapp",
      catalogLayout: "grid-3",
      isPublished: false,
      currency: "USD",
      storefrontTier: "basic",
      pickupEnabled: true,
      deliveryEnabled: false,
      deliveryFee: "0",
      freeDeliveryMinimum: "",
      lowStockThreshold: 5,
      notifyOnNewOrder: true,
      storefrontPaymentsEnabled: false,
    },
  })

  useEffect(() => {
    if (store) {
      form.reset({
        name: store.name,
        description: store.description ?? "",
        logoUrl: store.logoUrl,
        coverImageUrl: store.coverImageUrl,
        whatsappNumber: store.whatsappNumber ?? "",
        orderMode: store.orderMode,
        catalogLayout: store.catalogLayout,
        isPublished: store.isPublished,
        currency: store.currency ?? "USD",
        storefrontTier: store.storefrontTier ?? "basic",
        pickupEnabled: store.pickupEnabled ?? true,
        deliveryEnabled: store.deliveryEnabled ?? false,
        deliveryFee: store.deliveryFee ?? "0",
        freeDeliveryMinimum: store.freeDeliveryMinimum ?? "",
        lowStockThreshold: store.lowStockThreshold ?? 5,
        notifyOnNewOrder: store.notifyOnNewOrder ?? true,
        storefrontPaymentsEnabled: store.storefrontPaymentsEnabled ?? false,
      })
    }
  }, [store, form])

  if (!store) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Create a store first.</p>
      </div>
    )
  }

  const showSave = section !== "discounts" && section !== "domain"

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col sm:-m-6">
      <Suspense fallback={null}>
        <MobileSettingsTabs />
      </Suspense>
      <div className="flex min-h-0 flex-1">
        <Suspense fallback={null}>
          <SettingsMenu />
        </Suspense>
        <div className="min-w-0 flex-1 overflow-x-hidden px-4 py-5 sm:px-6 md:px-8 md:py-6">
          <div className="mb-6 max-w-3xl">
            <h1 className="text-2xl font-semibold tracking-tight">
              {activeMeta?.label ?? "Settings"}
            </h1>
            {activeMeta?.description ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {activeMeta.description}
              </p>
            ) : null}
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(async (values) => {
                await updateStore.mutateAsync({
                  params: { storeId: store.id },
                  body: values,
                })
              })}
              className="max-w-3xl space-y-6"
            >
              {section === "general" ? (
                <Card className="border-0 bg-white shadow-none">
                  <CardHeader>
                    <CardTitle>Store information</CardTitle>
                    <CardDescription>
                      Basic details about your storefront
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Store name</FormLabel>
                          <FormControl>
                            <FormInput {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="City, what you sell, pickup or delivery. Shows in Google and social shares."
                              rows={3}
                            />
                          </FormControl>
                          <FormDescription>
                            SEO tip: ~120–160 characters with your city and
                            category.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <SeoFieldHints
                      title={form.watch("name")}
                      description={form.watch("description")}
                    />
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Store currency</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {STORE_CURRENCIES.map((option) => (
                                <SelectItem
                                  key={option.code}
                                  value={option.code}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Used for product prices, cart totals, and orders.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="isPublished"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div>
                            <FormLabel>Published</FormLabel>
                            <FormDescription>
                              Make your catalog visible to customers
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="storefrontTier"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div>
                            <FormLabel>Premium storefront</FormLabel>
                            <FormDescription>
                              Paid plan — custom landing, product pages, search
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value === "premium"}
                              onCheckedChange={(checked) =>
                                field.onChange(checked ? "premium" : "basic")
                              }
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {section === "branding" ? (
                <Card className="border-0 bg-white shadow-none">
                  <CardHeader>
                    <CardTitle>Branding</CardTitle>
                    <CardDescription>
                      Logo and cover image for your catalog
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="logoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <StoreImageUpload
                              label="Store logo"
                              value={field.value}
                              onChange={field.onChange}
                              folder="uwa-catalog/stores/logos"
                              aspect="square"
                              variant="logo"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="coverImageUrl"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormControl>
                            <StoreImageUpload
                              label="Cover image"
                              value={field.value}
                              onChange={field.onChange}
                              folder="uwa-catalog/stores/covers"
                              aspect="cover"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {section === "ordering" ? (
                <Card className="border-0 bg-white shadow-none">
                  <CardHeader>
                    <CardTitle>Ordering</CardTitle>
                    <CardDescription>How customers place orders</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="orderMode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Order mode</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="whatsapp">
                                WhatsApp summary
                              </SelectItem>
                              <SelectItem value="managed">
                                Order management
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            WhatsApp sends order details to your number. Managed
                            lets you track orders in the dashboard.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="whatsappNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>WhatsApp number</FormLabel>
                          <FormControl>
                            <PhoneInput
                              defaultCountry="CM"
                              placeholder="Enter phone number"
                              value={field.value}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          <FormDescription>
                            Used for WhatsApp order summaries and storefront
                            contact
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {section === "domain" ? <DomainSettingsCard store={store} /> : null}

              {section === "delivery" ? (
                <Card className="border-0 bg-white shadow-none">
                  <CardHeader>
                    <CardTitle>Delivery & pickup</CardTitle>
                    <CardDescription>
                      Only enable delivery when you can fulfill mapped zones.
                      Manage pins under Delivery.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="pickupEnabled"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <FormLabel>Pickup enabled</FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="deliveryEnabled"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <div className="flex items-center justify-between">
                            <FormLabel>Delivery enabled</FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </div>
                          {field.value ? (
                            <p className="text-xs text-muted-foreground">
                              Pin each zone on the map and add partners before
                              promising delivery.{" "}
                              <Link
                                href="/dashboard/delivery"
                                className="text-primary underline-offset-4 hover:underline"
                              >
                                Open Delivery
                              </Link>
                            </p>
                          ) : null}
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="deliveryFee"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Flat delivery fee</FormLabel>
                          <FormControl>
                            <FormInput {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="freeDeliveryMinimum"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Free delivery above (optional)</FormLabel>
                          <FormControl>
                            <FormInput {...field} placeholder="e.g. 25000" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {section === "notifications" ? (
                <Card className="border-0 bg-white shadow-none">
                  <CardHeader>
                    <CardTitle>Notifications & inventory</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="notifyOnNewOrder"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div>
                            <FormLabel>Notify on new orders</FormLabel>
                            <FormDescription>
                              Prepare merchant alerts for new orders.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lowStockThreshold"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Low stock threshold</FormLabel>
                          <FormControl>
                            <FormInput
                              type="number"
                              min={0}
                              {...field}
                              onChange={(e) =>
                                field.onChange(Number(e.target.value) || 0)
                              }
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {section === "payments" ? (
                <>
                  <Card className="border-0 bg-white shadow-none">
                    <CardHeader>
                      <CardTitle>Online payments</CardTitle>
                      <CardDescription>
                        Customers pay through platform checkout. Earnings go to
                        your{" "}
                        <Link
                          href="/dashboard/wallet"
                          className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                          wallet
                        </Link>{" "}
                        after the platform fee.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <FormField
                        control={form.control}
                        name="storefrontPaymentsEnabled"
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between gap-4">
                            <div className="space-y-1">
                              <FormLabel>Accept online payments</FormLabel>
                              <FormDescription>
                                Managed checkout orders require payment before
                                confirmation.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                  <FapshiSetupCard store={store} />
                </>
              ) : null}

              {section === "catalog" ? (
                <Card className="border-0 bg-white shadow-none">
                  <CardHeader>
                    <CardTitle>Catalog layout</CardTitle>
                    <CardDescription>
                      Default product display for your catalog
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="catalogLayout"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Layout</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="grid-2">
                                2 column grid
                              </SelectItem>
                              <SelectItem value="grid-3">
                                3 column grid
                              </SelectItem>
                              <SelectItem value="grid-4">
                                4 column grid
                              </SelectItem>
                              <SelectItem value="list">List view</SelectItem>
                              <SelectItem value="masonry">Masonry</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {section === "discounts" ? (
                <DiscountCodesCard store={store} />
              ) : null}

              {showSave ? (
                <Button type="submit" disabled={updateStore.isPending}>
                  {updateStore.isPending ? "Saving…" : "Save changes"}
                </Button>
              ) : null}
            </form>
          </Form>
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading settings…
        </div>
      }
    >
      <SettingsPageInner />
    </Suspense>
  )
}
