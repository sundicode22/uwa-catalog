import type { LucideIcon } from "lucide-react"
import {
  BellIcon,
  CreditCardIcon,
  GlobeIcon,
  LayoutGridIcon,
  MessageCircleIcon,
  PaletteIcon,
  PercentIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react"

export type SettingsSectionId =
  | "general"
  | "branding"
  | "ordering"
  | "domain"
  | "delivery"
  | "notifications"
  | "payments"
  | "catalog"
  | "discounts"

export type SettingsSection = {
  id: SettingsSectionId
  label: string
  description: string
  icon: LucideIcon
}

export type SettingsSectionGroup = {
  label: string
  items: SettingsSection[]
}

export const SETTINGS_SECTION_GROUPS: SettingsSectionGroup[] = [
  {
    label: "Store",
    items: [
      {
        id: "general",
        label: "General",
        description: "Name, currency, publish status.",
        icon: StoreIcon,
      },
      {
        id: "branding",
        label: "Branding",
        description: "Logo and cover image.",
        icon: PaletteIcon,
      },
      {
        id: "catalog",
        label: "Catalog layout",
        description: "Default product grid layout.",
        icon: LayoutGridIcon,
      },
    ],
  },
  {
    label: "Sales",
    items: [
      {
        id: "ordering",
        label: "Ordering",
        description: "WhatsApp vs managed checkout.",
        icon: MessageCircleIcon,
      },
      {
        id: "delivery",
        label: "Delivery & pickup",
        description: "Fulfillment options and fees.",
        icon: TruckIcon,
      },
      {
        id: "discounts",
        label: "Discount codes",
        description: "Promos for your storefront.",
        icon: PercentIcon,
      },
    ],
  },
  {
    label: "Growth",
    items: [
      {
        id: "domain",
        label: "Custom domain",
        description: "Connect your own storefront domain.",
        icon: GlobeIcon,
      },
      {
        id: "payments",
        label: "Payments",
        description: "Online checkout and Fapshi BYO.",
        icon: CreditCardIcon,
      },
      {
        id: "notifications",
        label: "Notifications",
        description: "Order alerts and low-stock threshold.",
        icon: BellIcon,
      },
    ],
  },
]

export const SETTINGS_SECTIONS = SETTINGS_SECTION_GROUPS.flatMap((g) => g.items)

export function resolveSettingsSection(
  raw: string | null | undefined
): SettingsSectionId {
  if (raw && SETTINGS_SECTIONS.some((s) => s.id === raw)) {
    return raw as SettingsSectionId
  }
  return "general"
}
