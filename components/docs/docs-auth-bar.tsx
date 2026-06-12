"use client"

import { useDocsAuth } from "./docs-auth-context"

export function DocsAuthBar() {
  const { apiKey, setApiKey, jwtToken, setJwtToken } = useDocsAuth()

  return (
    <div className="sticky top-12 z-40 border-b border-border bg-background/95 backdrop-blur-sm px-5 sm:px-8 py-3">
      <div className="max-w-2xl mx-auto grid gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
            API Key
          </span>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk_live_..."
            className="mt-0.5 w-full h-8 px-2.5 rounded-md border border-border bg-muted/30 text-xs font-mono"
            autoComplete="off"
          />
        </label>
        <label className="block">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
            JWT Bearer <span className="normal-case">(modelos)</span>
          </span>
          <input
            type="password"
            value={jwtToken}
            onChange={(e) => setJwtToken(e.target.value)}
            placeholder="eyJhbG..."
            className="mt-0.5 w-full h-8 px-2.5 rounded-md border border-border bg-muted/30 text-xs font-mono"
            autoComplete="off"
          />
        </label>
      </div>
    </div>
  )
}
