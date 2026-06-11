"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/format-currency";
import { Trophy, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

interface ProdutoMaisVendido {
  productId: string;
  productName: string;
  totalVendas: number;
}

interface TopPerformersProps {
  products?: ProdutoMaisVendido[];
  loading?: boolean;
}

export function TopPerformers({ products: productsProp, loading: loadingProp }: TopPerformersProps = {}) {
  const [products, setProducts] = useState<ProdutoMaisVendido[]>(productsProp ?? []);
  const [loadingInternal, setLoadingInternal] = useState(!productsProp);
  const loading = loadingProp ?? loadingInternal;

  useEffect(() => {
    if (productsProp) {
      setProducts(productsProp);
      return;
    }

    api.get<{ produtosMaisVendidos: ProdutoMaisVendido[] }>("/dashboard")
      .then((d) => setProducts(d.produtosMaisVendidos || []))
      .catch(() => {})
      .finally(() => setLoadingInternal(false));
  }, [productsProp]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground">Top produtos</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Maior receita acumulada</p>
        </div>
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary/15">
          <Trophy className="size-4 text-primary-foreground" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-5 h-5 text-accent animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">
          Nenhum produto vendido ainda
        </div>
      ) : (
        <div className="space-y-2">
          {products.slice(0, 5).map((product, index) => {
            const maxRevenue = products[0]?.totalVendas || 1;
            const width = Math.max(8, Math.round((product.totalVendas / maxRevenue) * 100));

            return (
              <div
                key={product.productId}
                className="rounded-xl border border-border/70 bg-background/40 px-4 py-3 transition-colors hover:bg-secondary/30"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-semibold text-primary-foreground">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.productName}</p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums">
                    {formatCurrency(product.totalVendas)}
                  </p>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-700"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
