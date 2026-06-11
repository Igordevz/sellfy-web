"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Clock3,
  Loader2,
  ShieldCheck,
} from "lucide-react"

import { api } from "@/lib/api"
import {
  formatBRLAmount,
  formatCurrency,
  maskBRLAmountInput,
  parseBRLAmount,
} from "@/lib/format-currency"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface BankUser {
  fullname: string
  keyPix: string
}

interface SaquesWithdrawPageProps {
  balance: number
  bankUser: BankUser | null
  onSuccess: () => void
}

const MIN_WITHDRAW = 3.5
const GATEWAY_FEE = 0.8

const quickOptions = [
  { label: "25%", ratio: 0.25 },
  { label: "50%", ratio: 0.5 },
  { label: "75%", ratio: 0.75 },
  { label: "Tudo", ratio: 1 },
]

export function SaquesWithdrawPage({
  balance,
  bankUser,
  onSuccess,
}: SaquesWithdrawPageProps) {
  const router = useRouter()
  const [amountInput, setAmountInput] = useState("")
  const [description, setDescription] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const amountValue = parseBRLAmount(amountInput)
  const hasAmount = amountValue > 0
  const netPreview = Math.max(0, amountValue - GATEWAY_FEE)
  const exceedsBalance = amountValue > balance
  const belowMinimum = hasAmount && amountValue < MIN_WITHDRAW
  const canSubmit =
    !!bankUser &&
    balance > 0 &&
    amountValue >= MIN_WITHDRAW &&
    amountValue <= balance

  function goBack() {
    router.push("/dashboard?section=saques", { scroll: false })
  }

  function handleAmountChange(raw: string) {
    const masked = maskBRLAmountInput(raw)
    const numeric = parseBRLAmount(masked)

    if (numeric > balance) {
      setAmountInput(formatBRLAmount(balance))
      return
    }

    setAmountInput(masked)
  }

  function setQuickAmount(ratio: number) {
    const value = ratio === 1 ? balance : balance * ratio
    setAmountInput(formatBRLAmount(value))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!bankUser) {
      toast.error("Cadastre sua chave Pix antes de sacar")
      return
    }

    if (!amountValue || amountValue < MIN_WITHDRAW) {
      toast.error(`Valor mínimo para saque é ${formatCurrency(MIN_WITHDRAW)}`)
      return
    }

    if (amountValue > balance) {
      toast.error("Saldo insuficiente")
      return
    }

    setSubmitting(true)
    try {
      await api.post("/payouts", {
        amount: amountValue,
        description: description || undefined,
      })
      toast.success("Saque solicitado! Estamos processando.")
      onSuccess()
      goBack()
    } catch (err: any) {
      toast.error(err?.message || "Erro ao solicitar saque")
    } finally {
      setSubmitting(false)
    }
  }

  if (!bankUser) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar para saques
        </button>

        <div className="rounded-3xl border border-border bg-card p-8">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-muted">
              <AlertCircle className="size-6 text-muted-foreground" />
            </div>
            <div className="space-y-3">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Chave Pix não cadastrada</h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Cadastre seus dados bancários em Configurações para receber o valor na sua conta.
                </p>
              </div>
              <Link href="/dashboard?section=settings">
                <Button>Ir para configurações</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        type="button"
        onClick={goBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Voltar para saques
      </button>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="border-b border-border bg-primary/6 px-6 py-8 sm:px-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Badge variant="secondary" className="mb-3">
                  Transferência Pix
                </Badge>
                <h1 className="text-2xl font-semibold tracking-tight">Solicitar saque</h1>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Escolha o valor e envie para sua chave Pix cadastrada.
                </p>
              </div>
              <div className="rounded-2xl border border-border/80 bg-background/70 px-5 py-4 sm:min-w-[220px]">
                <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  Disponível
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight">
                  {formatCurrency(balance)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 px-6 py-8 sm:px-8">
            <section className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="withdraw-amount" className="text-base font-medium">
                  Quanto deseja sacar?
                </Label>
                <p className="text-sm text-muted-foreground">
                  Mínimo {formatCurrency(MIN_WITHDRAW)}
                </p>
              </div>

              <div
                className={cn(
                  "rounded-2xl border bg-background/60 px-4 py-3 transition-colors",
                  exceedsBalance || belowMinimum
                    ? "border-destructive/40"
                    : "border-border focus-within:border-primary/40",
                )}
              >
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Valor do saque
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-2xl font-semibold text-muted-foreground">R$</span>
                  <input
                    id="withdraw-amount"
                    type="text"
                    inputMode="numeric"
                    placeholder="0,00"
                    value={amountInput}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    disabled={submitting || balance <= 0}
                    className="w-full bg-transparent text-4xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground/40"
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              {exceedsBalance ? (
                <p className="text-sm text-destructive">
                  O valor informado ultrapassa seu saldo disponível.
                </p>
              ) : null}
              {belowMinimum ? (
                <p className="text-sm text-destructive">
                  O valor mínimo para saque é {formatCurrency(MIN_WITHDRAW)}.
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2">
                {quickOptions.map((option) => (
                  <Button
                    key={option.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickAmount(option.ratio)}
                    disabled={balance <= 0 || submitting}
                    className="rounded-full"
                  >
                    {option.label === "Tudo" ? "Sacar tudo" : option.label}
                  </Button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-background/50 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-medium">
                <Banknote className="size-4 text-primary" />
                Conta de destino
              </div>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{bankUser.fullname}</p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {bankUser.keyPix}
                  </p>
                </div>
                <Link
                  href="/dashboard?section=settings"
                  className="mt-2 inline-flex text-sm font-medium text-primary hover:underline sm:mt-0"
                >
                  Alterar chave
                </Link>
              </div>
            </section>

            <section className="space-y-2">
              <Label htmlFor="withdraw-description">Descrição (opcional)</Label>
              <Input
                id="withdraw-description"
                type="text"
                maxLength={140}
                placeholder="Ex: Saque semanal"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={submitting}
              />
            </section>

            {hasAmount ? (
              <section className="rounded-2xl border border-border bg-muted/30 p-5">
                <p className="mb-4 text-sm font-medium">Resumo da transferência</p>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Valor solicitado</span>
                    <span className="font-medium">{formatCurrency(amountValue)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Taxa do gateway</span>
                    <span className="font-medium">- {formatCurrency(GATEWAY_FEE)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="font-medium">Você receberá</span>
                    <span className="text-xl font-semibold text-primary">
                      {formatCurrency(netPreview)}
                    </span>
                  </div>
                </div>
              </section>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/40 p-4">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="text-xs leading-5 text-muted-foreground">
                  O processamento pode levar alguns minutos. Acompanhe no histórico de saques.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/40 p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="text-xs leading-5 text-muted-foreground">
                  O valor é enviado para a chave Pix cadastrada na sua conta Sellfy.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border bg-muted/20 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
            <Button type="button" variant="outline" onClick={goBack} className="sm:min-w-[140px]">
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-accent text-accent-foreground hover:bg-accent/90 sm:min-w-[200px]"
              disabled={submitting || !canSubmit}
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Processando
                </>
              ) : (
                <>
                  <ArrowUpRight className="size-4" />
                  Solicitar saque
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
