"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/format-currency";
import { Trophy, TrendingUp, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

interface ProdutoMaisVendido {
  productId: string;
  productName: string;
  totalVendas: number;
}

export function TopPerformers() {
  const [products, setProducts] = useState<ProdutoMaisVendido[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ produtosMaisVendidos: ProdutoMaisVendido[] }>("/dashboard")
      .then((d) => setProducts(d.produtosMaisVendidos || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-card border border-border rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">Produtos Mais Vendidos</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Destaques do período</p>
        </div>
        <div className="flex items-center gap-1 text-warning">
          <Trophy className="w-5 h-5" />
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
        <div className="space-y-3">
          {products.map((product, index) => (
            <div
              key={product.productId}
              className="group flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-all duration-200 cursor-pointer animate-in fade-in slide-in-from-right-2"
              style={{ animationDelay: `${(index + 4) * 100}ms`, animationFillMode: "both" }}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent/80 to-chart-1 flex items-center justify-center text-sm font-semibold text-accent-foreground">
                    {product.productName.charAt(0)}
                  </div>
                  {index < 3 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-warning text-[10px] font-bold flex items-center justify-center text-background">
                      {index + 1}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{product.productName}</p>
                  <p className="text-xs text-muted-foreground">{product.totalVendas} vendas</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-semibold text-foreground">{formatCurrency(product.totalVendas)}</p>
                <div className="flex items-center justify-end gap-1 text-xs text-success">
                  <TrendingUp className="w-3 h-3" />
                  Top {index + 1}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
