"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { api } from "@/lib/api"
import { formatCurrency } from "@/lib/format-currency"
import { toast } from "sonner"
import {
  Wallet, ArrowUpRight, RefreshCw, Clock, CheckCircle2,
  XCircle, AlertCircle, Banknote, ExternalLink,
  ChevronLeft, ChevronRight, ArrowDownLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"
import { SaquesWithdrawPage } from "./saques-withdraw-page"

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

const statusConfig: Record<
  PayoutStatus,
  {
    label: string
    icon: typeof Clock
    iconClass: string
    dotClass: string
  }
> = {
  PENDING: {
    label: "Processando",
    icon: Clock,
    iconClass: "bg-muted text-muted-foreground",
    dotClass: "bg-muted-foreground/50",
  },
  COMPLETE: {
    label: "Concluído",
    icon: CheckCircle2,
    iconClass: "bg-primary/15 text-primary-foreground",
    dotClass: "bg-primary",
  },
  FAILED: {
    label: "Falhou",
    icon: XCircle,
    iconClass: "bg-destructive/10 text-destructive",
    dotClass: "bg-destructive",
  },
  REFUNDED: {
    label: "Reembolsado",
    icon: AlertCircle,
    iconClass: "bg-secondary text-muted-foreground",
    dotClass: "bg-muted-foreground/40",
  },
}

function PayoutHistoryRow({
  payout,
  onRefresh,
  refreshing,
}: {
  payout: Payout
  onRefresh: (id: string) => void
  refreshing: boolean
}) {
  const cfg = statusConfig[payout.status]
  const StatusIcon = cfg.icon

  return (
    <tr className="border-b border-border last:border-0 transition-colors hover:bg-secondary/25">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl",
              cfg.iconClass,
            )}
          >
            <StatusIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium">Saque Pix</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{fmtDate(payout.createdAt)}</p>
          </div>
        </div>
      </td>
      <td className="hidden px-5 py-4 md:table-cell">
        <p className="max-w-[220px] truncate text-sm text-muted-foreground" title={payout.pixKey}>
          {payout.pixKey}
        </p>
        {payout.description ? (
          <p className="mt-0.5 max-w-[220px] truncate text-xs text-muted-foreground/80">
            {payout.description}
          </p>
        ) : null}
      </td>
      <td className="hidden px-5 py-4 text-right sm:table-cell">
        <span className="text-sm text-muted-foreground">{formatCurrency(payout.amount)}</span>
      </td>
      <td className="hidden px-5 py-4 text-right lg:table-cell">
        <span className="text-sm text-muted-foreground">- {formatCurrency(payout.fee)}</span>
      </td>
      <td className="px-5 py-4 text-right">
        <span className="text-sm font-semibold tabular-nums">{formatCurrency(payout.netAmount)}</span>
      </td>
      <td className="hidden px-5 py-4 xl:table-cell">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <span className={cn("size-1.5 rounded-full", cfg.dotClass)} />
          {cfg.label}
        </span>
        {payout.errorMessage ? (
          <p className="mt-1 max-w-[180px] truncate text-xs text-destructive" title={payout.errorMessage}>
            {payout.errorMessage}
          </p>
        ) : null}
      </td>
      <td className="px-5 py-4 text-right">
        {payout.status === "COMPLETE" && payout.receiptUrl ? (
          <a href={payout.receiptUrl} target="_blank" rel="noreferrer">
            <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
              <ExternalLink className="size-3.5" />
              <span className="hidden sm:inline">Comprovante</span>
            </Button>
          </a>
        ) : payout.status === "PENDING" ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            onClick={() => onRefresh(payout.id)}
            disabled={refreshing}
          >
            <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
            <span className="hidden sm:inline">Verificar</span>
          </Button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground xl:hidden">
            <span className={cn("size-1.5 rounded-full", cfg.dotClass)} />
            {cfg.label}
          </span>
        )}
      </td>
    </tr>
  )
}

function PayoutHistoryMobileRow({
  payout,
  onRefresh,
  refreshing,
}: {
  payout: Payout
  onRefresh: (id: string) => void
  refreshing: boolean
}) {
  const cfg = statusConfig[payout.status]
  const StatusIcon = cfg.icon

  return (
    <div className="border-b border-border px-5 py-4 last:border-0 md:hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl",
              cfg.iconClass,
            )}
          >
            <StatusIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">Saque Pix</p>
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <span className={cn("size-1.5 rounded-full", cfg.dotClass)} />
                {cfg.label}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">{fmtDate(payout.createdAt)}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{payout.pixKey}</p>
          </div>
        </div>
        <p className="shrink-0 text-sm font-semibold tabular-nums">
          {formatCurrency(payout.netAmount)}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 pl-12">
        <p className="text-xs text-muted-foreground">
          {formatCurrency(payout.amount)} · taxa {formatCurrency(payout.fee)}
        </p>
        {payout.status === "COMPLETE" && payout.receiptUrl ? (
          <a href={payout.receiptUrl} target="_blank" rel="noreferrer">
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
              <ExternalLink className="size-3" />
              Comprovante
            </Button>
          </a>
        ) : payout.status === "PENDING" ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => onRefresh(payout.id)}
            disabled={refreshing}
          >
            <RefreshCw className={cn("size-3", refreshing && "animate-spin")} />
            Verificar
          </Button>
        ) : null}
      </div>
      {payout.errorMessage ? (
        <p className="mt-2 pl-12 text-xs text-destructive">{payout.errorMessage}</p>
      ) : null}
    </div>
  )
}

