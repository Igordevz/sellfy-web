import { cn } from "@/lib/utils"

const COLORS: Record<string, string> = {
  GET: "text-emerald-600 dark:text-emerald-400",
  POST: "text-blue-600 dark:text-blue-400",
  PATCH: "text-violet-600 dark:text-violet-400",
  DELETE: "text-red-600 dark:text-red-400",
}

export function MethodBadge({ method, size = "sm" }: { method: string; size?: "sm" | "xs" }) {
  return (
    <span
      className={cn(
        "font-mono font-semibold shrink-0",
        size === "xs" ? "text-[10px]" : "text-xs",
        COLORS[method] || "text-muted-foreground",
      )}
    >
      {method}
    </span>
  )
}
