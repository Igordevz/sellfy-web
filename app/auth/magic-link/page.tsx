"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

function MagicLinkCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    if (!token || !email) {
      setStatus("error");
      setError("Link inválido. Verifique o link e tente novamente.");
      return;
    }

    fetch("/api/auth/verify-magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw { message: data.message || "Link expirado ou inválido" };
        return data;
      })
      .then(async () => {
        await refreshSession();
        setStatus("success");
        setTimeout(() => router.push("/dashboard"), 1500);
      })
      .catch((err: unknown) => {
        setStatus("error");
        setError(
          (err as { message?: string })?.message || "Link expirado ou inválido"
        );
      });
  }, [searchParams, router, refreshSession]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-[400px] text-center space-y-6">
        {status === "loading" && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
              <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground tracking-tight">
                Verificando link
              </h1>
              <p className="text-sm text-muted-foreground mt-1.5">
                Aguarde enquanto confirmamos seu acesso...
              </p>
            </div>
          </>
        )}

        {status === "success" && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mx-auto">
              <CheckCircle className="w-7 h-7 text-success" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground tracking-tight">
                Login confirmado!
              </h1>
              <p className="text-sm text-muted-foreground mt-1.5">
                Redirecionando para o dashboard...
              </p>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
              <XCircle className="w-7 h-7 text-destructive" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground tracking-tight">
                Link inválido
              </h1>
              <p className="text-sm text-muted-foreground mt-1.5">
                {error}
              </p>
            </div>
            <Link
              href="/auth"
              className="inline-flex items-center justify-center w-full h-[52px] rounded-xl bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Voltar para o login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function MagicLinkCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
      </div>
    }>
      <MagicLinkCallback />
    </Suspense>
  );
}