export function SaquesSection() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isWithdrawView = searchParams.get("action") === "withdraw"
  const [data, setData] = useState<PayoutsResponse | null>(null)
  const [loading, setLoading] = useState(true)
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
  const bankUser = data?.bankUser ?? null
  const payouts = data?.payouts ?? []
  const perPage = 10
  const pageCount = Math.max(1, Math.ceil(payouts.length / perPage))
  const pagePayouts = payouts.slice(payoutPage * perPage, (payoutPage + 1) * perPage)

  if (isWithdrawView) {
    return (
      <SaquesWithdrawPage
        balance={balance}
        bankUser={bankUser}
        onSuccess={load}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:col-span-2">
          <div className="absolute top-0 right-0 h-36 w-36 -translate-y-1/2 translate-x-1/2 rounded-full bg-gradient-to-br from-primary/12 to-transparent" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Wallet className="size-4 text-primary" />
                <span>Saldo disponível para saque</span>
              </div>
              <div className="mt-3 text-4xl font-bold tracking-tight">{formatCurrency(balance)}</div>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                Valor líquido das vendas confirmadas, descontadas as taxas do gateway.
              </p>
            </div>
            <Button
              size="lg"
              className="shrink-0 bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={!bankUser || balance <= 0}
              onClick={() => router.push("/dashboard?section=saques&action=withdraw", { scroll: false })}
            >
              <ArrowUpRight className="size-4" />
              Sacar
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Banknote className="size-4 text-primary" />
            <span>Conta de destino</span>
          </div>
          {bankUser ? (
            <div className="mt-4 space-y-2">
              <p className="text-lg font-medium">{bankUser.fullname}</p>
              <p className="break-all text-sm text-muted-foreground">{bankUser.keyPix}</p>
              <a
                href="/dashboard?section=settings"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Alterar
                <ExternalLink className="size-3" />
              </a>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <p className="text-sm leading-6 text-muted-foreground">
                Você ainda não cadastrou sua chave Pix.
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

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold">Histórico de saques</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {payouts.length === 0
                ? "Nenhuma transferência registrada"
                : `${payouts.length} transferência${payouts.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            Atualizar
          </Button>
        </div>

        {loading && payouts.length === 0 ? (
          <div className="space-y-0 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="mb-3 h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : payouts.length === 0 ? (
          <Empty className="border-0 bg-transparent py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ArrowDownLeft />
              </EmptyMedia>
              <EmptyTitle>Nenhum saque ainda</EmptyTitle>
              <EmptyDescription>
                Suas transferências Pix aparecerão aqui após a primeira solicitação.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                onClick={() => router.push("/dashboard?section=saques&action=withdraw", { scroll: false })}
                disabled={!bankUser || balance <= 0}
              >
                <ArrowUpRight className="size-4" />
                Solicitar saque
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <div className="md:hidden">
              {pagePayouts.map((payout) => (
                <PayoutHistoryMobileRow
                  key={payout.id}
                  payout={payout}
                  onRefresh={refreshStatus}
                  refreshing={refreshingId === payout.id}
                />
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Transferência</th>
                    <th className="hidden px-5 py-3 text-left text-xs font-medium text-muted-foreground md:table-cell">Destino</th>
                    <th className="hidden px-5 py-3 text-right text-xs font-medium text-muted-foreground sm:table-cell">Solicitado</th>
                    <th className="hidden px-5 py-3 text-right text-xs font-medium text-muted-foreground lg:table-cell">Taxa</th>
                    <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground">Líquido</th>
                    <th className="hidden px-5 py-3 text-left text-xs font-medium text-muted-foreground xl:table-cell">Status</th>
                    <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground w-28"> </th>
                  </tr>
                </thead>
                <tbody>
                  {pagePayouts.map((payout) => (
                    <PayoutHistoryRow
                      key={payout.id}
                      payout={payout}
                      onRefresh={refreshStatus}
                      refreshing={refreshingId === payout.id}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {pageCount > 1 ? (
              <div className="flex items-center justify-center gap-2 border-t border-border px-5 py-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPayoutPage((p) => Math.max(0, p - 1))}
                  disabled={payoutPage === 0}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <span className="min-w-16 text-center text-sm text-muted-foreground">
                  {payoutPage + 1} / {pageCount}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPayoutPage((p) => Math.min(pageCount - 1, p + 1))}
                  disabled={payoutPage >= pageCount - 1}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
