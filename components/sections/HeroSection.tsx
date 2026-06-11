import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { BrowserMockup } from "@/components/landing/browser-mockup";
import { glassPanel, glassSubtle } from "@/lib/glass";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  className?: string;
}

export default function HeroSection({ className }: HeroSectionProps) {
  return (
    <section className={`relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24 ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,rgba(159,232,112,0.18),transparent)]" />
      <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-primary/8 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <div className={cn("landing-hero-item mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-primary", glassSubtle("border-primary/20 bg-primary/10"))}>
            Painel do criador · taxa de 4%
          </div>

          <h1 className="landing-hero-item max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Venda infoprodutos com um painel{" "}
            <span className="text-primary">que parece premium</span>
          </h1>

          <p className="landing-hero-item mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
            Dashboard, checkout, marketplace e saques Pix no mesmo lugar. Sem mensalidade,
            com métricas reais e recebimento em poucos dias.
          </p>

          <div className="landing-hero-item mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/auth"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Criar conta gratuita
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#produto"
              className={cn("inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold text-foreground transition-colors hover:bg-white/50 dark:hover:bg-white/10", glassPanel())}
            >
              <Play className="size-4 text-primary" />
              Ver o painel
            </a>
          </div>

          <div className="landing-hero-item mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-8">
            {[
              { value: "4%", label: "por venda" },
              { value: "R$ 0", label: "mensalidade" },
              { value: "Pix", label: "saque rápido" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xl font-semibold tracking-tight">{item.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="landing-hero-visual relative">
          <div className="absolute -inset-6 rounded-[2rem] bg-primary/10 blur-3xl" />
          <BrowserMockup
            imageSrc="/visao-geral.png"
            imageAlt="Visão geral do dashboard Sellfy"
            priority
          />
          <div className={cn("landing-hero-float absolute -bottom-5 -left-4 z-20 hidden rounded-2xl p-4 sm:block", glassPanel())}>
            <p className="text-xs text-muted-foreground">Saldo disponível</p>
            <p className="mt-1 text-lg font-semibold text-primary">R$ 349,86</p>
          </div>
        </div>
      </div>
    </section>
  );
}
