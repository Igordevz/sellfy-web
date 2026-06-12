"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

interface DocsAuthContextValue {
  apiKey: string
  setApiKey: (v: string) => void
  jwtToken: string
  setJwtToken: (v: string) => void
}

const DocsAuthContext = createContext<DocsAuthContextValue | null>(null)

const API_KEY_STORAGE = "sellfy-docs-api-key"
const JWT_STORAGE = "sellfy-docs-jwt"

export function DocsAuthProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKeyState] = useState("")
  const [jwtToken, setJwtTokenState] = useState("")

  useEffect(() => {
    setApiKeyState(localStorage.getItem(API_KEY_STORAGE) || "")
    setJwtTokenState(localStorage.getItem(JWT_STORAGE) || "")
  }, [])

  const setApiKey = (v: string) => {
    setApiKeyState(v)
    localStorage.setItem(API_KEY_STORAGE, v)
  }

  const setJwtToken = (v: string) => {
    setJwtTokenState(v)
    localStorage.setItem(JWT_STORAGE, v)
  }

  return (
    <DocsAuthContext.Provider value={{ apiKey, setApiKey, jwtToken, setJwtToken }}>
      {children}
    </DocsAuthContext.Provider>
  )
}

export function useDocsAuth() {
  const ctx = useContext(DocsAuthContext)
  if (!ctx) throw new Error("useDocsAuth must be used within DocsAuthProvider")
  return ctx
}
