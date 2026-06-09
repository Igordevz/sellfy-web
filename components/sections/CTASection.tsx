import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CTASectionProps {
  className?: string;
}

export default function CTASection({ className }: CTASectionProps) {
  return (
    <section id="cta" className={`py-20 sm:py-28 ${className}`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="p-10 sm:p-14 rounded-3xl border border-border bg-card">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            Comece a vender com apenas 4% de taxa
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto leading-relaxed">
            Crie sua conta gratuita. Sem mensalidade, sem taxas escondidas.
          </p>

          <Link
            href="/auth"
            className="h-12 px-8 rounded-full bg-primary text-primary-foreground font-semibold text-base hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 inline-flex items-center gap-2"
          >
            Criar conta gratuita
            <ArrowRight className="w-5 h-5" />
          </Link>

          <p className="mt-6 text-sm text-muted-foreground">
            Já tem uma conta?{" "}
            <a href="/auth" className="font-semibold text-primary-foreground hover:underline">
              Faça login
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}