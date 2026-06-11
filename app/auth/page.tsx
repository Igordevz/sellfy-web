"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Loader2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { glassPanel, glassSubtle } from "@/lib/glass";
import { cn } from "@/lib/utils";

const authCardClass = cn("rounded-2xl px-8 py-10 sm:px-10", glassPanel());

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMagicLink = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setLoading(true);
      try {
        await api.post("/auth/send-magic-link", { email });
        setSent(true);
        setCelebrate(true);
      } catch (err: unknown) {
        setError(
          (err as { message?: string })?.message || "Erro ao enviar link",
        );
      } finally {
        setLoading(false);
      }
    },
    [email],
  );

  const handleGoogleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  if (sent) {
    return (
      <AuthShell celebrate={celebrate}>
        <div className={cn(authCardClass, "text-center")}>
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/20 dark:bg-primary/15">
            <Mail className="size-7 text-success dark:text-primary" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Link enviado
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Enviamos um link mágico para{" "}
            <span className="font-medium text-foreground">{email}</span>. Clique
            no link para acessar sua conta.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            O link expira em 15 minutos.
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setCelebrate(false);
              setEmail("");
            }}
            className="mt-6 text-sm font-medium text-success underline underline-offset-4 transition-colors hover:text-foreground dark:text-primary"
          >
            Usar outro e-mail
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className={authCardClass}>
        <div className="mb-8 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Boas vindas a{" "}
            <span className="text-success dark:text-primary">Sellfy.</span>
          </h1>
          <p className="mt-2 text-sm font-normal leading-relaxed text-muted-foreground">
            Comece a receber pagamentos agora. Sem taxa de adesão, sem
            burocracia.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className={cn(
            "flex h-[52px] w-full items-center justify-center gap-3 rounded-xl text-sm font-medium text-foreground transition-colors hover:bg-white/60 dark:hover:bg-white/10",
            glassSubtle(),
          )}
        >
          <GoogleIcon />
          Entrar com o Google
        </button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-wide">
            <span className="  px-2 text-muted-foreground">
              ou entre com e-mail
            </span>
          </div>
        </div>

        <form onSubmit={sendMagicLink} className="space-y-4">
          {error ? (
            <div className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
              {error}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="text-sm font-medium text-foreground"
            >
              E-mail de acesso
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              required
              className={cn(
                "h-[52px] w-full rounded-xl px-4 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground/50 focus:border-primary focus:ring-2 focus:ring-primary/30",
                glassSubtle("bg-white/30 dark:bg-white/[0.04]"),
              )}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email}
            className={cn(
              "flex h-[52px] w-full items-center justify-center rounded-xl text-sm font-semibold transition-opacity",
              "bg-foreground text-background hover:opacity-90",
              "dark:bg-primary dark:text-primary-foreground",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {loading ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              "Enviar código"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          Criando uma conta, você concorda com todos os nossos{" "}
          <Link
            href="/terms"
            className="font-semibold text-foreground underline underline-offset-2 transition-colors hover:text-success dark:hover:text-primary"
          >
            termos e condições
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}
