"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { PipelineOverview } from "@/components/dashboard/charts/pipeline-overview";
import { TopPerformers } from "@/components/dashboard/top-performers";
import { OverviewMonthlyChart } from "@/components/dashboard/overview/overview-monthly-chart";
import { OverviewRecentSales } from "@/components/dashboard/overview/overview-recent-sales";
import { formatCurrency } from "@/lib/format-currency";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  ArrowUpRight,
  Clock3,
  Package,
  Receipt,
  ShoppingCart,
  Sparkles,
  Ticket,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardData {
  vendasDiarias: number;
  valorLiquido: number;
  totalVendas: number;
  saldoDisponivel: number;
  saldoPrevisto: number;
  totalPendentes: { count: number; totalValue: number };
  totalCobrancas: number;
  totalProdutos: number;
  ticketMedio: number;
  produtosMaisVendidos: {
    productId: string;
    productName: string;
    totalVendas: number;
  }[];
  vendasRecentes: {
    id: string;
    productName: string;
    amount: number;
    paymentMethod: string;
    createdAt: string;
  }[];
  receitaMensal: { mes: string; receita: number }[];
  pagamentosPorMetodo: { metodo: string; total: number; quantidade: number }[];
  dailySales: { date: string; desktop: number; mobile: number }[];
}

function StatCard({
  title,
  value,
  hint,
  icon: Icon,
}: {
  title: string;
  value: string;
  hint: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
          <Icon className="size-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-2xl lg:col-span-3" />
      </div>
    </div>
  );
}

export function OverviewSection() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardData>("/dashboard")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <OverviewSkeleton />;
  }

  const todayLabel = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8">
        <div className="absolute top-0 right-0 h-40 w-40 -translate-y-1/2 translate-x-1/3 rounded-full bg-gradient-to-br from-primary/15 to-transparent" />
        <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary-foreground">
              <Sparkles className="size-3.5" />
              {todayLabel}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Seu negócio em números
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Acompanhe vendas, receita e saldo em um só lugar. Tudo atualizado com
              base nas cobranças confirmadas.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/dashboard?section=saques">
                <Button size="sm" variant="outline">
                  <Wallet className="size-4" />
                  Sacar saldo
                </Button>
              </Link>
              <Link href="/dashboard?section=produtos">
                <Button size="sm" variant="outline">
                  <Package className="size-4" />
                  Ver produtos
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-background/70 p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Saldo disponível
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {formatCurrency(data.saldoDisponivel)}
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">Receita líquida total</span>
              <span className="font-semibold">{formatCurrency(data.valorLiquido)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Volume previsto</span>
              <span className="font-medium">{formatCurrency(data.saldoPrevisto)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Vendas hoje"
          value={String(data.vendasDiarias)}
          hint="Confirmadas nas últimas 24h"
          icon={ShoppingCart}
        />
        <StatCard
          title="Ticket médio"
          value={formatCurrency(data.ticketMedio)}
          hint={`${data.totalVendas} vendas no total`}
          icon={Ticket}
        />
        <StatCard
          title="Pendentes"
          value={String(data.totalPendentes.count)}
          hint={formatCurrency(data.totalPendentes.totalValue)}
          icon={Clock3}
        />
        <StatCard
          title="Produtos ativos"
          value={String(data.totalProdutos)}
          hint="No seu catálogo"
          icon={Package}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartAreaInteractive dailySales={data.dailySales} loading={false} />
        </div>
        <PipelineOverview
          pagamentosPorMetodo={data.pagamentosPorMetodo}
          saldoPrevisto={data.saldoPrevisto}
          loading={false}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <OverviewMonthlyChart data={data.receitaMensal} />
        </div>
        <div className="lg:col-span-3">
          <OverviewRecentSales sales={data.vendasRecentes} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TopPerformers products={data.produtosMaisVendidos} loading={false} />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-secondary">
              <Receipt className="size-4 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-base font-semibold">Resumo rápido</h3>
              <p className="text-sm text-muted-foreground">Indicadores do período</p>
            </div>
          </div>
          <dl className="space-y-4">
            {[
              { label: "Total de vendas", value: String(data.totalVendas) },
              { label: "Cobranças geradas", value: String(data.totalCobrancas) },
              { label: "Receita confirmada", value: formatCurrency(data.valorLiquido) },
              {
                label: "Pendentes em aberto",
                value: formatCurrency(data.totalPendentes.totalValue),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
              >
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="text-sm font-semibold tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
          <Link
            href="/dashboard?section=saques"
            className={cn(
              "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5",
              "text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90",
            )}
          >
            Sacar {formatCurrency(data.saldoDisponivel)}
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
