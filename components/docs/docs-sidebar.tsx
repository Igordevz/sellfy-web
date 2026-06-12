"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { DOC_ENDPOINTS, DOC_GROUPS } from "@/lib/docs-data"
import { MethodBadge } from "./method-badge"

const INTRO_LINKS = [
  { id: "intro", label: "Introdução" },
  { id: "autenticacao", label: "Autenticação" },
  { id: "webhooks", label: "Webhooks" },
] as const

const SECTION_IDS = [
  "intro",
  "autenticacao",
  ...DOC_ENDPOINTS.map((e) => e.id),
  "webhooks",
]

function NavLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: ReactNode
}) {
  return (
    <a
      href={href}
      className={cn(
        "flex items-center gap-2 py-1 text-[13px] transition-colors",
        active ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </a>
  )
}

export function DocsSidebar({ className }: { className?: string }) {
  const [activeId, setActiveId] = useState("intro")

  useEffect(() => {
    const observers: IntersectionObserver[] = []

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      const observer = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveId(id) },
        { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
      )
      observer.observe(el)
      observers.push(observer)
    })

    const onHash = () => {
      const hash = window.location.hash.replace("#", "")
      if (hash && SECTION_IDS.includes(hash)) setActiveId(hash)
    }
    window.addEventListener("hashchange", onHash)
    onHash()

    return () => {
      observers.forEach((o) => o.disconnect())
      window.removeEventListener("hashchange", onHash)
    }
  }, [])

  return (
    <aside className={cn("w-52 shrink-0 border-r border-border", className)}>
      <nav className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto py-8 px-5 space-y-8">
        <div>
          <p className="text-[11px] text-muted-foreground mb-2">Introdução</p>
          <div className="space-y-1 pl-0">
            {INTRO_LINKS.map((link) => (
              <NavLink key={link.id} href={`#${link.id}`} active={activeId === link.id}>
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        {DOC_GROUPS.map((group) => (
          <div key={group.id}>
            <p className="text-[11px] text-muted-foreground mb-2">{group.label}</p>
            <div className="space-y-1">
              {DOC_ENDPOINTS.filter((e) => e.group === group.id).map((ep) => (
                <NavLink key={ep.id} href={`#${ep.id}`} active={activeId === ep.id}>
                  <MethodBadge method={ep.method} size="xs" />
                  <span className="truncate">{ep.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}

        <Link
          href="/dashboard?section=integracoes"
          className="block text-[13px] text-muted-foreground hover:text-foreground pt-4 border-t border-border"
        >
          Gerar API Key →
        </Link>
      </nav>
    </aside>
  )
}
