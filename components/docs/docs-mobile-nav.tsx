"use client"

import { useState } from "react"
import { Menu, X } from "lucide-react"
import { DocsSidebar } from "./docs-sidebar"

export function DocsMobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="lg:hidden border-b border-border px-4 py-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <Menu className="size-3.5" />
          Menu
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative ml-auto w-56 h-full bg-background border-l border-border flex flex-col">
            <div className="flex items-center justify-between px-4 h-12 border-b border-border">
              <span className="text-sm">Navegação</span>
              <button type="button" onClick={() => setOpen(false)} className="text-muted-foreground">
                <X className="size-4" />
              </button>
            </div>
            <DocsSidebar className="w-full border-r-0 flex-1" />
          </div>
        </div>
      )}
    </>
  )
}
