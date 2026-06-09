"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { formatCurrency } from "@/lib/format-currency"
import { toast } from "sonner"
import {
  Wallet, ArrowUpRight, Loader2, RefreshCw, Clock, CheckCircle2,
  XCircle, AlertCircle, Banknote, ArrowDownToLine, ExternalLink,
  ChevronLeft, ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

type PayoutStatus = "PENDING" | "COMPLETE" | "FAILED" | "REFUNDED"

interface BankUser {
  fullname: string
  keyPix: string
}

interface Payout {
  id: string
  amount: number
  fee: number
  netAmount: number
  pixKey: string
  description: string | null
  status: PayoutStatus
  asaasPayoutId: string | null
  receiptUrl: string | null
  errorMessage: string | null
  createdAt: string
  updatedAt: string
}

interface PayoutsResponse {
  balance: number
  bankUser: BankUser | null
  payouts: Payout[]
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const statusConfig: Record<PayoutStatus, { label: string; icon: typeof Clock; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  PENDING: { label: "Processando", icon: Clock, variant: "secondary" },
  COMPLETE: { label: "Concluído", icon: CheckCircle2, variant: "default" },
  FAILED: { label: "Falhou", icon: XCircle, variant: "destructive" },
  REFUNDED: { label: "Reembolsado", icon: AlertCircle, variant: "outline" },
}

export function SaquesSection() {
  const [data, setData] = useState<PayoutsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [refreshingId, setRefreshingId] = useState<string | null>(null)
  const [payoutPage, setPayoutPage] = useState(0)

  async function load() {
    setLoading(true)
    try {
      const res = await api.get<PayoutsResponse>("/payouts")
      setData(res)
    } catch (err: any) {
      toast.error(err?.message || "Erro ao carregar dados de saque")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number(amount.replace(",", "."))
    if (!value || value < 3.5) {
      toast.error("Valor mínimo para saque é R$ 3,50")
      return
    }
    if (data && value > data.balance) {
      toast.error("Saldo insuficiente")
      return
    }

    setSubmitting(true)
    try {
      await api.post("/payouts", {
        amount: value,
        description: description || undefined,
      })
      toast.success("Saque solicitado! Estamos processando.")
      setAmount("")
      setDescription("")
      await load()
    } catch (err: any) {
      toast.error(err?.message || "Erro ao solicitar saque")
    } finally {
      setSubmitting(false)
    }
  }

  async function refreshStatus(payoutId: string) {
    setRefreshingId(payoutId)
    try {
      await api.post(`/payouts/${payoutId}/refresh`)
      await load()
      toast.success("Status atualizado")
    } catch (err: any) {
      toast.error(err?.message || "Erro ao atualizar status")
    } finally {
      setRefreshingId(null)
    }
  }

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const balance = data?.balance ?? 0
  const bankUser = data?.bankUser
  const payouts = data?.payouts ?? []
  const perPage = 10
  const pageCount = Math.max(1, Math.ceil(payouts.length / perPage))
  const pagePayouts = payouts.slice(payoutPage * perPage, (payoutPage + 1) * perPage)
  const fee = 0.8
  const netPreview = Math.max(0, Number(amount.replace(",", ".") || 0) - fee)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-xl border bg-card p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="w-4 h-4" />
              <span>Saldo disponível para saque</span>
            </div>
            <div className="mt-2 text-4xl font-bold tracking-tight">{formatCurrency(balance)}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Valor líquido das vendas confirmadas, descontadas as taxas do gateway.
            </p>
            <div className="mt-4 flex justify-end">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={!bankUser || balance <= 0}>
                    <ArrowUpRight className="w-4 h-4" />
                    Sacar
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Saldo disponível para saque</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="text-center py-4">
                      <p className="text-4xl font-bold">{formatCurrency(balance)}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Valor líquido das vendas confirmadas, descontadas as taxas do gateway.
                      </p>
                    </div>
                    {!bankUser ? (
                      <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                        <div>
                          Cadastre seus dados bancários em <a href="/dashboard?section=settings" className="text-primary hover:underline font-medium">Configurações</a> antes de sacar.
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="amount">Valor do saque</Label>
                          <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            min="3.5"
                            max={balance || undefined}
                            placeholder="0,00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            disabled={submitting || balance <= 0}
                            required
                          />
                          <p className="text-xs text-muted-foreground">Mínimo {formatCurrency(3.5)}</p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="description">Descrição (opcional)</Label>
                          <Input
                            id="description"
                            type="text"
                            maxLength={140}
                            placeholder="Ex: Saque semanal"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={submitting}
                          />
                          <p className="text-xs text-muted-foreground">Máx. 140 caracteres</p>
                        </div>

                        {Number(amount.replace(",", ".")) > 0 && (
                          <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Valor solicitado</span>
                              <span>{formatCurrency(Number(amount.replace(",", ".")))}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Taxa do gateway</span>
                              <span>- {formatCurrency(fee)}</span>
                            </div>
                            <div className="flex justify-between font-semibold pt-1 border-t">
                              <span>Você receberá</span>
                              <span className="text-primary">{formatCurrency(netPreview)}</span>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 justify-end">
                          {balance > 0 && (
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setAmount(balance.toFixed(2))}
                              disabled={submitting}
                            >
                              Sacar tudo
                            </Button>
                          )}
                          <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={submitting || balance <= 0}>
                            {submitting ? (
                              <><Loader2 className="w-4 h-4 animate-spin" /> Processando</>
                            ) : (
                              <><ArrowUpRight className="w-4 h-4" /> Solicitar saque</>
                            )}
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Banknote className="w-4 h-4" />
            <span>Conta de destino</span>
          </div>
          {bankUser ? (
            <div className="mt-2 space-y-1 flex flex-col items-start">
              <p className="text-lg font-medium">{bankUser.fullname}</p>
              <p className="text-lg text-muted-foreground break-all">{bankUser.keyPix}</p>
              <a
                href="/dashboard?section=settings"
                className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-2"
              >
                Alterar
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ) : (
            <div className="mt-2 space-y-2">
              <p className="text-lg text-muted-foreground">
                Você ainda não cadastrou sua chave PIX.
              </p>
              <a href="/dashboard?section=settings">
                <Button variant="outline" size="sm" className="w-full">
                  Cadastrar agora
                </Button>
              </a>
            </div>
          )}
        </div>
      </div>


      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-6 pb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Histórico de saques</h2>
            <p className="text-sm text-muted-foreground">
              {payouts.length === 0
                ? "Você ainda não realizou nenhum saque"
                : `${payouts.length} saque${payouts.length === 1 ? "" : "s"} encontrado${payouts.length === 1 ? "" : "s"}`}
              {payouts.length > perPage && (
                <span className="text-xs ml-2">
                  · Página {payoutPage + 1} de {pageCount}
                </span>
              )}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        </div>

        {payouts.length === 0 ? (
          <div className="px-6 pb-6 text-center text-sm text-muted-foreground py-10">
            <Wallet className="w-10 h-10 mx-auto mb-3 opacity-30" />
            Nenhum saque por aqui ainda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left px-6 py-3">Data</th>
                  <th className="text-left px-6 py-3">Valor</th>
                  <th className="text-left px-6 py-3">Taxa</th>
                  <th className="text-left px-6 py-3">Líquido</th>
                  <th className="text-left px-6 py-3">Chave PIX</th>
                  <th className="text-left px-6 py-3">Status</th>
                  <th className="text-right px-6 py-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {pagePayouts.map((p) => {
                  const cfg = statusConfig[p.status]
                  const StatusIcon = cfg.icon
                  return (
                    <tr key={p.id} className="border-t">
                      <td className="px-6 py-3 whitespace-nowrap">{fmtDate(p.createdAt)}</td>
                      <td className="px-6 py-3 whitespace-nowrap font-medium">{formatCurrency(p.amount)}</td>
                      <td className="px-6 py-3 whitespace-nowrap text-muted-foreground">- {formatCurrency(p.fee)}</td>
                      <td className="px-6 py-3 whitespace-nowrap font-semibold text-primary">{formatCurrency(p.netAmount)}</td>
                      <td className="px-6 py-3 text-muted-foreground max-w-[180px] truncate" title={p.pixKey}>
                        {p.pixKey}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap">
                        <Badge variant={cfg.variant} className="gap-1">
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </Badge>
                        {p.errorMessage && (
                          <p className="text-xs text-destructive mt-1 max-w-[200px] truncate" title={p.errorMessage}>
                            {p.errorMessage}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-3 text-right whitespace-nowrap">
                        {p.status === "COMPLETE" && p.receiptUrl && (
                          <a href={p.receiptUrl} target="_blank" rel="noreferrer">
                            <Button variant="ghost" size="sm">
                              <ExternalLink className="w-3.5 h-3.5" />
                              Comprovante
                            </Button>
                          </a>
                        )}
                        {p.status === "PENDING" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => refreshStatus(p.id)}
                            disabled={refreshingId === p.id}
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${refreshingId === p.id ? "animate-spin" : ""}`} />
                            Verificar
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {pageCount > 1 && (
              <div className="flex items-center justify-center gap-2 p-4 border-t">
                <Button variant="outline" size="sm" onClick={() => setPayoutPage(p => Math.max(0, p - 1))} disabled={payoutPage === 0}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-muted-foreground px-2">
                  {payoutPage + 1} / {pageCount}
                </span>
                <Button variant="outline" size="sm" onClick={() => setPayoutPage(p => Math.min(pageCount - 1, p + 1))} disabled={payoutPage >= pageCount - 1}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
