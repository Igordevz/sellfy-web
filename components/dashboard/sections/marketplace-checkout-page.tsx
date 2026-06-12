"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  QrCode,
  ShoppingBag,
  Store,
  User,
  Wallet,
} from "lucide-react"
import { isValidCPFOrCNPJ } from "@/lib/validators/document"

import { useAuth } from "@/contexts/auth-context"
import { api } from "@/lib/api"
import { formatCurrency } from "@/lib/format-currency"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type MarketplacePaymentMethod = "PIX" | "CREDIT_CARD" | "SELLFY_BALANCE"

export interface MarketplaceProduct {
  id: string
  name: string
  slug: string
  price: number
  description: string
  productImg: string[]
  tags: string[]
  producerDisplayName?: string | null
  producerName: string
  supportsPix: boolean
  supportsBalance: boolean
}

interface MarketplaceResponse {
  data: MarketplaceProduct[]
}

interface BalanceResponse {
  balance: number
}

interface MarketplaceChargeResponse {
  chargeId: string
  paymentMethod: MarketplacePaymentMethod
  status: "PENDING" | "PAID"
  pixQrCode?: string
  pixQrCodeBase64?: string
  billingUrl?: string
  expiresAt?: string
  amount: number
  productName: string
  productImage?: string | null
  downloadUrl?: string | null
  externalLink?: string | null
}

type CheckoutStep = "form" | "pix" | "success"

function maskDocument(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14)

  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
  }

  return digits
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2")
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11)

  if (digits.length <= 2) return digits ? `(${digits}` : ""
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function formatDateTime(value?: string) {
  if (!value) return null
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface PaymentOptionProps {
  selected: boolean
  onSelect: () => void
  title: string
  description: string
  badge: string
  badgeVariant?: "default" | "secondary" | "outline"
  icon: React.ReactNode
  footer?: string
  disabled?: boolean
}

function PaymentOption({
  selected,
  onSelect,
  title,
  description,
  badge,
  badgeVariant = "secondary",
  icon,
  footer,
  disabled = false,
}: PaymentOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "relative w-full rounded-2xl border p-5 text-left transition-all",
        selected
          ? "border-primary bg-primary/8 shadow-[0_0_0_1px_hsl(var(--primary)/0.35)]"
          : "border-border bg-card hover:border-primary/30",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground",
          )}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
            </div>
            <Badge variant={badgeVariant}>{badge}</Badge>
          </div>
          {footer ? (
            <p className="mt-3 text-sm text-muted-foreground">{footer}</p>
          ) : null}
        </div>
        <div
          className={cn(
            "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border",
            selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
          )}
        >
          {selected ? <Check className="size-3" /> : null}
        </div>
      </div>
    </button>
  )
}

