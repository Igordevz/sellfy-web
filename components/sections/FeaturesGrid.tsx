import {
  BarChart3,
  Package,
  ShoppingBag,
  ShoppingCart,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

const iconMap = {
  chart: BarChart3,
  package: Package,
  cart: ShoppingCart,
  wallet: Wallet,
  marketplace: ShoppingBag,
} as const;

interface Feature {
  icon: keyof typeof iconMap;
  title: string;
  description: string;
  isNew?: boolean;
}

interface FeaturesGridProps {
  features: Feature[];
  className?: string;
}

export default function FeaturesGrid({ features, className }: FeaturesGridProps) {
  return (
    <section id="recursos" data-landing-reveal className={`py-20 sm:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-medium text-primary">Recursos</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Do primeiro produto ao saque na conta
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Tudo o que aparece na sidebar do painel — pensado para quem vende digital.
          </p>
        </div>

        <div data-landing-stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = iconMap[feature.icon];
            return (
              <div
                key={feature.title}
                data-landing-stagger-item
                className={cn("rounded-2xl p-6 transition-colors hover:border-primary/30", glassPanel("hover:bg-white/65 dark:hover:bg-card/40"))}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/12">
                    <Icon className="size-5 text-primary" />
                  </div>
                  {feature.isNew ? (
                    <Badge className="bg-primary text-primary-foreground hover:bg-primary">
                      Novo
                    </Badge>
                  ) : null}
                </div>
                <h3 className="text-base font-semibold tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
