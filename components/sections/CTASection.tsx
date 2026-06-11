import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

interface CTASectionProps {
  className?: string;
}

export default function CTASection({ className }: CTASectionProps) {
  return (
    <section id="cta" data-landing-reveal className={`py-20 sm:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className={cn("relative overflow-hidden rounded-3xl border-primary/20 px-8 py-12 sm:px-12 sm:py-16", glassPanel("border-primary/25"))}>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(159,232,112,0.18),transparent_55%)]" />
          <div className="relative max-w-2xl">
            <p className="mb-3 text-sm font-medium text-primary">Comece hoje</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Menos taxa. Mais controle. Painel completo.
            </h2>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              Crie sua conta gratuita e use o mesmo dashboard que você viu nos prints —
              visão geral, saques Pix e marketplace incluídos.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/auth"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Criar conta gratuita
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/auth"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Já tenho conta →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