export function MarketplaceCheckoutPage({ productId }: { productId: string }) {
  const router = useRouter()
  const { user } = useAuth()
  const [product, setProduct] = useState<MarketplaceProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [balanceLoading, setBalanceLoading] = useState(true)
  const [balance, setBalance] = useState(0)
  const [step, setStep] = useState<CheckoutStep>("form")
  const [customerName, setCustomerName] = useState(user?.name || "")
  const [customerEmail, setCustomerEmail] = useState(user?.email || "")
  const [customerPhone, setCustomerPhone] = useState("")
  const [customerDocument, setCustomerDocument] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<MarketplacePaymentMethod>("PIX")
  const [submitting, setSubmitting] = useState(false)
  const [pixData, setPixData] = useState<MarketplaceChargeResponse | null>(null)
  const [successData, setSuccessData] = useState<MarketplaceChargeResponse | null>(null)

  useEffect(() => {
    setCustomerName(user?.name || "")
    setCustomerEmail(user?.email || "")
  }, [user])

  useEffect(() => {
    const params = new URLSearchParams({ id: productId, perPage: "1" })
    if (user?.id) params.set("excludeUserId", user.id)

    setLoading(true)
    api
      .get<MarketplaceResponse>(`/products/marketplace?${params.toString()}`)
      .then((response) => {
        const item = response.data[0]
        if (!item) {
          toast.error("Produto não encontrado no marketplace")
          router.push("/dashboard?section=marketplace", { scroll: false })
          return
        }
        setProduct(item)
      })
      .catch((error: any) => {
        toast.error(error?.message || "Erro ao carregar produto")
        router.push("/dashboard?section=marketplace", { scroll: false })
      })
      .finally(() => setLoading(false))
  }, [productId, router, user?.id])

  useEffect(() => {
    setBalanceLoading(true)
    api
      .get<BalanceResponse>("/payouts/balance")
      .then((response) => setBalance(response.balance))
      .catch(() => {})
      .finally(() => setBalanceLoading(false))
  }, [])

  const canUseBalance = !!product && balance >= product.price

  function goBack() {
    router.push("/dashboard?section=marketplace", { scroll: false })
  }

  async function copyPixCode(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast.success("Código Pix copiado")
    } catch {
      toast.error("Não foi possível copiar o código Pix")
    }
  }

  useEffect(() => {
    if (step !== "pix" || !pixData?.chargeId) return

    const poll = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
        const res = await fetch(`${apiUrl}/charges/public/${pixData.chargeId}/poll`)
        const data = await res.json()
        if (data.paid) {
          setSuccessData({ ...pixData, status: "PAID", paymentMethod: "PIX" })
          setStep("success")
          setPixData(null)
        }
      } catch {
        /* retry on next interval */
      }
    }

    const interval = setInterval(poll, 2500)
    void poll()
    return () => clearInterval(interval)
  }, [step, pixData])

  async function handlePurchase(e: React.FormEvent) {
    e.preventDefault()
    if (!product) return

    if (!isValidCPFOrCNPJ(customerDocument)) {
      toast.error("CPF ou CNPJ inválido")
      return
    }

    if (paymentMethod === "SELLFY_BALANCE" && !canUseBalance) {
      toast.error("Seu saldo Sellfy ainda não cobre esta compra")
      return
    }

    setSubmitting(true)

    try {
      const response = await api.post<MarketplaceChargeResponse>("/charges/marketplace", {
        productId: product.id,
        paymentMethod,
        customer: {
          name: customerName,
          email: customerEmail,
          phone: customerPhone.replace(/\D/g, ""),
          document: customerDocument.replace(/\D/g, ""),
        },
      })

      if (response.paymentMethod === "PIX") {
        setPixData(response)
        setStep("pix")
      } else if (response.paymentMethod === "CREDIT_CARD" && response.billingUrl) {
        window.location.href = response.billingUrl
      } else {
        setSuccessData(response)
        setStep("success")
        const balanceResponse = await api.get<BalanceResponse>("/payouts/balance")
        setBalance(balanceResponse.balance)
      }
    } catch (error: any) {
      toast.error(error?.message || "Não foi possível concluir a compra")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !product) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-[520px] w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (step === "pix" && pixData) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar ao marketplace
        </button>

        <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
          <div className="mb-8 space-y-2">
            <Badge variant="secondary">Pagamento Pix</Badge>
            <h1 className="text-2xl font-semibold tracking-tight">Finalize o pagamento</h1>
            <p className="text-sm text-muted-foreground">
              Escaneie o QR Code ou copie o código para concluir a compra de{" "}
              <span className="font-medium text-foreground">{pixData.productName}</span>.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-[280px_minmax(0,1fr)]">
            <div className="flex flex-col items-center rounded-2xl border border-border bg-background/60 p-6">
              {pixData.pixQrCodeBase64 ? (
                <img
                  src={pixData.pixQrCodeBase64}
                  alt="QR Code Pix"
                  className="aspect-square w-full max-w-[220px] rounded-xl"
                />
              ) : (
                <div className="flex aspect-square w-full max-w-[220px] items-center justify-center rounded-xl bg-muted">
                  <QrCode className="size-10 text-muted-foreground/40" />
                </div>
              )}
              <p className="mt-4 text-center text-sm text-muted-foreground">
                Valor: <span className="font-semibold text-foreground">{formatCurrency(pixData.amount)}</span>
              </p>
              {pixData.expiresAt ? (
                <p className="mt-1 text-center text-xs text-muted-foreground">
                  Expira em {formatDateTime(pixData.expiresAt)}
                </p>
              ) : null}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-background/60 p-5">
                <Label htmlFor="pix-code" className="text-sm font-medium">
                  Copia e cola
                </Label>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <Input
                    id="pix-code"
                    readOnly
                    value={pixData.pixQrCode || ""}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => copyPixCode(pixData.pixQrCode || "")}
                    disabled={!pixData.pixQrCode}
                    className="shrink-0"
                  >
                    <Copy className="size-4" />
                    Copiar
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button onClick={goBack}>Voltar ao marketplace</Button>
                <Link
                  href={`/s/${product.slug}`}
                  target="_blank"
                  className="inline-flex h-10 items-center justify-center rounded-full px-6 text-sm font-semibold text-primary hover:underline"
                >
                  Abrir checkout público
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (step === "success" && successData) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar ao marketplace
        </button>

        <div className="rounded-2xl border border-primary/25 bg-card p-8">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <CheckCircle2 className="size-7" />
            </div>
            <div className="space-y-2">
              <Badge>Compra confirmada</Badge>
              <h1 className="text-2xl font-semibold tracking-tight">{successData.productName}</h1>
              <p className="text-sm leading-6 text-muted-foreground">
                {successData.paymentMethod === "SELLFY_BALANCE"
                  ? `Pagamento concluído com ${formatCurrency(successData.amount)} do seu saldo Sellfy. Seu saldo restante é ${formatCurrency(Math.max(0, balance))}.`
                  : `Pagamento de ${formatCurrency(successData.amount)} confirmado com sucesso.`}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {successData.downloadUrl ? (
              <a href={successData.downloadUrl} target="_blank" rel="noreferrer">
                <Button>Baixar produto</Button>
              </a>
            ) : null}
            {successData.externalLink ? (
              <a href={successData.externalLink} target="_blank" rel="noreferrer">
                <Button variant="outline">Acessar conteúdo</Button>
              </a>
            ) : null}
            <Button variant="ghost" onClick={goBack}>
              Continuar explorando
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        type="button"
        onClick={goBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Voltar ao marketplace
      </button>

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Finalizar compra</h1>
        <p className="text-sm text-muted-foreground">
          Revise o produto, preencha seus dados e escolha como deseja pagar.
        </p>
      </div>

      <form onSubmit={handlePurchase} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-5 flex items-center gap-2 text-sm font-medium">
              <User className="size-4 text-primary" />
              Seus dados
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="checkout-name">Nome completo</Label>
                <Input
                  id="checkout-name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkout-email">E-mail</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkout-phone">Telefone</Label>
                <Input
                  id="checkout-phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(maskPhone(e.target.value))}
                  placeholder="(00) 00000-0000"
                  required
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="checkout-document">CPF ou CNPJ</Label>
                <Input
                  id="checkout-document"
                  value={customerDocument}
                  onChange={(e) => setCustomerDocument(maskDocument(e.target.value))}
                  placeholder="000.000.000-00"
                  required
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Wallet className="size-4 text-primary" />
                Forma de pagamento
              </div>
              <p className="text-xs text-muted-foreground">
                Saldo: {balanceLoading ? "..." : formatCurrency(balance)}
              </p>
            </div>

            <div className="grid gap-3">
              <PaymentOption
                selected={paymentMethod === "PIX"}
                onSelect={() => setPaymentMethod("PIX")}
                title="Pix"
                description="Gere o QR Code na hora e pague com aprovação imediata."
                badge="Imediato"
                icon={<QrCode className="size-5" />}
              />
              <PaymentOption
                selected={paymentMethod === "CREDIT_CARD"}
                onSelect={() => setPaymentMethod("CREDIT_CARD")}
                title="Cartão de crédito"
                description="Pague em até 12x no ambiente seguro do gateway."
                badge="Parcelado"
                icon={<CreditCard className="size-5" />}
              />
              <PaymentOption
                selected={paymentMethod === "SELLFY_BALANCE"}
                onSelect={() => setPaymentMethod("SELLFY_BALANCE")}
                title="Saldo Sellfy"
                description="Use o saldo líquido das suas vendas para aprovar a compra na hora."
                badge={canUseBalance ? "Disponível" : "Saldo insuficiente"}
                badgeVariant={canUseBalance ? "default" : "outline"}
                icon={<Wallet className="size-5" />}
                footer={`Seu saldo atual: ${balanceLoading ? "..." : formatCurrency(balance)}`}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative aspect-[16/10] bg-muted">
              {product.productImg?.[0] ? (
                <Image
                  src={product.productImg[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="320px"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ShoppingBag className="size-10 text-muted-foreground/40" />
                </div>
              )}
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Store className="size-3.5" />
                <span>{product.producerDisplayName || product.producerName}</span>
              </div>
              <div>
                <h2 className="text-lg font-semibold leading-snug">{product.name}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {product.description}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total</span>
                  <span className="text-2xl font-semibold">{formatCurrency(product.price)}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {paymentMethod === "PIX"
                    ? "Ao confirmar, geramos o Pix desta compra."
                    : canUseBalance
                      ? "O valor será debitado do seu saldo disponível."
                      : "Seu saldo ainda não cobre este produto. Use Pix para continuar."}
                </p>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={submitting || (paymentMethod === "SELLFY_BALANCE" && !canUseBalance)}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Processando
                  </>
                ) : paymentMethod === "PIX" ? (
                  "Gerar Pix"
                ) : (
                  "Pagar com saldo"
                )}
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={goBack}>
                Cancelar
              </Button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  )
}
