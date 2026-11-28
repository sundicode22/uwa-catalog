"use client"

import { useEffect, useState } from "react"
import { ExternalLinkIcon } from "lucide-react"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  useDisconnectFapshi,
  useFapshiSetup,
  useSaveFapshiSetup,
  useToggleFapshi,
} from "@/hooks/use-fapshi"
import type { FapshiEnvironment, Store } from "@/types/domain"

export function FapshiSetupCard({ store }: { store: Store }) {
  const { data: setup, isLoading } = useFapshiSetup(store.id)
  const saveSetup = useSaveFapshiSetup(store.id)
  const toggle = useToggleFapshi(store.id)
  const disconnect = useDisconnectFapshi(store.id)

  const [apiUser, setApiUser] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [webhookSecret, setWebhookSecret] = useState("")
  const [environment, setEnvironment] =
    useState<FapshiEnvironment>("sandbox")

  useEffect(() => {
    if (!setup) return
    setApiUser(setup.apiUser ?? "")
    setEnvironment(setup.environment ?? "sandbox")
  }, [setup])

  async function handleSave() {
    await saveSetup.mutateAsync({
      params: { storeId: store.id },
      body: {
        apiUser,
        apiKey: apiKey.trim() || undefined,
        environment,
        webhookSecret: webhookSecret.trim() || null,
        isEnabled: setup?.isEnabled ?? false,
        verify: true,
      },
    })
    setApiKey("")
    setWebhookSecret("")
  }

  return (
    <Card className="border-0 bg-white shadow-none">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Fapshi (Cameroon)</CardTitle>
            <CardDescription>
              Connect your own Fapshi service so customers can pay with MTN MoMo
              or Orange Money to your account — not the platform gateway.
              Checkout charging comes in a later pass; this saves and verifies
              credentials now.
            </CardDescription>
          </div>
          {setup ? (
            <Badge variant={setup.isEnabled ? "default" : "outline"}>
              {setup.isEnabled ? "Enabled" : "Connected"}
            </Badge>
          ) : (
            <Badge variant="outline">Not connected</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <>
            <div className="rounded-xl bg-muted/40 p-3 text-sm text-muted-foreground">
              Create a service in the{" "}
              <a
                href="https://dashboard.fapshi.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                Fapshi dashboard
                <ExternalLinkIcon className="size-3.5" />
              </a>{" "}
              to get your <code className="text-foreground">apiuser</code> and{" "}
              <code className="text-foreground">apikey</code>. Use sandbox keys
              for testing (<code className="text-foreground">FAK_TEST_…</code>
              ), then switch to live when ready.
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fapshi-user">API user</Label>
                <Input
                  id="fapshi-user"
                  value={apiUser}
                  onChange={(e) => setApiUser(e.target.value)}
                  placeholder="Your Fapshi apiuser"
                  autoComplete="off"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fapshi-env">Environment</Label>
                <Select
                  value={environment}
                  onValueChange={(value: FapshiEnvironment) =>
                    setEnvironment(value)
                  }
                >
                  <SelectTrigger id="fapshi-env">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">Sandbox</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="fapshi-key">
                  API key
                  {setup?.hasApiKey ? (
                    <span className="ml-2 font-normal text-muted-foreground">
                      (saved {setup.apiKeyMasked} — leave blank to keep)
                    </span>
                  ) : null}
                </Label>
                <Input
                  id="fapshi-key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={
                    setup?.hasApiKey
                      ? "••••••••••••"
                      : "FAK_TEST_… or FAK_…"
                  }
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="fapshi-wh">
                  Webhook secret (optional)
                  {setup?.hasWebhookSecret ? (
                    <span className="ml-2 font-normal text-muted-foreground">
                      (saved {setup.webhookSecretMasked})
                    </span>
                  ) : null}
                </Label>
                <Input
                  id="fapshi-wh"
                  type="password"
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                  placeholder="x-wh-secret from Fapshi dashboard"
                  autoComplete="new-password"
                />
              </div>
            </div>

            {setup ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium">Enable for this store</p>
                  <p className="text-xs text-muted-foreground">
                    Turn on when you are ready to accept Fapshi payments (checkout
                    wiring comes next).
                  </p>
                </div>
                <Switch
                  checked={setup.isEnabled}
                  disabled={toggle.isPending}
                  onCheckedChange={(checked) =>
                    toggle.mutate({
                      params: { storeId: store.id },
                      body: { isEnabled: checked },
                    })
                  }
                />
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={handleSave}
                disabled={
                  saveSetup.isPending ||
                  !apiUser.trim() ||
                  (!apiKey.trim() && !setup?.hasApiKey)
                }
              >
                {saveSetup.isPending ? "Saving…" : "Save & verify"}
              </Button>
              {setup ? (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={disconnect.isPending}
                  onClick={() =>
                    disconnect.mutate({ params: { storeId: store.id } })
                  }
                >
                  Disconnect
                </Button>
              ) : null}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
