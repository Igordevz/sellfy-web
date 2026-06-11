import { cn } from "@/lib/utils"

interface BrandIconProps {
  className?: string
}

export function MetaIcon({ className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.102 1.927 1.283 0 2.733-.917 4.47-2.65 1.737 1.733 3.187 2.65 4.47 2.65 1.283 0 2.305-.768 3.1-1.927a5.12 5.12 0 0 0 .372-.761 6.624 6.624 0 0 0 .266-.86c.139-.604.209-1.267.209-1.973 0-2.566-.704-5.24-2.044-7.306C20.768 5.31 19.053 4.03 17.085 4.03c-1.28 0-2.733.917-4.47 2.65C10.878 4.947 9.425 4.03 8.145 4.03h-.23z" />
    </svg>
  )
}

export function DiscordIcon({ className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

export function WebhookIcon({ className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 3v4" />
      <path d="M6.5 7.5 10 11" />
      <path d="m14 11 3.5-3.5" />
      <path d="M4 14h4" />
      <path d="M16 14h4" />
      <circle cx="12" cy="17" r="4" />
      <path d="M12 15v4" />
    </svg>
  )
}

export function ApiKeyIcon({ className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="7.5" cy="15.5" r="4.5" />
      <path d="m13.5 10.5 6-6" />
      <path d="m16 5 3 3" />
      <path d="M9 15.5h.01" />
    </svg>
  )
}

const INTEGRATION_STYLES = {
  meta: {
    bg: "bg-[#0081FB]/10",
    icon: "text-[#0081FB]",
    ring: "ring-[#0081FB]/20",
    dot: "bg-[#0081FB]",
  },
  discord: {
    bg: "bg-[#5865F2]/10",
    icon: "text-[#5865F2]",
    ring: "ring-[#5865F2]/20",
    dot: "bg-[#5865F2]",
  },
  webhook: {
    bg: "bg-violet-500/10",
    icon: "text-violet-500",
    ring: "ring-violet-500/20",
    dot: "bg-violet-500",
  },
  api: {
    bg: "bg-amber-500/10",
    icon: "text-amber-500",
    ring: "ring-amber-500/20",
    dot: "bg-amber-500",
  },
} as const

type IntegrationVariant = keyof typeof INTEGRATION_STYLES

export function IntegrationIconBadge({
  variant,
  children,
  active,
}: {
  variant: IntegrationVariant
  children: React.ReactNode
  active?: boolean
}) {
  const style = INTEGRATION_STYLES[variant]
  return (
    <span
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center rounded-xl transition-shadow",
        style.bg,
        active && `ring-2 ${style.ring}`,
      )}
    >
      <span className={cn("size-5", style.icon)}>{children}</span>
      {active && (
        <span
          className={cn(
            "absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-background",
            style.dot,
          )}
        />
      )}
    </span>
  )
}

export function MethodBadge({ method }: { method: "GET" | "POST" | "PATCH" }) {
  const colors = {
    GET: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    POST: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    PATCH: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  }
  return (
    <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide", colors[method])}>
      {method}
    </span>
  )
}
