"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Sparkles, TrendingDown } from "lucide-react";

import { CalculatorIllustration } from "@/components/landing/calculator-illustration";
import {
  formatBRLAmount,
  formatCurrency,
  maskBRLAmountInput,
  parseBRLAmount,
} from "@/lib/format-currency";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

const competitors = [
  { name: "Hotmart", label: "9,9% + R$ 1,50", calc: (v: number) => v * 0.099 + 1.5 },
  { name: "Eduzz", label: "8,5% + R$ 2,00", calc: (v: number) => v * 0.085 + 2 },
  { name: "Kiwify", label: "7% + R$ 1,00", calc: (v: number) => v * 0.07 + 1 },
] as const;

const presets = [97, 197, 497, 997];

interface TaxCalculatorSectionProps {
  className?: string;
}

export default function TaxCalculatorSection({ className }: TaxCalculatorSectionProps) {
  const [amountInput, setAmountInput] = useState("197,00");
  const [focused, setFocused] = useState(false);
  const barsRef = useRef<HTMLDivElement>(null);

  const amount = parseBRLAmount(amountInput);
  const isValid = amount >= 5 && amount <= 100000;
  const sellfyFee = isValid ? amount * 0.04 : 0;
  const sellfyNet = isValid ? amount - sellfyFee : 0;

  const comparison = useMemo(() => {
    if (!isValid) return [];
    const rows = [
      {
        name: "Sellfy",
        label: "4%",
        fee: sellfyFee,
        savings: 0,
        isSellfy: true,
      },
      ...competitors.map((platform) => {
        const fee = platform.calc(amount);
        return {
          name: platform.name,
          label: platform.label,
          fee,
          savings: Math.max(0, fee - sellfyFee),
          isSellfy: false,
        };
      }),
    ];
    const maxFee = Math.max(...rows.map((row) => row.fee), 1);
    return rows.map((row) => ({
      ...row,
      width: Math.max(8, Math.round((row.fee / maxFee) * 100)),
    }));
  }, [amount, isValid, sellfyFee]);

  const bestSavings = useMemo(() => {
    if (!isValid) return 0;
    return Math.max(...comparison.filter((row) => !row.isSellfy).map((row) => row.savings), 0);
  }, [comparison, isValid]);

  const yearlySavings = bestSavings * 12 * 10;

  const handleAmountChange = useCallback((raw: string) => {
    setAmountInput(maskBRLAmountInput(raw));
  }, []);

  const handleSlider = useCallback((value: number) => {
    setAmountInput(formatBRLAmount(value));
  }, []);

  useEffect(() => {
    if (!barsRef.current || !isValid) return;

    const bars = barsRef.current.querySelectorAll("[data-calc-bar]");
    gsap.to(bars, {
      scaleX: 1,
      duration: 0.55,
      ease: "power2.out",
      stagger: 0.06,
      transformOrigin: "left center",
    });
  }, [amount, isValid, comparison]);

  return (
    <section
      id="calculadora"
      data-landing-reveal
      className={cn("py-20 sm:py-28", className)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-medium text-primary">Calculadora</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Veja quanto sobra na sua conta
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Simule uma venda e compare a taxa Sellfy com as principais plataformas do mercado.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <div className={cn("relative overflow-hidden rounded-3xl p-6 sm:p-8", glassPanel())}>
            <div
              data-landing-glow
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl"
            />
            <CalculatorIllustration className="mx-auto h-auto w-full max-w-[280px]" />

            <div className="relative mt-8 space-y-4">
              <div className="rounded-2xl border border-primary/20 bg-primary/8 p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  Economia por venda
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-primary">
                  {isValid ? formatCurrency(bestSavings) : "—"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  vs. a plataforma mais cara do comparativo
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-background/50 p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkles className="size-4 text-primary" />
                  Projeção anual (10 vendas/mês)
                </div>
                <p className="mt-2 text-2xl font-semibold tracking-tight">
                  {isValid ? formatCurrency(yearlySavings) : "—"}
                </p>
              </div>
            </div>
          </div>

          <div className={cn("rounded-3xl p-6 sm:p-8", glassPanel())}>
            <label htmlFor="calc-amount" className="text-sm font-medium text-foreground">
              Valor da venda
            </label>

            <div
              className={cn(
                "relative mt-3 rounded-2xl border bg-background/60 transition-all",
                focused ? "border-primary shadow-lg shadow-primary/10" : "border-border",
              )}
            >
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">
                R$
              </span>
              <input
                id="calc-amount"
                type="text"
                inputMode="numeric"
                value={amountInput}
                onChange={(e) => handleAmountChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className="h-16 w-full rounded-2xl bg-transparent pl-12 pr-4 text-3xl font-semibold tracking-tight focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <input
                type="range"
                min={5}
                max={5000}
                step={1}
                value={Math.min(Math.max(amount || 5, 5), 5000)}
                onChange={(e) => handleSlider(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-primary"
              />
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>R$ 5</span>
                <span>R$ 5.000</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmountInput(formatBRLAmount(preset))}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    amount === preset
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {formatCurrency(preset)}
                </button>
              ))}
            </div>

            {!isValid && amountInput ? (
              <p className="mt-4 text-sm text-destructive">
                Digite um valor entre R$ 5 e R$ 100.000
              </p>
            ) : null}

            {isValid ? (
              <div className="mt-8 space-y-6">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-border bg-background/50 p-4">
                    <p className="text-xs text-muted-foreground">Venda</p>
                    <p className="mt-1 text-lg font-semibold">{formatCurrency(amount)}</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/50 p-4">
                    <p className="text-xs text-muted-foreground">Taxa Sellfy</p>
                    <p className="mt-1 text-lg font-semibold text-destructive">
                      - {formatCurrency(sellfyFee)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-primary/25 bg-primary/10 p-4">
                    <p className="text-xs text-muted-foreground">Você recebe</p>
                    <p className="mt-1 text-lg font-semibold text-primary">
                      {formatCurrency(sellfyNet)}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <TrendingDown className="size-4 text-primary" />
                    <p className="text-sm font-semibold">Comparativo visual de taxas</p>
                  </div>

                  <div ref={barsRef} className="space-y-3">
                    {comparison.map((row) => (
                      <div key={row.name} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{row.name}</span>
                            <span className="text-xs text-muted-foreground">{row.label}</span>
                          </div>
                          <div className="text-right">
                            <span
                              className={cn(
                                "font-semibold tabular-nums",
                                row.isSellfy ? "text-primary" : "text-foreground",
                              )}
                            >
                              {formatCurrency(row.fee)}
                            </span>
                            {!row.isSellfy && row.savings > 0 ? (
                              <span className="ml-2 text-xs font-medium text-primary">
                                +{formatCurrency(row.savings)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-secondary">
                          <div
                            data-calc-bar
                            className={cn(
                              "h-full origin-left rounded-full",
                              row.isSellfy ? "bg-primary" : "bg-muted-foreground/35",
                            )}
                            style={{ width: `${row.width}%`, transform: "scaleX(0)" }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href="/auth"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Economizar com a Sellfy
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
