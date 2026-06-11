"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

import { LandingMotion } from "@/components/landing/landing-motion";
import { glassBar, glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";
import HeroSection from "@/components/sections/HeroSection";
import StatsStrip from "@/components/sections/StatsStrip";
import ProductShowcase from "@/components/sections/ProductShowcase";
import FeaturesGrid from "@/components/sections/FeaturesGrid";
import HowItWorksSection from "@/components/sections/HowItWorksSection";
import TaxCalculatorSection from "@/components/sections/TaxCalculatorSection";
import FAQSection from "@/components/sections/FAQSection";
import CTASection from "@/components/sections/CTASection";

const features = [
  {
    icon: "chart" as const,
    title: "Visão Geral",
    description:
      "Saldo, vendas do dia, ticket médio, gráficos e mix de pagamentos em um painel único.",
  },
  {
    icon: "package" as const,
    title: "Produtos",
    description: "Cadastre infoprodutos, organize catálogo e gerencie preços com facilidade.",
  },
  {
    icon: "cart" as const,
    title: "Checkout",
    description: "Editor visual com blocos, cores e página de venda personalizada.",
  },
  {
    icon: "marketplace" as const,
    title: "Marketplace",
    description: "Compre e venda entre criadores com Pix ou saldo Sellfy.",
    isNew: true,
  },
  {
    icon: "wallet" as const,
    title: "Saques Pix",
    description: "Solicite transferências e acompanhe status, taxa e comprovante.",
  },
];

const navLinks = [
  { href: "#produto", label: "Produto" },
  { href: "#recursos", label: "Recursos" },
  { href: "#calculadora", label: "Calculadora" },
  { href: "#faq", label: "FAQ" },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header
        data-landing-header
        className={cn("fixed inset-x-0 top-0 z-50", glassBar())}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12">
                <Image
                  src="/logo-bigger.png"
                  alt="Sellfy"
                  width={20}
                  height={20}
                  className="size-5"
                />
              </span>
              <span className="text-base font-semibold tracking-tight">Sellfy</span>
            </Link>

            <nav className="hidden items-center gap-7 md:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
              <Link
                href="/auth"
                className="rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                Entrar
              </Link>
              <Link
                href="/auth"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Criar conta
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground md:hidden"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className={cn("border-t md:hidden", glassPanel("rounded-none border-x-0 border-t"))}>
            <div className="space-y-1 px-4 py-4">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-3 space-y-2 border-t border-border pt-3">
                <Link
                  href="/auth"
                  className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Entrar
                </Link>
                <Link
                  href="/auth"
                  className="block rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-primary-foreground"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Criar conta
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <LandingMotion>
        <main>
          <HeroSection />
          <StatsStrip />
          <ProductShowcase />
          <FeaturesGrid features={features} />
          <HowItWorksSection />
          <TaxCalculatorSection />
          <FAQSection />
          <CTASection />
        </main>
      </LandingMotion>

      <footer className={cn("py-12", glassBar("border-t"))}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12">
                  <Image
                    src="/logo-bigger.png"
                    alt="Sellfy"
                    width={18}
                    height={18}
                    className="size-[18px]"
                  />
                </span>
                <span className="text-sm font-semibold">Sellfy</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
                Plataforma de infoprodutos com taxa de 4%, painel completo e saques Pix.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
              <div className="space-y-2">
                <p className="font-medium text-foreground">Produto</p>
                <a href="#produto" className="block text-muted-foreground hover:text-foreground">
                  Painel
                </a>
                <a href="#recursos" className="block text-muted-foreground hover:text-foreground">
                  Recursos
                </a>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-foreground">Conta</p>
                <Link href="/auth" className="block text-muted-foreground hover:text-foreground">
                  Entrar
                </Link>
                <Link href="/auth" className="block text-muted-foreground hover:text-foreground">
                  Criar conta
                </Link>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-foreground">Suporte</p>
                <a href="#faq" className="block text-muted-foreground hover:text-foreground">
                  FAQ
                </a>
                <a href="#calculadora" className="block text-muted-foreground hover:text-foreground">
                  Calculadora
                </a>
              </div>
            </div>
          </div>

          <p className="mt-10 text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Sellfy. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
