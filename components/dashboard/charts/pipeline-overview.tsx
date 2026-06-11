"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format-currency";
import { Loader2, CreditCard } from "lucide-react";

interface PaymentMethodStat {
  metodo: string;
  total: number;
  quantidade: number;
}

interface PipelineOverviewProps {
  pagamentosPorMetodo?: PaymentMethodStat[];
  saldoPrevisto?: number;
  loading?: boolean;
}

function mapPaymentMethods(
  pagamentosPorMetodo: PaymentMethodStat[],
  saldoPrevisto: number,
) {
  const total = pagamentosPorMetodo.reduce((acc, p) => acc + p.total, 0);
  const colors = ["bg-primary", "bg-chart-2", "bg-chart-3", "bg-chart-4"];
  const stages = pagamentosPorMetodo
    .filter((p) => p.quantidade > 0)
    .map((p, i) => ({
      name: p.metodo,
      value: total > 0 ? Math.round((p.total / total) * 100) : 0,
      count: p.quantidade,
      total: p.total,
      color: colors[i % colors.length],
    }));

  return {
    stages,
    totalValue: saldoPrevisto,
    hasData: stages.length > 0,
  };
}

export function PipelineOverview({
  pagamentosPorMetodo,
  saldoPrevisto,
  loading: loadingProp,
}: PipelineOverviewProps = {}) {
  const [stages, setStages] = useState<{ name: string; value: number; count: number; total: number; color: string }[]>([]);
  const [loadingInternal, setLoadingInternal] = useState(!pagamentosPorMetodo);
  const [totalValue, setTotalValue] = useState(saldoPrevisto ?? 0);
  const [hasData, setHasData] = useState(false);
  const loading = loadingProp ?? loadingInternal;

  useEffect(() => {
    if (pagamentosPorMetodo) {
      const mapped = mapPaymentMethods(pagamentosPorMetodo, saldoPrevisto ?? 0);
      setStages(mapped.stages);
      setTotalValue(mapped.totalValue);
      setHasData(mapped.hasData);
      return;
    }

    api.get<{ pagamentosPorMetodo: PaymentMethodStat[]; saldoPrevisto: number }>("/dashboard")
      .then((d) => {
        if (d.pagamentosPorMetodo && d.pagamentosPorMetodo.length > 0) {
          const mapped = mapPaymentMethods(d.pagamentosPorMetodo, d.saldoPrevisto);
          setStages(mapped.stages);
          setTotalValue(mapped.totalValue);
          setHasData(mapped.hasData);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingInternal(false));
  }, [pagamentosPorMetodo, saldoPrevisto]);

  if (loading) {
    return (
      <div className="flex h-full min-h-[380px] items-center justify-center rounded-2xl border border-border bg-card p-5">
        <Loader2 className="w-6 h-6 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[380px] flex-col rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-6">
        <h3 className="text-base font-semibold text-foreground">Mix de pagamentos</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">Como seus clientes pagam</p>
      </div>

      {!hasData ? (
        <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground">
          <CreditCard className="w-10 h-10 mb-2 opacity-50" />
          <p className="text-sm font-medium">Nenhum dado disponível</p>
          <p className="text-xs">Os métodos de pagamento aparecerão após as primeiras vendas</p>
        </div>
      ) : (
        <>
          <div className="space-y-5">
            {stages.map((stage, index) => (
              <div key={stage.name} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{stage.name}</span>
                  <div className="flex items-center gap-2 text-right">
                    <span className="text-xs text-muted-foreground">{stage.count} vendas</span>
                    <span className="text-sm font-semibold text-foreground">{stage.value}%</span>
                  </div>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full ${stage.color} rounded-full transition-all duration-1000 ease-out`}
                    style={{ width: `${stage.value}%`, transitionDelay: `${index * 150}ms` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto border-t border-border pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Volume total</span>
              <span className="text-lg font-semibold text-foreground">{formatCurrency(totalValue)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
