"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { api } from "@/lib/api";
import { setToken as setTokenStore } from "@/lib/token-store";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BFF_URL = "";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setTokenAndStore = useCallback((newToken: string | null) => {
    setToken(newToken);
    setTokenStore(newToken);
  }, []);

  const clearAuth = useCallback(async () => {
    await fetch(`${BFF_URL}/api/auth/logout`, { method: "POST" }).catch(() => {});
    setUser(null);
    setTokenAndStore(null);
  }, [setTokenAndStore]);

  useEffect(() => {
    fetch(`${BFF_URL}/api/auth/me`)
      .then((res) => {
        if (!res.ok) throw new Error("Not authenticated");
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        setTokenAndStore(null);
        return fetch(`${BFF_URL}/api/auth/refresh`, { method: "POST" });
      })
      .then((res) => {
        if (!res.ok) throw new Error("Refresh failed");
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        setTokenAndStore(data.token);
      })
      .catch(() => {
        setUser(null);
        setTokenAndStore(null);
      })
      .finally(() => setIsLoading(false));
  }, [setTokenAndStore]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ user: User; token: string }>("/auth/login", { email, password });
    setTokenAndStore(res.token);
    setUser(res.user);
  }, [setTokenAndStore]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const res = await api.post<{ user: User; token: string }>("/auth/register", { fullName, email, password });
    setTokenAndStore(res.token);
    setUser(res.user);
  }, [setTokenAndStore]);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${BFF_URL}/api/auth/refresh`, { method: "POST" });
      if (!res.ok) throw new Error("Refresh failed");
      const data = await res.json();
      setUser(data.user);
      setTokenAndStore(data.token);
    } catch {
      setUser(null);
      setTokenAndStore(null);
    } finally {
      setIsLoading(false);
    }
  }, [setTokenAndStore]);

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
