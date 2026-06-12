import Link from "next/link"
import { CodeBlock } from "@/components/docs/code-block"
import { EndpointArticle } from "@/components/docs/endpoint-article"
import { DocsShell } from "@/components/docs/docs-shell"
import { API_BASE, DOC_ENDPOINTS, DOC_GROUPS, WEBHOOK_EVENTS } from "@/lib/docs-data"

export default function DocsPage() {
  return (
    <DocsShell>
      <div className="max-w-2xl mx-auto w-full px-5 sm:px-8 py-10 sm:py-12">
        <section id="intro" className="scroll-mt-36 mb-14">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Documentação da API
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Referência REST da SellFy. Configure sua API Key acima e use <strong className="text-foreground font-medium">Testar</strong> em cada endpoint.
          </p>
          <div className="mt-5">
            <CodeBlock
              language="typescript"
              code={`const res = await fetch("${API_BASE}/products", {
  headers: { "X-Sellfy-Api-Key": process.env.SELLFY_API_KEY },
})
const { data } = await res.json()`}
            />
          </div>
        </section>

        <section id="autenticacao" className="scroll-mt-36 mb-14">
          <h2 className="text-base font-semibold text-foreground">Autenticação</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            A maioria dos endpoints usa <code className="text-xs font-mono text-foreground">X-Sellfy-Api-Key</code>.
            Modelos de checkout usam JWT (login no dashboard). Limite: 60 req/min.
          </p>
          <p className="mt-2 text-xs font-mono text-muted-foreground">{API_BASE}</p>
          <div className="mt-4">
            <CodeBlock
              language="bash"
              code={`curl ${API_BASE}/products \\
  -H "X-Sellfy-Api-Key: sk_live_sua_chave_aqui"`}
            />
          </div>
        </section>

        {DOC_GROUPS.map((group) => {
          const items = DOC_ENDPOINTS.filter((e) => e.group === group.id)
          return (
            <section key={group.id} className="mb-14">
              <h2 className="text-base font-semibold text-foreground mb-8">{group.label}</h2>
              <div className="space-y-12">
                {items.map((ep) => (
                  <EndpointArticle key={ep.id} endpoint={ep} />
                ))}
              </div>
            </section>
          )
        })}

        <section id="webhooks" className="scroll-mt-36 pb-8">
          <h2 className="text-base font-semibold text-foreground">Webhooks</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Configure em Integrações. Assinatura HMAC em{" "}
            <code className="text-xs font-mono text-foreground">X-Sellfy-Signature</code>.
          </p>
          <div className="mt-4">
            <CodeBlock
              language="javascript"
              code={`const expected = crypto
  .createHmac("sha256", webhookSecret)
  .update(rawBody)
  .digest("hex")`}
            />
          </div>
          <ul className="mt-8 space-y-2">
            {WEBHOOK_EVENTS.map((ev) => (
              <li key={ev.event} className="flex gap-3 text-sm">
                <code className="font-mono text-xs text-foreground shrink-0 w-36">{ev.event}</code>
                <span className="text-muted-foreground">{ev.description}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="pt-8 border-t border-border">
          <Link href="/dashboard?section=integracoes" className="text-xs text-muted-foreground hover:text-foreground">
            Integrações →
          </Link>
        </footer>
      </div>
    </DocsShell>
  )
}
