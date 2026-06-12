"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { DocsAuthProvider } from "./docs-auth-context"
import { DocsAuthBar } from "./docs-auth-bar"
import { DocsSidebar } from "./docs-sidebar"
import { DocsMobileNav } from "./docs-mobile-nav"

export function DocsShell({ children }: { children: React.ReactNode }) {
  return (
    <DocsAuthProvider>
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-50 border-b border-border bg-background shrink-0">
          <div className="h-12 px-4 sm:px-6 flex items-center justify-between max-w-6xl mx-auto w-full">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard?section=integracoes"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="size-4" />
              </Link>
              <span className="text-sm text-foreground">SellFy API</span>
            </div>
            <Link
              href="/dashboard?section=integracoes"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              API Key
            </Link>
          </div>
        </header>

        <div className="flex flex-1 min-h-0 max-w-6xl mx-auto w-full">
          <DocsSidebar className="hidden lg:block" />

          <div className="flex-1 min-w-0 flex flex-col">
            <DocsMobileNav />
            <DocsAuthBar />
            <div className="flex-1 overflow-y-auto">{children}</div>
          </div>
        </div>
      </div>
    </DocsAuthProvider>
  )
}
