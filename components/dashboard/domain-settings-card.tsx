"use client"

import { useState } from "react"
import { Link } from "@/i18n/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  useClearStoreDomain,
  useSetStoreDomain,
  useVerifyStoreDomain,
} from "@/hooks/use-domain"
import type { Store } from "@/types/domain"

export function DomainSettingsCard({ store }: { store: Store }) {
  const [domain, setDomain] = useState(store.customDomain ?? "")
  const [dns, setDns] = useState<{
    cnameHost: string
    cnameTarget: string
    txtHost: string
    txtValue: string
  } | null>(
    store.customDomain && store.domainVerificationToken
      ? {
          cnameHost: store.customDomain,
          cnameTarget:
            process.env.NEXT_PUBLIC_DOMAIN_CNAME_TARGET ||
            "cname.vercel-dns.com",
          txtHost: `_uwa-catalog-verify.${store.customDomain}`,
          txtValue: store.domainVerificationToken,
        }
      : null
  )

  const setStoreDomain = useSetStoreDomain(store.id)
  const verifyDomain = useVerifyStoreDomain(store.id)
  const clearDomain = useClearStoreDomain(store.id)

  return (
    <Card className="border-0 bg-white shadow-none">
      <CardHeader>
        <CardTitle>Custom domain</CardTitle>
        <CardDescription>
          Premium stores can use shop.yourbrand.com. Dashboard always stays on
          the platform domain.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{store.domainStatus}</Badge>
          {store.domainVerifiedAt ? (
            <span className="text-xs text-muted-foreground">
              Verified {new Date(store.domainVerifiedAt).toLocaleString()}
            </span>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="custom-domain">Hostname</Label>
          <Input
            id="custom-domain"
            placeholder="shop.yourbrand.com"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!domain.trim() || setStoreDomain.isPending}
            onClick={async () => {
              const result = await setStoreDomain.mutateAsync({
                params: { storeId: store.id },
                body: { domain },
              })
              setDns(result.dns)
              setDomain(result.store.customDomain ?? domain)
            }}
          >
            Save domain
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!store.customDomain || verifyDomain.isPending}
            onClick={async () => {
              const result = await verifyDomain.mutateAsync({
                params: { storeId: store.id },
              })
              setDns(result.dns)
            }}
          >
            Verify DNS
          </Button>
          {store.customDomain ? (
            <Button
              type="button"
              variant="ghost"
              disabled={clearDomain.isPending}
              onClick={async () => {
                await clearDomain.mutateAsync({
                  params: { storeId: store.id },
                })
                setDns(null)
                setDomain("")
              }}
            >
              Remove
            </Button>
          ) : null}
          <Button type="button" variant="link" asChild>
            <Link href="/dashboard/billing">Upgrade to Premium</Link>
          </Button>
        </div>

        {dns ? (
          <div className="space-y-2 rounded-xl bg-muted/40 p-4 text-sm">
            <p className="font-medium">DNS records</p>
            <p>
              <span className="text-muted-foreground">CNAME</span>{" "}
              <code className="rounded bg-background px-1.5 py-0.5">
                {dns.cnameHost}
              </code>{" "}
              →{" "}
              <code className="rounded bg-background px-1.5 py-0.5">
                {dns.cnameTarget}
              </code>
            </p>
            <p>
              <span className="text-muted-foreground">TXT</span>{" "}
              <code className="rounded bg-background px-1.5 py-0.5">
                {dns.txtHost}
              </code>{" "}
              ={" "}
              <code className="rounded bg-background px-1.5 py-0.5">
                {dns.txtValue}
              </code>
            </p>
            <p className="text-xs text-muted-foreground">
              Prefer a subdomain (shop.). Apex domains may need ALIAS/A records
              at your DNS provider. SSL usually provisions within a few minutes
              after the domain is attached.
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
