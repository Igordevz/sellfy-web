import { X, Check } from "lucide-react";

interface Platform {
  name: string;
  tax: string;
  monthlyFee: string;
  startupFee: string;
  receiptDays: string;
  support: string;
  integrations: string;
  exclusivity: boolean;
  recommended: boolean;
}

interface PlatformComparisonProps {
  platforms: Platform[];
  className?: string;
}

export default function PlatformComparison({ platforms, className }: PlatformComparisonProps) {
  return (
    <section id="comparador" className={`py-20 sm:py-28 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            Compare e economize
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Veja como a Sellfy se compara às principais plataformas do mercado.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Plataforma
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Taxa por venda
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Mensalidade
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Taxa de adesão
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Recebimento
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Suporte
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Integrações
                </th>
                <th className="text-center py-4 px-5 text-sm font-semibold text-muted-foreground">
                  Exclusividade
                </th>
              </tr>
            </thead>
            <tbody>
              {platforms.map((p) => (
                <tr
                  key={p.name}
                  className={`border-b border-border transition-colors ${
                    p.recommended ? "bg-primary/5" : "hover:bg-secondary/50"
                  }`}
                >
                  <td className="py-5 px-5">
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-semibold ${p.recommended ? "text-primary-foreground" : "text-foreground"}`}>{p.name}</span>
                      {p.recommended && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary-foreground bg-primary px-2 py-0.5 rounded-full">
                          Melhor
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={`text-center py-5 px-5 text-sm font-semibold ${
                    p.recommended ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    {p.tax}
                  </td>
                  <td className="text-center py-5 px-5 text-sm text-muted-foreground">
                    {p.monthlyFee}
                  </td>
                  <td className="text-center py-5 px-5 text-sm text-muted-foreground">
                    {p.startupFee}
                  </td>
                  <td className="text-center py-5 px-5 text-sm text-muted-foreground">
                    {p.receiptDays}
                  </td>
                  <td className="text-center py-5 px-5 text-sm text-muted-foreground">
                    {p.support}
                  </td>
                  <td className="text-center py-5 px-5 text-sm text-muted-foreground">
                    {p.integrations}
                  </td>
                  <td className="text-center py-5 px-5">
                    {p.exclusivity ? (
                      <X className="w-4 h-4 text-destructive mx-auto" />
                    ) : (
                      <Check className="w-4 h-4 text-primary mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 p-5 rounded-2xl bg-primary/5 border border-primary/20 text-center">
          <p className="text-sm text-muted-foreground">
            Em uma venda de <strong className="text-foreground">R$ 100</strong>:
            {" "}
            <span className="text-primary-foreground font-semibold">Sellfy: R$ 4,00</span>
            {" | "}
            Hotmart: R$ 11,40
            {" | "}
            Eduzz: R$ 10,50
            {" | "}
            Kiwify: R$ 8,00
          </p>
        </div>
      </div>
    </section>
  );
}
