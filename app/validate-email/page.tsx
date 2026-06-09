"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ValidateEmailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const email = user?.email || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/validate-user", { email, code });
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || "Código inválido");
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    setError("");
    try {
      await api.post("/auth/send-validation-code", { email });
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || "Erro ao reenviar código");
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-3xl p-8 sm:p-10 text-center">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight mb-2">Email Verificado!</h1>
            <p className="text-sm text-muted-foreground">Redirecionando para o dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-3xl p-8 sm:p-10">
          <div className="flex flex-col items-center mb-8">
            <Image
            src="/logo-bigger.png"
            alt="Sellfy"
            width={56}
            height={56}
            className="w-14 h-14 mb-4"
          />
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Verificar Email</h1>
            <p className="text-sm text-muted-foreground mt-1 text-center">
              Enviamos um código de verificação para <strong className="text-foreground">{email}</strong>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Código de verificação</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="000000"
                required
                maxLength={6}
                className="w-full h-11 px-4 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 text-center text-lg tracking-[0.5em]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verificar"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={resendCode}
              className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Reenviar código
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Ir para o dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
