import type { ComponentType } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function DocCard({
  icon: Icon,
  title,
  description,
  href,
  className,
}: {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  href?: string
  className?: string
}) {
  const inner = (
    <>
      <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary shrink-0">
        <Icon className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground tracking-tight">{title}</p>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{description}</p>
      </div>
    </>
  )

  const base = cn(
    "flex gap-3.5 p-4 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm",
    "transition-all duration-200 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5",
    href && "hover:bg-card",
    className,
  )

  if (href) {
    return (
      <Link href={href} className={base}>
        {inner}
      </Link>
    )
  }

  return <div className={base}>{inner}</div>
}
