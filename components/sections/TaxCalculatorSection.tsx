"use client";

import { useState, useCallback } from "react";
import { Calculator, ArrowRight, Check, TrendingDown } from "lucide-react";
import Link from "next/link";

const platforms = [
  { name: "Hotmart", label: "9,9% + R$ 1,50", calc: (v: number) => v * 0.099 + 1.5 },
  { name: "Eduzz", label: "8,5% + R$ 2,00", calc: (v: number) => v * 0.085 + 2 },
  { name: "Kiwify", label: "7% + R$ 1,00", calc: (v: number) => v * 0.07 + 1 },
] as const;

interface TaxCalculatorSectionProps {
  className?: string;
}

export default function TaxCalculatorSection({ className }: TaxCalculatorSectionProps) {
  const [rawDigits, setRawDigits] = useState("");
  const [focused, setFocused] = useState(false);

  const displayValue = rawDigits === "" ? "" : rawDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const numericValue = rawDigits === "" ? 0 : parseInt(rawDigits, 10);
  const isValid = rawDigits !== "" && numericValue >= 5 && numericValue <= 100000;
  const tax = isValid ? numericValue * 0.04 : 0;
  const earnings = isValid ? numericValue - tax : 0;

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    setRawDigits(digits);
  }, []);

  const formatCurrency = (n: number) =>
    n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <section id="calculadora" className={`py-20 sm:py-28 ${className}`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-primary-foreground tracking-tight mb-4">
            Calcule sua economia
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Veja quanto você ganha com apenas <strong className="text-primary">4% de taxa</strong>. Sem mensalidade, sem surpresas.
          </p>
        </div>

        <div className="bg-gradient-to-br from-primary/5 to-primary/[0.02] border border-primary/20 rounded-3xl p-8 sm:p-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Calculator className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold text-primary-foreground tracking-tight">Simulador de taxas</p>
              <p className="text-xs text-muted-foreground">Valor da venda</p>
            </div>
          </div>

          <div className={`relative mb-2 rounded-2xl border-2 transition-all duration-200 bg-white ${
            focused ? "border-primary shadow-lg shadow-primary/10" : "border-border"
          }`}>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-primary-foreground pointer-events-none">
              R$
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={displayValue}
              onChange={handleChange}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="0"
              className="w-full h-14 pl-12 pr-14 rounded-2xl bg-transparent text-2xl font-bold text-primary-foreground placeholder:text-muted-foreground/30 focus:outline-none"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground/40 pointer-events-none">
              ,00
            </span>
          </div>

          <p className="text-sm text-primary-foreground/70 mb-8">
            De <strong className="text-primary-foreground">R$ 5</strong> até{" "}
            <strong className="text-primary-foreground">R$ 100.000</strong> — será sempre{" "}
            <strong className="text-primary">apenas 4%</strong>
          </p>

          {isValid && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="p-5 rounded-2xl bg-white/80 border border-primary/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">Valor da venda</span>
                  <span className="text-lg font-bold text-primary-foreground">{formatCurrency(numericValue)}</span>
                </div>
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-primary/10">
                  <span className="text-sm text-muted-foreground">Taxa Sellfy (4%)</span>
                  <span className="text-lg font-bold text-destructive">{formatCurrency(tax)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary-foreground">Você recebe</span>
                  <span className="text-2xl font-extrabold text-primary">{formatCurrency(earnings)}</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-primary/10 border border-primary/30">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary-foreground tracking-tight">
                      Economia comprovada
                    </p>
                    <p className="text-xs text-primary-foreground/70 mt-0.5">
                      Enquanto outras plataformas cobram de 7% a 10%, você paga apenas 4% em todas as vendas.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white/80 border border-primary/20">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingDown className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-primary-foreground tracking-tight">Comparativo com outras plataformas</span>
                </div>
                <div className="space-y-3">
                  {platforms.map((p) => {
                    const fee = p.calc(numericValue);
                    const savings = fee - tax;
                    return (
                      <div key={p.name} className="flex items-center justify-between py-2 px-3 rounded-xl bg-secondary/50">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{p.name}</span>
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{p.label}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-destructive">{formatCurrency(fee)}</span>
                          <span className="text-xs text-primary ml-2 font-medium">
                            -{formatCurrency(savings)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Link
                href="/auth"
                className="w-full h-12 rounded-full bg-primary text-primary-foreground font-semibold text-base hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2"
              >
                Criar conta gratuita
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          )}

          {!isValid && rawDigits.length > 0 && (
            <p className="text-sm text-destructive">
              Digite um valor entre R$ 5 e R$ 100.000
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
