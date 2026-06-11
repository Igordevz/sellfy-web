"use client"

import { ArrowUpRight, ShoppingBag } from "lucide-react"
import Link from "next/link"

import { formatCurrency } from "@/lib/format-currency"
import { cn } from "@/lib/utils"

export interface RecentSale {
  id: string
  productName: string
  amount: number
  paymentMethod: string
  createdAt: string
}

const paymentLabels: Record<string, string> = {
  CREDIT_CARD: "Cartão",
  PIX: "Pix",
  BOLETO: "Boleto",
  SELLFY_BALANCE: "Saldo Sellfy",
}

const paymentStyles: Record<string, string> = {
  CREDIT_CARD: "bg-chart-4/20 text-foreground",
  PIX: "bg-primary/15 text-primary-foreground",
  BOLETO: "bg-chart-3/25 text-foreground",
  SELLFY_BALANCE: "bg-secondary text-muted-foreground",
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface OverviewRecentSalesProps {
  sales: RecentSale[]
}

export function OverviewRecentSales({ sales }: OverviewRecentSalesProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-5 sm:px-6">
        <div>
          <h3 className="text-base font-semibold">Últimas vendas</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Atividade recente confirmada
          </p>
        </div>
        <Link
          href="/dashboard?section=checkouts"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Ver checkouts
          <ArrowUpRight className="size-3" />
        </Link>
      </div>

      {sales.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-muted">
            <ShoppingBag className="size-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">Nenhuma venda confirmada</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Quando uma cobrança for paga, ela aparece aqui em tempo real.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                  Produto
                </th>
                <th className="hidden px-5 py-3 text-left text-xs font-medium text-muted-foreground sm:table-cell">
                  Pagamento
                </th>
                <th className="hidden px-5 py-3 text-left text-xs font-medium text-muted-foreground md:table-cell">
                  Data
                </th>
                <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground">
                  Valor
                </th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr
                  key={sale.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-secondary/25"
                >
                  <td className="px-5 py-3.5">
                    <p className="max-w-[200px] truncate font-medium">{sale.productName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">
                      {paymentLabels[sale.paymentMethod] ?? sale.paymentMethod}
                      {" · "}
                      {fmtDate(sale.createdAt)}
                    </p>
                  </td>
                  <td className="hidden px-5 py-3.5 sm:table-cell">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        paymentStyles[sale.paymentMethod] ?? "bg-muted text-muted-foreground",
                      )}
                    >
                      {paymentLabels[sale.paymentMethod] ?? sale.paymentMethod}
                    </span>
                  </td>
                  <td className="hidden px-5 py-3.5 text-muted-foreground md:table-cell">
                    {fmtDate(sale.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">
                    {formatCurrency(sale.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
