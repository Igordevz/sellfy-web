"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { api } from "@/lib/api"
import { toast } from "sonner"
import Link from "next/link"
import { Loader2, Check, Copy, BookOpen } from "lucide-react"
import {
  MetaIcon,
  DiscordIcon,
  WebhookIcon,
  ApiKeyIcon,
  MethodBadge,
} from "./integration-icons"
import {
  IntegrationMindMap,
  IntegrationDetailPanel,
  type IntegrationNodeId,
} from "./integration-mind-map"

const WEBHOOK_EVENTS = [
  { id: "product.created", label: "Produto criado" },
  { id: "product.updated", label: "Produto atualizado" },
  { id: "product.deleted", label: "Produto excluído" },
  { id: "charge.created", label: "Pagamento criado" },
  { id: "charge.paid", label: "Pagamento confirmado" },
  { id: "charge.pending", label: "Pagamento pendente" },
  { id: "charge.late", label: "Pagamento vencido" },
  { id: "charge.deleted", label: "Pagamento excluído" },
  { id: "payout.created", label: "Saque solicitado" },
  { id: "payout.completed", label: "Saque concluído" },
] as const

const API_ENDPOINTS = [
  { method: "GET" as const, path: "/products", description: "Listar produtos" },
  { method: "POST" as const, path: "/products", description: "Criar produto" },
  { method: "GET" as const, path: "/charges", description: "Listar cobranças" },
  { method: "GET" as const, path: "/charges/:id/status", description: "Status da cobrança" },
  { method: "GET" as const, path: "/checkouts/me", description: "Sua loja e produtos" },
  { method: "PATCH" as const, path: "/checkouts/:id", description: "Atualizar loja" },
]

const NODE_POSITIONS: Record<IntegrationNodeId, { x: number; y: number }> = {
  meta: { x: -300, y: -210 },
  discord: { x: 310, y: -190 },
  webhook: { x: -290, y: 230 },
  api: { x: 300, y: 210 },
}

interface IntegrationConfig {
  metaPixelEnabled: boolean
  metaPixelId: string | null
  discordEnabled: boolean
  discordWebhookUrl: string | null
  discordWebhookConfigured: boolean
  webhookEnabled: boolean
  webhookUrl: string | null
  webhookSecret: string | null
  webhookSecretConfigured: boolean
  webhookEvents: string[]
  apiKeyPrefix: string | null
  apiKeyConfigured: boolean
}

function PanelActions({
  onSave,
  saving,
  saved,
  onTest,
  testing,
}: {
  onSave: () => void
  saving: boolean
  saved: boolean
  onTest?: () => void
  testing?: boolean
}) {
  return (
    <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-border/40">
      {onTest && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={onTest}
          disabled={testing || saving}
        >
          {testing ? <Loader2 className="size-3.5 animate-spin" /> : "Testar"}
        </Button>
      )}
      <Button type="button" size="sm" onClick={onSave} disabled={saving}>
        {saving ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : saved ? (
          <>
            <Check className="size-3.5 mr-1" />
            Salvo
          </>
        ) : (
          "Salvar"
        )}
      </Button>
    </div>
  )
}

