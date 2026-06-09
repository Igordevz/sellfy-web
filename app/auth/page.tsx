"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMagicLink = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/send-magic-link", { email });
      setSent(true);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || "Erro ao enviar link");
    } finally {
      setLoading(false);
    }
  }, [email]);

  const handleGoogleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-[420px] text-center space-y-6">
          <Image
            src="/logo-bigger.png"
            alt="Sellfy"
            width={40}
            height={40}
            className="w-10 h-10 mx-auto mb-2"
          />
          <div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight">
              Link enviado
            </h1>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Enviamos um link mágico para <span className="font-medium text-foreground">{email}</span>.
              Clique no link para acessar sua conta.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">O link expira em 15 minutos.</p>
          <button
            type="button"
            onClick={() => { setSent(false); setEmail(""); }}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
          >
            Usar outro e-mail
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 text-center">
          <Image
            src="/logo-bigger.png"
            alt="Sellfy"
            width={56}
            height={56}
            className="w-14 h-14 mx-auto mb-6"
          />
          <h1 className="text-xl font-semibold text-foreground tracking-tight">
            Boas vindas a Sellfy.
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5 font-normal leading-relaxed">
            Comece a receber pagamentos agora. Sem taxa de adesão, sem burocracia.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full h-[52px] rounded-xl border border-border bg-background text-foreground font-medium text-sm hover:bg-secondary transition-all duration-200 flex items-center justify-center gap-3 mb-6"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Entrar com o Google
        </button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">ou entre com e-mail</span>
          </div>
        </div>

        <form onSubmit={sendMagicLink} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive font-medium">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">E-mail de acesso</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              required
              className="h-[52px]"
            />
          </div>

          <Button
            type="submit"
            disabled={loading || !email}
            className="w-full h-[52px] rounded-full cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Enviar código"
            )}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-6 leading-relaxed">
          Criando uma conta, você concorda com todos os nossos{" "}
          <Link href="/terms" className="font-semibold text-foreground hover:text-foreground/70 transition-colors">
            termos e condições
          </Link>.
        </p>
      </div>
    </div>
  );
}
