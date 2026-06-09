"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { PipelineOverview } from "@/components/dashboard/charts/pipeline-overview";
import { TopPerformers } from "@/components/dashboard/top-performers";
import { formatCurrency } from "@/lib/format-currency";
import {
  DollarSign, TrendingUp, Target, ShoppingCart,
  CreditCard, Loader2
} from "lucide-react";

interface DashboardData {
  vendasDiarias: number;
  valorLiquido: number;
  totalVendas: number;
  aprovacaoCartao: number;
  boletosGerados: number;
  reembolso: number;
  saldoPrevisto: number;
  saldoDisponivel: number;
  pagamentosEmAtraso: { count: number; totalValue: number };
  totalCobrancas: number;
  totalProdutos: number;
  totalPendentes: { count: number; totalValue: number };
  ticketMedio: number;
}

export function OverviewSection() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<DashboardData>("/dashboard")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Vendas Diárias"
          value={data ? String(data.vendasDiarias) : "0"}
          change="Hoje"
          changeType={data?.vendasDiarias ? "positive" : "neutral"}
          icon={ShoppingCart}
          delay={0}
        />
        <MetricCard
          title="Valor Líquido"
          value={data ? formatCurrency(data.valorLiquido) : "R$ 0,00"}
          change="Total recebido"
          changeType="positive"
          icon={DollarSign}
          delay={1}
        />
        <MetricCard
          title="Vendas"
          value={data ? String(data.totalVendas) : "0"}
          change="Total de vendas"
          changeType={data?.totalVendas ? "positive" : "neutral"}
          icon={TrendingUp}
          delay={2}
        />
        <MetricCard
          title="Aprovação Cartão"
          value={data ? `${data.aprovacaoCartao}%` : "0%"}
          change="Taxa de aprovação"
          changeType={data?.aprovacaoCartao && data.aprovacaoCartao >= 50 ? "positive" : "negative"}
          icon={CreditCard}
          delay={3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChartAreaInteractive />
        </div>
        <PipelineOverview />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopPerformers />
      </div>
    </div>
  );
}
