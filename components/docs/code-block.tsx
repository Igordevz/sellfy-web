import { cn } from "@/lib/utils"
import { highlightCode } from "@/lib/highlight-code"
import { CopyCodeButton } from "./copy-code-button"

export async function CodeBlock({
  code,
  language = "text",
  className,
}: {
  code: string
  language?: string
  className?: string
}) {
  const html = await highlightCode(code, language)

  return (
    <div
      className={cn(
        "group relative rounded-lg overflow-hidden border border-[#282828] bg-[#101010]",
        className,
      )}
    >
      <CopyCodeButton code={code} />
      <div
        className="docs-shiki [&_pre.shiki]:!m-0 [&_pre.shiki]:!bg-transparent [&_pre.shiki]:!p-4 [&_pre.shiki]:!pr-10 [&_pre.shiki]:overflow-x-auto [&_pre.shiki]:text-[13px] [&_pre.shiki]:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
