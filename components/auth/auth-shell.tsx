"use client";

import { useLayoutEffect, type ReactNode } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthRetroBackground } from "./auth-retro-background";
import { MoneyBurst } from "./money-burst";

interface AuthShellProps {
  children: ReactNode;
  className?: string;
  celebrate?: boolean;
}

export function AuthShell({ children, className, celebrate = false }: AuthShellProps) {
  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-auth-card]", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.1,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div
      className={cn(
        "relative min-h-screen overflow-hidden",
        "bg-gradient-to-b from-white via-[#9FE870] to-[#2F5711]",
        "dark:from-[#020202] dark:via-[#010301] dark:to-[#050805]",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 opacity-50",
          "bg-[radial-gradient(rgba(14,15,12,0.16)_1px,transparent_1px)]",
          "dark:bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)]",
        )}
        style={{ backgroundSize: "24px 24px" }}
      />

      <AuthRetroBackground />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="px-6 pt-6 sm:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Voltar ao site
          </Link>
        </div>

        <div className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
          <MoneyBurst active={celebrate} />
          <div data-auth-card className="relative z-10 w-full max-w-[420px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
