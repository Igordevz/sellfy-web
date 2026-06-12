"use client"

import { useState, useMemo } from "react"
import { Play, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { API_BASE, type DocEndpoint } from "@/lib/docs-data"
import { useDocsAuth } from "./docs-auth-context"
import { cn } from "@/lib/utils"

function buildUrl(
  path: string,
  pathValues: Record<string, string>,
  queryValues: Record<string, string>,
) {
  let resolved = path
  for (const [key, value] of Object.entries(pathValues)) {
    resolved = resolved.replace(`:${key}`, encodeURIComponent(value))
  }
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(queryValues)) {
    if (value.trim()) params.set(key, value.trim())
  }
  const qs = params.toString()
  return `${API_BASE}${resolved}${qs ? `?${qs}` : ""}`
}

export function ApiTryIt({ endpoint }: { endpoint: DocEndpoint }) {
  const { apiKey, jwtToken } = useDocsAuth()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<number | null>(null)
  const [responseBody, setResponseBody] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  const [pathValues, setPathValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (endpoint.pathParams || []).map((p) => [p.name, p.example || ""]),
    ),
  )
  const [queryValues, setQueryValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (endpoint.queryParams || []).map((p) => [p.name, p.example || ""]),
    ),
  )
  const [body, setBody] = useState(endpoint.body || "")

  const auth = endpoint.auth ?? "api-key"
  const canSend = useMemo(() => {
    if (auth === "none") return true
    if (auth === "jwt") return !!jwtToken.trim()
    return !!apiKey.trim()
  }, [auth, apiKey, jwtToken])

  const send = async () => {
    setLoading(true)
    setError(null)
    setStatus(null)
    setResponseBody("")

    try {
      const url = buildUrl(endpoint.path, pathValues, queryValues)
      const headers: Record<string, string> = {
        Accept: "application/json",
      }

      if (auth === "api-key" && apiKey.trim()) {
        headers["X-Sellfy-Api-Key"] = apiKey.trim()
      }
      if (auth === "jwt" && jwtToken.trim()) {
        headers.Authorization = `Bearer ${jwtToken.trim()}`
      }

      const init: RequestInit = { method: endpoint.method, headers }

      if (endpoint.method !== "GET" && endpoint.method !== "DELETE" && body.trim()) {
        headers["Content-Type"] = "application/json"
        try {
          init.body = JSON.stringify(JSON.parse(body))
        } catch {
          setError("JSON do body inválido")
          setLoading(false)
          return
        }
      }

      const res = await fetch(url, init)
      setStatus(res.status)
      const text = await res.text()
      try {
        setResponseBody(JSON.stringify(JSON.parse(text), null, 2))
      } catch {
        setResponseBody(text || "(vazio)")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro na requisição")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-4 rounded-lg border border-border overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-muted/30 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-mono font-semibold text-muted-foreground uppercase">
            {endpoint.method}
          </span>
          <code className="text-xs font-mono text-foreground truncate">
            {endpoint.path}
          </code>
        </div>
        <Button
          type="button"
          size="sm"
          className="h-7 text-xs shrink-0 gap-1.5"
          onClick={() => {
            if (!open) setOpen(true)
            else void send()
          }}
          disabled={loading || (open && !canSend)}
        >
          {loading ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <Play className="size-3" />
          )}
          {open ? "Enviar" : "Testar"}
        </Button>
      </div>

      {open && (
        <div className="p-3 space-y-3 bg-[#101010] border-t border-[#282828]">
          {auth === "jwt" && (
            <p className="text-[11px] text-[#A0A0A0]">
              Este endpoint usa JWT. Cole seu token Bearer no campo acima da página.
            </p>
          )}
          {auth === "api-key" && (
            <p className="text-[11px] text-[#A0A0A0]">
              Usa a API Key configurada acima (<code className="text-[#FFC799]">X-Sellfy-Api-Key</code>).
            </p>
          )}
          {auth === "none" && (
            <p className="text-[11px] text-[#A0A0A0]">Endpoint público — sem autenticação.</p>
          )}

          {endpoint.pathParams && endpoint.pathParams.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {endpoint.pathParams.map((p) => (
                <label key={p.name} className="block">
                  <span className="text-[10px] text-[#A0A0A0]">{p.name}</span>
                  <input
                    value={pathValues[p.name] || ""}
                    onChange={(e) =>
                      setPathValues((s) => ({ ...s, [p.name]: e.target.value }))
                    }
                    className="mt-0.5 w-full h-8 px-2 rounded bg-[#1C1C1C] border border-[#282828] text-xs font-mono text-white"
                    placeholder={p.example}
                  />
                </label>
              ))}
            </div>
          )}

          {endpoint.queryParams && endpoint.queryParams.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-3">
              {endpoint.queryParams.map((p) => (
                <label key={p.name} className="block">
                  <span className="text-[10px] text-[#A0A0A0]">{p.name}</span>
                  <input
                    value={queryValues[p.name] || ""}
                    onChange={(e) =>
                      setQueryValues((s) => ({ ...s, [p.name]: e.target.value }))
                    }
                    className="mt-0.5 w-full h-8 px-2 rounded bg-[#1C1C1C] border border-[#282828] text-xs font-mono text-white"
                    placeholder={p.example}
                  />
                </label>
              ))}
            </div>
          )}

          {endpoint.body && endpoint.method !== "GET" && (
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full rounded bg-[#1C1C1C] border border-[#282828] p-3 text-xs font-mono text-[#e8f5d6] resize-y min-h-[120px]"
            />
          )}

          {!canSend && auth !== "none" && (
            <p className="text-xs text-amber-500">
              {auth === "jwt"
                ? "Informe o JWT Bearer no topo da página."
                : "Informe sua API Key no topo da página."}
            </p>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}

          {(status !== null || responseBody) && (
            <div className="rounded border border-[#282828] overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[#282828] bg-[#1C1C1C]">
                <span className="text-[10px] text-[#A0A0A0]">Response</span>
                {status !== null && (
                  <span
                    className={cn(
                      "text-[10px] font-mono font-semibold",
                      status >= 200 && status < 300 ? "text-emerald-400" : "text-red-400",
                    )}
                  >
                    {status}
                  </span>
                )}
              </div>
              <pre className="p-3 overflow-x-auto text-xs font-mono text-[#e8f5d6] max-h-64">
                {responseBody}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
