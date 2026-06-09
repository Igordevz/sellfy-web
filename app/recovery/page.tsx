"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function RecoveryPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/recovery-password", { email });
      setSent(true);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || "Erro ao enviar código");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-3xl p-8 sm:p-10 text-center">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight mb-2">Código Enviado!</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Enviamos um código de recuperação para <strong className="text-foreground">{email}</strong>
            </p>
            <Link
              href="/reset-password"
              className="inline-flex items-center justify-center w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Redefinir senha
            </Link>
            <button
              onClick={() => setSent(false)}
              className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              Enviar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-3xl p-8 sm:p-10">
          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Link>

          <div className="flex flex-col items-center mb-8">
            <Image
            src="/logo-bigger.png"
            alt="Sellfy"
            width={56}
            height={56}
            className="w-14 h-14 mb-4"
          />
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Recuperar Senha</h1>
            <p className="text-sm text-muted-foreground mt-1 text-center">
              Digite seu email para receber um código de recuperação
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className="w-full h-11 px-4 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar código"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
