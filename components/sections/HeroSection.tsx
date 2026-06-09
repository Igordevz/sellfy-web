import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface HeroSectionProps {
  className?: string;
}

export default function HeroSection({ className }: HeroSectionProps) {
  return (
    <section className={`relative pt-28 pb-20 sm:pt-36 sm:pb-32 overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-20%,rgba(159,232,112,0.15),transparent)] pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-foreground leading-[.85] tracking-tight mb-6 max-w-4xl mx-auto">
          Venda como nunca.
          <br />
          <span className="text-primary">Pague apenas 4%</span>
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          A plataforma de infoprodutos com a menor taxa do mercado. Dashboard completo, checkout customizável e recebimento em 1-2 dias.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            href="/auth"
            className="h-12 px-8 rounded-full bg-primary text-primary-foreground font-semibold text-base hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 inline-flex items-center gap-2"
          >
            Criar conta gratuita
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
