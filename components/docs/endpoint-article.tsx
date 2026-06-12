import { CodeBlock } from "./code-block"
import { ApiTryIt } from "./api-try-it"
import { MethodBadge } from "./method-badge"
import type { DocEndpoint } from "@/lib/docs-data"

export async function EndpointArticle({ endpoint }: { endpoint: DocEndpoint }) {
  return (
    <article id={endpoint.id} className="scroll-mt-28 lg:scroll-mt-36">
      <div className="flex items-baseline gap-2 flex-wrap">
        <MethodBadge method={endpoint.method} />
        <code className="text-sm font-mono text-foreground">{endpoint.path}</code>
      </div>
      <h3 className="mt-1.5 text-sm font-medium text-foreground">{endpoint.label}</h3>
      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{endpoint.description}</p>
      {endpoint.note && (
        <p className="mt-2 text-xs text-muted-foreground border-l-2 border-primary/40 pl-3">
          {endpoint.note}
        </p>
      )}

      <ApiTryIt endpoint={endpoint} />

      <div className="mt-4 space-y-3">
        {endpoint.body && (
          <div>
            <p className="text-[11px] text-muted-foreground mb-1.5">Exemplo de request</p>
            <CodeBlock language="json" code={endpoint.body} />
          </div>
        )}
        <div>
          <p className="text-[11px] text-muted-foreground mb-1.5">Exemplo de response</p>
          <CodeBlock language="json" code={endpoint.response} />
        </div>
      </div>
    </article>
  )
}
