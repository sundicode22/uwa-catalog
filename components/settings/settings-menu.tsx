"use client"

import { Link, usePathname } from "@/i18n/navigation"
import { useSearchParams } from "next/navigation"
import { NavIcon } from "@/components/nav-icon"
import {
  SETTINGS_SECTION_GROUPS,
  SETTINGS_SECTIONS,
  resolveSettingsSection,
  type SettingsSectionId,
} from "@/lib/settings-nav"
import { cn } from "@/lib/utils"

function sectionHref(id: SettingsSectionId) {
  return `/dashboard/settings?section=${id}`
}

export function SettingsMenu() {
  const search = useSearchParams()
  const active = resolveSettingsSection(search.get("section"))

  return (
    <aside className="sticky top-0 hidden h-[calc(100svh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-border bg-muted/25 md:block">
      <div className="px-4 pt-5 pb-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Settings
        </p>
      </div>
      <nav className="space-y-5 px-2 pb-6">
        {SETTINGS_SECTION_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2 pb-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active === item.id
                return (
                  <li key={item.id}>
                    <Link
                      href={sectionHref(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm transition-colors",
                        isActive
                          ? "bg-primary/10 font-medium text-foreground"
                          : "text-muted-foreground hover:bg-card hover:text-foreground"
                      )}
                    >
                      <NavIcon icon={item.icon} active={isActive} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}

export function MobileSettingsTabs() {
  const search = useSearchParams()
  const pathname = usePathname()
  const active = resolveSettingsSection(search.get("section"))

  return (
    <div className="border-b border-border bg-card px-4 py-3 md:hidden">
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {SETTINGS_SECTIONS.map((item) => {
          const isActive = active === item.id
          const Icon = item.icon
          return (
            <Link
              key={item.id}
              href={`${pathname}?section=${item.id}`}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                isActive
                  ? "border-primary/30 bg-primary/10 font-medium text-foreground"
                  : "border-border bg-card text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" strokeWidth={1.75} />
              {item.label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
