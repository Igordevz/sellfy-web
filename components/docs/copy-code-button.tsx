"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded text-[#A0A0A0] opacity-0 group-hover:opacity-100 hover:text-[#FFC799] transition-opacity"
      aria-label="Copiar código"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  )
}
