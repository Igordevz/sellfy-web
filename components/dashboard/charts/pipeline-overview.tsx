"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format-currency";
import { Loader2, CreditCard } from "lucide-react";

export function PipelineOverview() {
  const [stages, setStages] = useState<{ name: string; value: number; count: number; color: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalValue, setTotalValue] = useState(0);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    api.get<{ pagamentosPorMetodo: { metodo: string; total: number; quantidade: number }[]; saldoPrevisto: number }>("/dashboard")
      .then((d) => {
        if (d.pagamentosPorMetodo && d.pagamentosPorMetodo.length > 0) {
          const total = d.pagamentosPorMetodo.reduce((acc, p) => acc + p.total, 0);
          const colors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-accent"];
          const mapped = d.pagamentosPorMetodo.map((p, i) => ({
            name: p.metodo,
            value: total > 0 ? Math.round((p.total / total) * 100) : 0,
            count: p.quantidade,
            color: colors[i % colors.length],
          }));
          setStages(mapped);
          setTotalValue(d.saldoPrevisto);
          setHasData(true);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-xl p-5 h-[380px] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 h-[380px] animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
      <div className="mb-6">
        <h3 className="text-base font-semibold text-foreground">Métodos de Pagamento</h3>
        <p className="text-sm text-muted-foreground mt-0.5">Distribuição por método</p>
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
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{stage.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{stage.count}</span>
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

          <div className="mt-6 pt-5 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Valor Total Previsto</span>
              <span className="text-xl font-bold text-foreground">{formatCurrency(totalValue)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
