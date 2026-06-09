"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

import HeroSection from "@/components/sections/HeroSection";
import FeaturesGrid from "@/components/sections/FeaturesGrid";
import CTASection from "@/components/sections/CTASection";
import HowItWorksSection from "@/components/sections/HowItWorksSection";

const features = [
  {
    icon: "chart",
    title: "Visão Geral",
    description: "Métricas em tempo real com gráficos, pipeline de vendas e top performers.",
  },
  {
    icon: "package",
    title: "Gestão de Produtos",
    description: "Cadastre, edite e gerencie seus infoprodutos com descontos e cupons.",
  },
  {
    icon: "cart",
    title: "Checkout Customizável",
    description: "Editor visual com blocos, cores e template personalizado.",
  },
  {
    icon: "wallet",
    title: "Saques Rápidos",
    description: "Receba suas vendas em 1-2 dias via PIX, sem burocracia.",
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo-bigger.png"
                alt="Sellfy"
                width={28}
                height={28}
                className="w-7 h-7"
              />
              <span className="text-base font-bold text-foreground tracking-tight">Sellfy</span>
            </Link>

            <nav className="hidden md:flex items-center gap-8">
              <a href="#recursos" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
                Recursos
              </a>
              <a href="#cta" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
                Começar
              </a>
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/auth"
                className="text-sm font-semibold text-foreground px-4 py-2 rounded-full hover:bg-secondary transition-colors duration-200"
              >
                Entrar
              </Link>
              <Link
                href="/auth"
                className="h-10 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 inline-flex items-center gap-2"
              >
                Criar conta
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background">
            <div className="px-4 py-4 space-y-3">
              <a href="#recursos" className="block text-sm font-medium text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>
                Recursos
              </a>
              <a href="#cta" className="block text-sm font-medium text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>
                Começar
              </a>
              <div className="flex flex-col gap-2 pt-2 border-t border-border">
                <Link href="/auth" className="text-sm font-semibold text-foreground px-3 py-2 rounded-full hover:bg-secondary">
                  Entrar
                </Link>
                <Link
                  href="/auth"
                  className="text-sm font-semibold text-primary-foreground px-3 py-2 rounded-full bg-primary text-center"
                >
                  Criar conta
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <HeroSection />
        <FeaturesGrid features={features} />
        <HowItWorksSection />
        <CTASection />
      </main>

      <footer className="border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Image
                src="/logo-bigger.png"
                alt="Sellfy"
                width={22}
                height={22}
                className="w-5.5 h-5.5"
              />
              <span className="text-sm font-bold text-foreground tracking-tight">Sellfy</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Sellfy. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}