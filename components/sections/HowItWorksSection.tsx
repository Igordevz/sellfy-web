import { Banknote, PackageOpen, ShoppingCart, UserPlus } from "lucide-react";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

const steps = [
  {
    id: 1,
    icon: UserPlus,
    title: "Crie sua conta",
    description: "Cadastro gratuito em poucos minutos, sem cartão.",
  },
  {
    id: 2,
    icon: PackageOpen,
    title: "Publique produtos",
    description: "Cadastre infoprodutos, preços, descontos e cupons.",
  },
  {
    id: 3,
    icon: ShoppingCart,
    title: "Venda no checkout",
    description: "Compartilhe seu link com checkout personalizado.",
  },
  {
    id: 4,
    icon: Banknote,
    title: "Receba via Pix",
    description: "Acompanhe vendas e saque o saldo para sua chave.",
  },
];

interface HowItWorksSectionProps {
  className?: string;
}

export default function HowItWorksSection({ className }: HowItWorksSectionProps) {
  return (
    <section id="como-funciona" data-landing-reveal className={`border-y border-border bg-card/30 py-20 sm:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-medium text-primary">Como funciona</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Quatro passos para começar a vender
          </h2>
        </div>

        <div data-landing-stagger className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.id}
              data-landing-stagger-item
              className={cn("relative rounded-2xl p-6", glassPanel())}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/12">
                  <step.icon className="size-5 text-primary" />
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  0{step.id}
                </span>
              </div>
              <h3 className="text-base font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
