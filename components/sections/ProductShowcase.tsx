"use client";

import { useState } from "react";
import { BarChart3, Check, Wallet } from "lucide-react";
import { BrowserMockup } from "@/components/landing/browser-mockup";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

const tabs = [
  {
    id: "overview",
    label: "Visão Geral",
    icon: BarChart3,
    image: "/visao-geral.png",
    alt: "Dashboard Sellfy com métricas, gráficos e mix de pagamentos",
    title: "Tudo em um painel claro",
    description:
      "Acompanhe saldo, vendas do dia, ticket médio e receita diária sem planilhas. O mesmo visual que você usa no dia a dia.",
    bullets: [
      "Saldo disponível e receita líquida em destaque",
      "Gráfico de receita dos últimos 30 dias",
      "Mix de pagamentos Pix, cartão e saldo Sellfy",
    ],
  },
  {
    id: "saques",
    label: "Saques Pix",
    icon: Wallet,
    image: "/saque.png",
    alt: "Tela de saques Sellfy com histórico e transferências Pix",
    title: "Sacou, acompanhou, recebeu",
    description:
      "Solicite saques para sua chave Pix e acompanhe cada transferência com status, taxa e valor líquido em tempo real.",
    bullets: [
      "Saldo disponível e conta de destino visíveis",
      "Histórico completo com status e comprovante",
      "Verificação de transferências em processamento",
    ],
  },
] as const;

export default function ProductShowcase() {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("overview");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  return (
    <section id="produto" data-landing-reveal className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-medium text-primary">Produto real, não mockup genérico</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              O painel que você vai usar todos os dias
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Interface escura, verde Sellfy e fluxos pensados para criadores de infoprodutos.
            </p>
          </div>

          <div className={cn("inline-flex rounded-2xl p-1", glassPanel())}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all",
                  active === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <tab.icon className="size-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div className="order-2 lg:order-1">
            <h3 className="text-2xl font-semibold tracking-tight">{current.title}</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">{current.description}</p>
            <ul className="mt-6 space-y-3">
              {current.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3 text-sm text-foreground/90">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15">
                    <Check className="size-3 text-primary" />
                  </span>
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-primary/10 blur-3xl" />
              <BrowserMockup
                key={active}
                imageSrc={current.image}
                imageAlt={current.alt}
                url="app.sellfy.com.br/dashboard"
                priority={active === "overview"}
                className="shadow-black/40"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
