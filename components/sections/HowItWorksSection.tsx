import { UserPlus, PackageOpen, ShoppingCart, Banknote } from "lucide-react";

interface Step {
  id: number;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
}

interface HowItWorksSectionProps {
  className?: string;
}

export default function HowItWorksSection({ className }: HowItWorksSectionProps) {
  const steps: Step[] = [
    {
      id: 1,
      icon: UserPlus,
      title: "Crie sua conta",
      description: "Cadastro gratuito em menos de 2 minutos",
    },
    {
      id: 2,
      icon: PackageOpen,
      title: "Adicione produtos",
      description: "Infoprodutos com preços, descontos e cupons",
    },
    {
      id: 3,
      icon: ShoppingCart,
      title: "Compartilhe seu checkout",
      description: "Checkout personalizado com link direto",
    },
    {
      id: 4,
      icon: Banknote,
      title: "Receba em 1-2 dias",
      description: "Pagamentos transferidos rapidamente",
    },
  ];

  return (
    <section className={`py-20 sm:py-28 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            Como funciona
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Vender seus infoprodutos nunca foi tão simples.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.id}
              className="flex flex-col items-center gap-4 p-6 text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <step.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground tracking-tight">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}