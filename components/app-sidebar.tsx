"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useTranslations } from "next-intl"
import {
  LayoutDashboardIcon,
  PackageIcon,
  FolderTreeIcon,
  ShoppingCartIcon,
  UsersIcon,
  ReceiptIcon,
  SettingsIcon,
  StoreIcon,
  CreditCardIcon,
  QrCodeIcon,
  ShieldIcon,
  WalletIcon,
  MapPinIcon,
  StarIcon,
  TruckIcon,
} from "lucide-react"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { StoreSwitcher } from "@/components/dashboard/store-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession()
  const t = useTranslations("nav")
  const isPlatformAdmin = session?.user?.isPlatformAdmin === true

  const groups = [
    {
      label: t("groupCatalog"),
      items: [
        {
          title: t("overview"),
          url: "/dashboard",
          icon: <LayoutDashboardIcon />,
        },
        {
          title: t("stores"),
          url: "/dashboard/stores",
          icon: <StoreIcon />,
        },
        {
          title: t("products"),
          url: "/dashboard/products",
          icon: <PackageIcon />,
        },
        {
          title: t("categories"),
          url: "/dashboard/categories",
          icon: <FolderTreeIcon />,
        },
      ],
    },
    {
      label: t("groupSales"),
      items: [
        {
          title: t("orders"),
          url: "/dashboard/orders",
          icon: <ShoppingCartIcon />,
        },
        {
          title: t("customers"),
          url: "/dashboard/customers",
          icon: <UsersIcon />,
        },
        {
          title: t("transactions"),
          url: "/dashboard/transactions",
          icon: <ReceiptIcon />,
        },
      ],
    },
    {
      label: t("groupDelivery"),
      items: [
        {
          title: t("deliveryZones"),
          url: "/dashboard/delivery?tab=zones",
          icon: <MapPinIcon />,
        },
        {
          title: t("deliveryAgents"),
          url: "/dashboard/delivery?tab=agents",
          icon: <TruckIcon />,
        },
        {
          title: t("reviews"),
          url: "/dashboard/reviews",
          icon: <StarIcon />,
        },
      ],
    },
    {
      label: t("groupMoney"),
      items: [
        {
          title: t("wallet"),
          url: "/dashboard/wallet",
          icon: <WalletIcon />,
        },
        {
          title: t("billing"),
          url: "/dashboard/billing",
          icon: <CreditCardIcon />,
        },
      ],
    },
    {
      label: t("groupStore"),
      items: [
        {
          title: t("share"),
          url: "/dashboard/share",
          icon: <QrCodeIcon />,
        },
        {
          title: t("settings"),
          url: "/dashboard/settings",
          icon: <SettingsIcon />,
        },
        ...(isPlatformAdmin
          ? [
              {
                title: "System admin",
                url: "/admin",
                icon: <ShieldIcon />,
              },
            ]
          : []),
      ],
    },
  ]

  return (
    <Sidebar variant="inset" collapsible="icon" className="border-r-0" {...props}>
      <SidebarHeader>
        <StoreSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={groups} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: session?.user?.name ?? t("user"),
            email: session?.user?.email ?? "",
            avatar: session?.user?.image ?? "",
          }}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
