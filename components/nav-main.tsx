"use client"

import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { ChevronRightIcon } from "lucide-react"
import { Link, usePathname } from "@/i18n/navigation"
import { pathMatches } from "@/lib/i18n/pathname"
import { NavIcon } from "@/components/nav-icon"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export type NavItem = {
  title: string
  url: string
  icon?: LucideIcon | React.ReactNode
  isActive?: boolean
  items?: {
    title: string
    url: string
  }[]
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

function renderIcon(icon: NavItem["icon"], active: boolean) {
  if (!icon) return null
  if (React.isValidElement(icon)) return icon
  return <NavIcon icon={icon as LucideIcon} active={active} />
}

export function NavMain({
  groups,
  items,
}: {
  groups?: NavGroup[]
  /** @deprecated Prefer `groups` for sectioned nav */
  items?: NavItem[]
}) {
  const pathname = usePathname()
  const isItemActive = (url: string) => pathMatches(pathname, url)

  const resolvedGroups: NavGroup[] =
    groups ??
    (items
      ? [
          {
            label: "Platform",
            items,
          },
        ]
      : [])

  return (
    <>
      {resolvedGroups.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarMenu>
            {group.items.map((item) => {
              const hasSubItems = item.items && item.items.length > 0
              const isActive = isItemActive(item.url)

              if (!hasSubItems) {
                return (
                  <SidebarMenuItem key={`${group.label}-${item.title}`}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        {renderIcon(item.icon, isActive)}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              }

              return (
                <Collapsible
                  key={`${group.label}-${item.title}`}
                  asChild
                  defaultOpen={isActive}
                  className="group/collapsible"
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip={item.title}>
                        {renderIcon(item.icon, isActive)}
                        <span>{item.title}</span>
                        <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items?.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              isActive={isItemActive(subItem.url)}
                            >
                              <Link href={subItem.url}>
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </>
  )
}
