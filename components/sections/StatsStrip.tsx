import { Banknote, Percent, Sparkles, Zap } from "lucide-react";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

const stats = [
  { icon: Percent, label: "Taxa por venda", value: "4%" },
  { icon: Banknote, label: "Mensalidade", value: "R$ 0" },
  { icon: Zap, label: "Recebimento", value: "1–2 dias" },
  { icon: Sparkles, label: "Pagamentos", value: "Pix e cartão" },
];

export default function StatsStrip() {
  return (
    <section data-landing-reveal className="py-1">
      <div
        data-landing-stagger
        className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:px-6 md:grid-cols-4 lg:px-8"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            data-landing-stagger-item
            className={cn("flex flex-col gap-2 rounded-2xl px-5 py-6 sm:px-8 sm:py-7", glassPanel())}
          >
            <stat.icon className="size-4 text-primary" />
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
