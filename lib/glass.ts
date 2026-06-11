import { cn } from "@/lib/utils";

/** Painel glass principal — cards, modais, mockups */
export function glassPanel(className?: string) {
  return cn(
    "border backdrop-blur-2xl backdrop-saturate-150",
    "bg-white/55 border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.1)]",
    "dark:bg-card/30 dark:border-white/[0.1] dark:shadow-[0_8px_40px_rgba(0,0,0,0.4)]",
    className,
  );
}

/** Glass sutil — header, badges, chips */
export function glassSubtle(className?: string) {
  return cn(
    "border backdrop-blur-xl backdrop-saturate-150",
    "bg-white/40 border-white/25",
    "dark:bg-white/[0.05] dark:border-white/[0.08]",
    className,
  );
}

/** Glass para barras fixas (nav) */
export function glassBar(className?: string) {
  return cn(
    "border-b backdrop-blur-2xl backdrop-saturate-150",
    "bg-white/45 border-white/20",
    "dark:bg-background/40 dark:border-white/[0.06]",
    className,
  );
}