export function IntegracoesSection() {
  const [loading, setLoading] = useState(true)
  const [config, setConfig] = useState<IntegrationConfig | null>(null)
  const [selectedId, setSelectedId] = useState<IntegrationNodeId | null>(null)

  const [metaPixelEnabled, setMetaPixelEnabled] = useState(false)
  const [metaPixelId, setMetaPixelId] = useState("")
  const [metaSaving, setMetaSaving] = useState(false)
  const [metaSaved, setMetaSaved] = useState(false)

  const [discordEnabled, setDiscordEnabled] = useState(false)
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState("")
  const [discordSaving, setDiscordSaving] = useState(false)
  const [discordSaved, setDiscordSaved] = useState(false)
  const [discordTesting, setDiscordTesting] = useState(false)

  const [webhookEnabled, setWebhookEnabled] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState("")
  const [webhookEvents, setWebhookEvents] = useState<string[]>(["charge.paid"])
  const [webhookSaving, setWebhookSaving] = useState(false)
  const [webhookSaved, setWebhookSaved] = useState(false)
  const [webhookTesting, setWebhookTesting] = useState(false)
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null)
  const [revealedApiKey, setRevealedApiKey] = useState<string | null>(null)
  const [regeneratingSecret, setRegeneratingSecret] = useState(false)
  const [regeneratingApiKey, setRegeneratingApiKey] = useState(false)

  useEffect(() => {
    api
      .get<IntegrationConfig>("/integrations")
      .then((data) => {
        setConfig(data)
        setMetaPixelEnabled(data.metaPixelEnabled)
        setMetaPixelId(data.metaPixelId || "")
        setDiscordEnabled(data.discordEnabled)
        setDiscordWebhookUrl(
          data.discordWebhookConfigured && data.discordWebhookUrl
            ? data.discordWebhookUrl
            : "",
        )
        setWebhookEnabled(data.webhookEnabled)
        setWebhookUrl(data.webhookUrl || "")
        setWebhookEvents(
          data.webhookEvents?.length ? data.webhookEvents : ["charge.paid"],
        )
      })
      .catch(() => toast.error("Erro ao carregar integrações"))
      .finally(() => setLoading(false))
  }, [])

  const saveMeta = async () => {
    setMetaSaving(true)
    setMetaSaved(false)
    try {
      await api.patch("/integrations", {
        metaPixelEnabled,
        metaPixelId: metaPixelId || null,
      })
      setMetaSaved(true)
      toast.success("Meta Pixel salvo")
      setTimeout(() => setMetaSaved(false), 2000)
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao salvar")
    }
    setMetaSaving(false)
  }

  const saveDiscord = async () => {
    setDiscordSaving(true)
    setDiscordSaved(false)
    try {
      const payload: Record<string, unknown> = { discordEnabled }
      if (discordWebhookUrl && !discordWebhookUrl.includes("••••")) {
        payload.discordWebhookUrl = discordWebhookUrl
      } else if (!discordWebhookUrl) {
        payload.discordWebhookUrl = null
      }
      await api.patch("/integrations", payload)
      setDiscordSaved(true)
      toast.success("Discord salvo")
      setTimeout(() => setDiscordSaved(false), 2000)
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao salvar")
    }
    setDiscordSaving(false)
  }

  const saveWebhook = async () => {
    setWebhookSaving(true)
    setWebhookSaved(false)
    try {
      const res = await api.patch<{ webhookSecret?: string }>("/integrations", {
        webhookEnabled,
        webhookUrl: webhookUrl || null,
        webhookEvents,
      })
      if (res.webhookSecret) {
        setRevealedSecret(res.webhookSecret)
      }
      setWebhookSaved(true)
      toast.success("Webhook salvo")
      setTimeout(() => setWebhookSaved(false), 2000)
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao salvar")
    }
    setWebhookSaving(false)
  }

  const testDiscord = async () => {
    setDiscordTesting(true)
    try {
      await api.post("/integrations/test/discord")
      toast.success("Mensagem de teste enviada ao Discord")
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Falha no teste")
    }
    setDiscordTesting(false)
  }

  const testWebhook = async () => {
    setWebhookTesting(true)
    try {
      await api.post("/integrations/test/webhook")
      toast.success("Payload de teste enviado")
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Falha no teste")
    }
    setWebhookTesting(false)
  }

  const regenerateSecret = async () => {
    setRegeneratingSecret(true)
    try {
      const res = await api.post<{ webhookSecret: string }>(
        "/integrations/webhook-secret/regenerate",
      )
      setRevealedSecret(res.webhookSecret)
      toast.success("Novo secret gerado")
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro")
    }
    setRegeneratingSecret(false)
  }

  const regenerateApiKey = async () => {
    setRegeneratingApiKey(true)
    try {
      const res = await api.post<{ apiKey: string }>(
        "/integrations/api-key/regenerate",
      )
      setRevealedApiKey(res.apiKey)
      toast.success("Nova API Key gerada")
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro")
    }
    setRegeneratingApiKey(false)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Copiado")
  }

  const toggleEvent = (eventId: string, checked: boolean) => {
    setWebhookEvents((prev) =>
      checked ? [...prev, eventId] : prev.filter((e) => e !== eventId),
    )
  }

  const mindMapNodes = [
    {
      id: "meta" as const,
      title: "Meta Pixel",
      description: "Rastreie conversões no Facebook e Instagram.",
      icon: <MetaIcon className="size-5" />,
      variant: "meta" as const,
      active: metaPixelEnabled,
      ...NODE_POSITIONS.meta,
    },
    {
      id: "discord" as const,
      title: "Discord",
      description: "Notificações de vendas no seu servidor.",
      icon: <DiscordIcon className="size-5" />,
      variant: "discord" as const,
      active: discordEnabled,
      wide: true,
      ...NODE_POSITIONS.discord,
    },
    {
      id: "webhook" as const,
      title: "Webhook",
      description: "Envie eventos para qualquer URL.",
      icon: <WebhookIcon className="size-5" />,
      variant: "webhook" as const,
      active: webhookEnabled,
      ...NODE_POSITIONS.webhook,
    },
    {
      id: "api" as const,
      title: "API Key",
      description: "Acesso REST a produtos e cobranças.",
      icon: <ApiKeyIcon className="size-5" />,
      variant: "api" as const,
      active: !!config?.apiKeyConfigured,
      wide: true,
      ...NODE_POSITIONS.api,
    },
  ]

  const panelTitles: Record<IntegrationNodeId, string> = {
    meta: "Meta Pixel",
    discord: "Discord",
    webhook: "Webhook",
    api: "API Key",
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="-m-4 h-[calc(100vh-10rem)] min-h-[520px] flex flex-col">
      <IntegrationMindMap
        nodes={mindMapNodes}
        selectedId={selectedId}
        onSelect={setSelectedId}
      >
        {selectedId && (
          <IntegrationDetailPanel
            title={panelTitles[selectedId]}
            onClose={() => setSelectedId(null)}
          >
            {selectedId === "meta" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Ativar integração</Label>
                  <Switch
                    checked={metaPixelEnabled}
                    onCheckedChange={setMetaPixelEnabled}
                  />
                </div>
                {metaPixelEnabled && (
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">
                      ID do Pixel
                    </Label>
                    <Input
                      value={metaPixelId}
                      onChange={(e) =>
                        setMetaPixelId(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="123456789012345"
                      className="h-9 text-sm font-mono bg-secondary/60 border-border/60"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Meta Events Manager → Fontes de dados → Pixel
                    </p>
                  </div>
                )}
                <PanelActions
                  onSave={saveMeta}
                  saving={metaSaving}
                  saved={metaSaved}
                />
              </div>
            )}

            {selectedId === "discord" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Ativar integração</Label>
                  <Switch
                    checked={discordEnabled}
                    onCheckedChange={setDiscordEnabled}
                  />
                </div>
                {discordEnabled && (
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">
                      URL do Webhook
                    </Label>
                    <Input
                      type="password"
                      value={discordWebhookUrl}
                      onChange={(e) => setDiscordWebhookUrl(e.target.value)}
                      placeholder="https://discord.com/api/webhooks/..."
                      className="h-9 text-sm font-mono bg-secondary/60 border-border/60"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Canal → Integrações → Webhooks → Novo Webhook
                    </p>
                  </div>
                )}
                <PanelActions
                  onSave={saveDiscord}
                  saving={discordSaving}
                  saved={discordSaved}
                  onTest={discordEnabled ? testDiscord : undefined}
                  testing={discordTesting}
                />
              </div>
            )}

            {selectedId === "webhook" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Ativar integração</Label>
                  <Switch
                    checked={webhookEnabled}
                    onCheckedChange={setWebhookEnabled}
                  />
                </div>
                {webhookEnabled && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground">
                        URL HTTPS
                      </Label>
                      <Input
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        placeholder="https://seu-servidor.com/webhook"
                        className="h-9 text-sm font-mono bg-secondary/60 border-border/60"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground">
                        Eventos
                      </Label>
                      <div className="grid grid-cols-1 gap-1">
                        {WEBHOOK_EVENTS.map((ev) => (
                          <label
                            key={ev.id}
                            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm cursor-pointer hover:bg-secondary/60"
                          >
                            <Checkbox
                              checked={webhookEvents.includes(ev.id)}
                              onCheckedChange={(c) => toggleEvent(ev.id, !!c)}
                            />
                            <span className="text-[13px]">{ev.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary/50 border border-border/40 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                          Secret HMAC
                        </p>
                        <p className="text-xs font-mono truncate mt-0.5">
                          {revealedSecret ||
                            config?.webhookSecret ||
                            (config?.webhookSecretConfigured
                              ? "whsec_••••"
                              : "Não configurado")}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0 h-7 text-xs"
                        onClick={regenerateSecret}
                        disabled={regeneratingSecret}
                      >
                        {regeneratingSecret ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          "Regenerar"
                        )}
                      </Button>
                    </div>

                    <Accordion type="single" collapsible>
                      <AccordionItem value="docs" className="border-none">
                        <AccordionTrigger className="text-xs text-muted-foreground py-2 hover:no-underline">
                          Verificar assinatura (Node.js)
                        </AccordionTrigger>
                        <AccordionContent>
                          <pre className="text-[10px] bg-secondary/60 rounded-lg p-3 overflow-x-auto font-mono leading-relaxed border border-border/40">
{`const crypto = require('crypto');
const sig = req.headers['x-sellfy-signature'];
const ts = req.headers['x-sellfy-timestamp'];
const body = JSON.stringify(req.body);
const expected = 'sha256=' + crypto
  .createHmac('sha256', SECRET)
  .update(ts + '.' + body)
  .digest('hex');`}
                          </pre>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </>
                )}
                <PanelActions
                  onSave={saveWebhook}
                  saving={webhookSaving}
                  saved={webhookSaved}
                  onTest={webhookEnabled ? testWebhook : undefined}
                  testing={webhookTesting}
                />
              </div>
            )}

            {selectedId === "api" && (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Acesse produtos, cobranças e checkouts via REST. Limite: 60 req/min. Regeneração: 3x/hora.
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/docs">
                    <BookOpen className="size-3.5 mr-1.5" />
                    Ver documentação completa
                  </Link>
                </Button>

                {revealedApiKey ? (
                  <div className="flex items-center gap-2 rounded-xl bg-secondary/50 border border-border/40 px-3 py-2.5">
                    <code className="text-xs font-mono flex-1 break-all">
                      {revealedApiKey}
                    </code>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0"
                      onClick={() => copyToClipboard(revealedApiKey)}
                    >
                      <Copy className="size-3.5" />
                    </Button>
                  </div>
                ) : config?.apiKeyConfigured ? (
                  <p className="text-sm text-muted-foreground font-mono">
                    {config.apiKeyPrefix}••••
                  </p>
                ) : null}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={regenerateApiKey}
                  disabled={regeneratingApiKey}
                >
                  {regeneratingApiKey ? (
                    <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  ) : null}
                  {config?.apiKeyConfigured ? "Regenerar chave" : "Gerar chave"}
                </Button>

                <div className="rounded-xl bg-secondary/40 border border-border/40 overflow-hidden">
                  <div className="px-3 py-2 border-b border-border/40">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Header
                    </p>
                    <code className="text-xs font-mono">X-Sellfy-Api-Key</code>
                  </div>
                  <div className="divide-y divide-border/40">
                    {API_ENDPOINTS.map((endpoint) => (
                      <div
                        key={`${endpoint.method}-${endpoint.path}`}
                        className="flex items-center gap-2 px-3 py-2"
                      >
                        <MethodBadge method={endpoint.method} />
                        <code className="text-[11px] font-mono">
                          {endpoint.path}
                        </code>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </IntegrationDetailPanel>
        )}
      </IntegrationMindMap>
    </div>
  )
}
