"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { MetaPixelTracker } from "@/components/integrations/meta-pixel-tracker"
import { Check, Star, Zap, Shield, Quote, Lock, CreditCard, User, ShoppingCart, ChevronRight, Loader2, Copy, ArrowLeft, CheckCircle2 } from "lucide-react"
import { type Block, type BenefitsBlock, type PaymentMethod } from "@/components/dashboard/checkout-blocks"
import { isValidCPFOrCNPJ } from "@/lib/validators/document"
import { resolveCheckoutFont } from "@/lib/checkout-fonts"
import { getCheckoutLayout, getBlockWrapperStyle, shouldWrapBlock } from "@/lib/checkout-layout"

function maskCpf(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11)
  if (digits.length === 0) return ""
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

interface CheckoutData {
  id: string
  name: string
  slug: string
  active: boolean
  isDefault: boolean
  price: number
  description: string
  productImg: string[]
  salesPageLink?: string | null
  productFile?: string | null
  integrations?: {
    metaPixelEnabled: boolean
    metaPixelId: string | null
  }
  checkoutTheme: {
    layout: "classic" | "modern" | "minimal"
    fontFamily: string
    primaryColor: string
    backgroundColor: string
    textColor: string
    buttonColor: string
    buttonText: string
    logoUrl: string | null
    bannerUrl: string | null
    blocks: any[] | null
  } | null
  checkout?: {
    id: string
    name: string
    slug: string
    isDefault: boolean
  }
}

const ICON_MAP: Record<BenefitsBlock["icon"], typeof Check> = {
  check: Check,
  star: Star,
  zap: Zap,
  shield: Shield,
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)

function sizeClass(size: "sm" | "md" | "lg" | "xl") {
  return { sm: "text-lg", md: "text-xl", lg: "text-2xl", xl: "text-3xl sm:text-4xl" }[size]
}

function alignClass(align: "left" | "center" | "right") {
  return align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"
}

function Countdown({ minutes, label, theme }: { minutes: number; label: string; theme: any }) {
  const [remaining, setRemaining] = useState(minutes * 60)
  useEffect(() => {
    setRemaining(minutes * 60)
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    return () => clearInterval(id)
  }, [minutes])
  const h = Math.floor(remaining / 3600)
  const m = Math.floor((remaining % 3600) / 60)
  const s = remaining % 60
  const Cell = ({ value, unit }: { value: number; unit: string }) => (
    <div
      className="flex flex-col items-center px-3 py-2 rounded-lg min-w-[60px]"
      style={{ backgroundColor: theme.textColor + "15" }}
    >
      <span
        className="text-2xl font-bold tabular-nums"
        style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
      >
        {String(value).padStart(2, "0")}
      </span>
      <span
        className="text-[10px] uppercase tracking-wider opacity-60"
        style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
      >
        {unit}
      </span>
    </div>
  )
  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <p
          className="text-xs uppercase tracking-wider font-medium"
          style={{ color: theme.textColor, opacity: 0.7, fontFamily: theme.fontFamily }}
        >
          {label}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Cell value={h} unit="h" />
        <Cell value={m} unit="m" />
        <Cell value={s} unit="s" />
      </div>
    </div>
  )
}

function PriceBlockView({
  block,
  productPrice,
  theme,
}: {
  block: Extract<Block, { type: "price" }>
  productPrice: number
  theme: any
}) {
  return (
    <div className="flex items-baseline gap-3 flex-wrap justify-center">
      {block.showOriginal && block.originalPrice && block.originalPrice > productPrice && (
        <span
          className="text-lg line-through opacity-50"
          style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
        >
          {fmt(block.originalPrice)}
        </span>
      )}
      <span
        className="text-4xl font-bold"
        style={{ color: theme.primaryColor, fontFamily: theme.fontFamily }}
      >
        {fmt(productPrice)}
      </span>
    </div>
  )
}

function OrderSummaryView({
  block,
  product,
  theme,
  bumpAdded,
  bumpPrice,
}: {
  block: Extract<Block, { type: "order-summary" }>
  product: any
  theme: any
  bumpAdded: boolean
  bumpPrice: number
}) {
  const total = product.price + (bumpAdded ? bumpPrice : 0)
  return (
    <div
      className="p-4 rounded-xl border-2 space-y-3 text-left"
      style={{ borderColor: theme.textColor + "20" }}
    >
      <div className="flex items-center gap-3">
        {block.showProductImage && product.productImg?.[0] && (
          <img
            src={product.productImg[0]}
            alt=""
            className="w-12 h-12 rounded-lg object-cover"
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: theme.textColor }}>
            {product.name}
          </p>
          <p className="text-xs opacity-60 mt-0.5" style={{ color: theme.textColor }}>
            1 unidade
          </p>
        </div>
        <p className="text-sm font-bold whitespace-nowrap" style={{ color: theme.textColor }}>
          {fmt(product.price)}
        </p>
      </div>
      {bumpAdded && (
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: theme.primaryColor + "20" }}
          >
            <ShoppingCart className="w-5 h-5" style={{ color: theme.primaryColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: theme.textColor }}>
              Bônus adicionado
            </p>
            <p className="text-xs opacity-60 mt-0.5" style={{ color: theme.textColor }}>
              1 unidade
            </p>
          </div>
          <p className="text-sm font-bold whitespace-nowrap" style={{ color: theme.textColor }}>
            {fmt(bumpPrice)}
          </p>
        </div>
      )}
      <div className="h-px" style={{ backgroundColor: theme.textColor + "20" }} />
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold" style={{ color: theme.textColor }}>
          Total
        </p>
        <p className="text-xl font-bold" style={{ color: theme.primaryColor }}>
          {fmt(total)}
        </p>
      </div>
    </div>
  )
}

function PaymentView({
  block,
  selected,
  onChange,
  product,
  theme,
}: {
  block: Extract<Block, { type: "payment" }>
  selected: PaymentMethod
  onChange: (m: PaymentMethod) => void
  product: any
  theme: any
}) {
  const methodLabel = (m: PaymentMethod) =>
    m === "pix" ? "Pix" : m === "credit" ? "Cartão de crédito" : "Boleto"
  return (
    <div className="text-left space-y-2.5">
      <div className="flex items-center gap-2">
        <CreditCard className="w-4 h-4" style={{ color: theme.primaryColor }} />
        <p className="text-sm font-semibold" style={{ color: theme.textColor }}>
          Forma de pagamento
        </p>
      </div>
      <div className="space-y-2">
        {block.methods.map((m) => {
          const isActive = m === selected
          const subtitle =
            m === "pix"
              ? `Aprovação imediata · ${fmt(product.price)} à vista`
              : m === "credit"
                ? `Em até ${block.maxInstallments}x de ${fmt(product.price / block.maxInstallments)}`
                : "Vencimento em 1 dia útil"
          return (
            <button
              type="button"
              key={m}
              onClick={() => onChange(m)}
              className="w-full p-3 rounded-lg border-2 text-left transition-all flex items-center gap-3"
              style={{
                borderColor: isActive ? theme.primaryColor : theme.textColor + "20",
                backgroundColor: isActive ? theme.primaryColor + "10" : "transparent",
              }}
            >
              <div
                className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                style={{ borderColor: isActive ? theme.primaryColor : theme.textColor + "40" }}
              >
                {isActive && (
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: theme.textColor }}>
                  {methodLabel(m)}
                </p>
                <p className="text-[11px] opacity-60 mt-0.5" style={{ color: theme.textColor }}>
                  {subtitle}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function CustomerInfoView({
  block,
  theme,
  values,
  onChange,
}: {
  block: Extract<Block, { type: "customer-info" }>
  theme: any
  values: Record<string, string>
  onChange: (k: string, v: string) => void
}) {
  const fields: { key: string; label: string; placeholder: string; type: string; col: boolean }[] = []
  if (block.requireName) fields.push({ key: "name", label: "Nome completo", placeholder: "Seu nome", type: "text", col: false })
  if (block.requireEmail) fields.push({ key: "email", label: "Email", placeholder: "seu@email.com", type: "email", col: true })
  if (block.requireDocument) fields.push({ key: "document", label: "CPF", placeholder: "000.000.000-00", type: "text", col: true })
  if (block.requirePhone) fields.push({ key: "phone", label: "Telefone", placeholder: "(00) 00000-0000", type: "tel", col: false })
  return (
    <div className="text-left space-y-2.5">
      <div className="flex items-center gap-2">
        <User className="w-4 h-4" style={{ color: theme.primaryColor }} />
        <p className="text-sm font-semibold" style={{ color: theme.textColor }}>
          Seus dados
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {fields.map((f) => (
          <div key={f.key} className={f.col ? "" : "sm:col-span-2"}>
            <label className="text-[11px] font-medium opacity-70 block mb-1" style={{ color: theme.textColor }}>
              {f.label}
            </label>
            <input
              type={f.type}
              placeholder={f.placeholder}
              value={values[f.key] || ""}
              onChange={(e) => {
                const raw = e.target.value
                const masked =
                  f.key === "document"
                    ? maskCpf(raw)
                    : f.key === "phone"
                      ? maskPhone(raw)
                      : raw
                onChange(f.key, masked)
              }}
              inputMode={f.key === "document" || f.key === "phone" ? "numeric" : undefined}
              maxLength={f.key === "document" ? 14 : f.key === "phone" ? 15 : undefined}
              required
              className="w-full h-11 px-3 rounded-lg text-sm outline-none border-2 transition-all focus:border-current"
              style={{
                backgroundColor: theme.backgroundColor,
                color: theme.textColor,
                borderColor: theme.textColor + "20",
                fontFamily: theme.fontFamily,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function OrderBumpView({
  block,
  theme,
  checked,
  onChange,
}: {
  block: Extract<Block, { type: "order-bump" }>
  theme: any
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full p-4 rounded-xl border-2 border-dashed text-left transition-all"
      style={{
        borderColor: checked ? theme.primaryColor : theme.primaryColor + "50",
        backgroundColor: checked ? theme.primaryColor + "15" : theme.primaryColor + "05",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-5 h-5 rounded border-2 mt-0.5 flex items-center justify-center shrink-0"
          style={{
            borderColor: theme.primaryColor,
            backgroundColor: checked ? theme.primaryColor : "transparent",
          }}
        >
          {checked && <Check className="w-3.5 h-3.5" style={{ color: theme.backgroundColor }} />}
        </div>
        <div className="flex-1 min-w-0">
          <p
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: theme.primaryColor }}
          >
            ✦ Oferta especial · Adicionar ao pedido
          </p>
          <p className="text-sm font-semibold mt-1" style={{ color: theme.textColor }}>
            {block.title}
          </p>
          <p className="text-xs opacity-70 mt-0.5" style={{ color: theme.textColor }}>
            {block.description}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-base font-bold" style={{ color: theme.primaryColor }}>
              {fmt(block.price)}
            </span>
            {block.originalPrice && (
              <span className="text-xs line-through opacity-50" style={{ color: theme.textColor }}>
                de {fmt(block.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

function PixPaymentScreen({
  theme,
  chargeId,
  pixQrCode,
  pixQrCodeBase64,
  expiresAt,
  amount,
  onBack,
  onPaid,
}: {
  theme: any
  chargeId: string
  pixQrCode: string
  pixQrCodeBase64: string
  expiresAt: string
  amount: number
  onBack: () => void
  onPaid: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    const expiresMs = new Date(expiresAt).getTime() - Date.now()
    if (expiresMs <= 0) {
      setExpired(true)
      return
    }
    const t = setTimeout(() => setExpired(true), expiresMs)
    return () => clearTimeout(t)
  }, [expiresAt])

  useEffect(() => {
    if (expired) return
    const poll = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://5440-2804-88c-c0dd-b300-5166-27ad-1461-1a79.ngrok-free.app"
        const res = await fetch(`${apiUrl}/charges/public/${chargeId}/poll`, {
          cache: "no-store",
        })
        if (res.ok) {
          const data = await res.json()
          if (data.paid) {
            onPaid()
          }
        }
      } catch {}
    }
    const id = setInterval(poll, 2500)
    return () => clearInterval(id)
  }, [chargeId, expired, onPaid])

  function copyCode() {
    navigator.clipboard.writeText(pixQrCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (expired) {
    return (
      <div className="text-center py-6 space-y-3">
        <div
          className="w-14 h-14 rounded-full mx-auto flex items-center justify-center"
          style={{ backgroundColor: theme.textColor + "15" }}
        >
          <span className="text-2xl">⏰</span>
        </div>
        <p className="text-sm font-semibold" style={{ color: theme.textColor }}>
          QR Code expirado
        </p>
        <p className="text-xs opacity-70" style={{ color: theme.textColor }}>
          Gere um novo código para continuar
        </p>
        <button
          onClick={onBack}
          className="text-sm font-semibold underline"
          style={{ color: theme.primaryColor }}
        >
          Voltar e tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4 text-left">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs opacity-60 hover:opacity-100"
        style={{ color: theme.textColor }}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Trocar forma de pagamento
      </button>

      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider font-medium opacity-70" style={{ color: theme.textColor }}>
          Pagar com Pix
        </p>
        <p className="text-3xl font-bold" style={{ color: theme.primaryColor }}>
          {fmt(amount)}
        </p>
      </div>

      <div
        className="p-4 rounded-xl flex flex-col items-center gap-3"
        style={{ backgroundColor: theme.textColor + "08" }}
      >
        <div
          className="bg-white p-3 rounded-lg"
          style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
        >
          {pixQrCodeBase64 ? (
            <img
              src={pixQrCodeBase64}
              alt="QR Code Pix"
              className="w-48 h-48"
            />
          ) : (
            <div className="w-48 h-48 bg-gray-100 animate-pulse rounded" />
          )}
        </div>
        <p className="text-[11px] opacity-60" style={{ color: theme.textColor }}>
          Escaneie o QR Code com o app do seu banco
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] uppercase tracking-wider font-semibold opacity-60" style={{ color: theme.textColor }}>
          Ou copie o código Pix
        </p>
        <div
          className="flex items-stretch gap-2 p-2 rounded-lg border"
          style={{ borderColor: theme.textColor + "20" }}
        >
          <code
            className="flex-1 text-[10px] leading-tight font-mono overflow-hidden p-1.5 rounded"
            style={{
              backgroundColor: theme.textColor + "05",
              color: theme.textColor,
            }}
          >
            <span className="line-clamp-3 break-all">{pixQrCode}</span>
          </code>
          <button
            type="button"
            onClick={copyCode}
            className="px-3 rounded-md font-semibold text-xs flex items-center gap-1.5 shrink-0 transition-all"
            style={{
              backgroundColor: theme.primaryColor,
              color: theme.backgroundColor,
            }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>

      <div
        className="flex items-center justify-center gap-2 pt-2"
        style={{ color: theme.textColor }}
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin opacity-50" />
        <p className="text-[11px] opacity-60">
          Aguardando confirmação do pagamento…
        </p>
      </div>
    </div>
  )
}

function SubmitView({
  block,
  theme,
  loading,
  total,
}: {
  block: Extract<Block, { type: "submit" }>
  theme: any
  loading: boolean
  total: number
}) {
  const radius =
    theme.layout === "modern" ? "rounded-2xl" : theme.layout === "minimal" ? "rounded-lg" : "rounded-xl"
  const height = theme.layout === "minimal" ? "h-12" : "h-14"

  return (
    <div className="space-y-2 pt-2">
      <button
        type="submit"
        disabled={loading}
        className={`${block.fullWidth ? "w-full" : ""} ${height} px-6 ${radius} font-bold text-base transition-all hover:opacity-90 hover:scale-[1.005] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-60 ${theme.layout === "modern" ? "shadow-xl" : theme.layout === "minimal" ? "shadow-sm" : "shadow-lg"}`}
        style={{
          backgroundColor: theme.buttonColor,
          color: "#ffffff",
          boxShadow: theme.layout === "modern" ? `0 8px 32px ${theme.buttonColor}45` : undefined,
        }}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processando...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            {block.text} · {fmt(total)}
          </>
        )}
      </button>
      <p
        className="text-[10px] text-center opacity-50 flex items-center justify-center gap-1.5"
        style={{ color: theme.textColor }}
      >
        <Lock className="w-3 h-3" />
        Pagamento 100% seguro · Dados criptografados
      </p>
    </div>
  )
}

interface CheckoutState {
  paymentMethod: PaymentMethod
  bumpAdded: boolean
  bumpPrice: number
  customer: Record<string, string>
  total: number
}

interface CheckoutSetters {
  setPaymentMethod: (m: PaymentMethod) => void
  setBumpAdded: (v: boolean) => void
  setCustomer: (k: string, v: string) => void
}

function renderBlock(
  block: Block,
  product: any,
  theme: any,
  state: CheckoutState,
  setters: CheckoutSetters,
  key: string | number
) {
  switch (block.type) {
    case "heading":
      return (
        <h2
          key={key}
          className={`${sizeClass(block.size)} font-bold ${alignClass(block.align)}`}
          style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
        >
          {block.text}
        </h2>
      )
    case "text":
      return (
        <p
          key={key}
          className={`text-sm sm:text-base leading-relaxed ${alignClass(block.align)}`}
          style={{ color: theme.textColor, opacity: 0.85, fontFamily: theme.fontFamily }}
        >
          {block.content}
        </p>
      )
    case "image":
      if (!block.url) return null
      return (
        <div key={key} className="w-full">
          <img
            src={block.url}
            alt={block.alt}
            className={`w-full ${block.rounded ? "rounded-xl" : ""} object-cover`}
            style={{ maxHeight: 400 }}
          />
        </div>
      )
    case "button":
      return null
    case "divider":
      return (
        <hr
          key={key}
          className="w-full my-2"
          style={{
            border: "none",
            borderTop: `1px ${block.style} ${theme.textColor}25`,
          }}
        />
      )
    case "spacer":
      return <div key={key} style={{ height: block.height }} />
    case "benefits": {
      const Icon = ICON_MAP[block.icon]
      return (
        <ul key={key} className="space-y-3 max-w-xl mx-auto">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-sm sm:text-base"
              style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: theme.primaryColor + "25" }}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )
    }
    case "testimonial":
      return (
        <div
          key={key}
          className="p-5 rounded-xl border max-w-xl mx-auto"
          style={{
            borderColor: theme.textColor + "20",
            backgroundColor: theme.textColor + "08",
          }}
        >
          <Quote className="w-6 h-6 mb-2" style={{ color: theme.primaryColor }} />
          <p
            className="text-sm sm:text-base italic leading-relaxed mb-3"
            style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
          >
            "{block.text}"
          </p>
          <p
            className="text-sm font-semibold"
            style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
          >
            {block.author}
            {block.role && (
              <span className="font-normal opacity-60"> — {block.role}</span>
            )}
          </p>
        </div>
      )
    case "countdown":
      return <Countdown key={key} minutes={block.minutes} label={block.label} theme={theme} />
    case "price":
      return (
        <PriceBlockView
          key={key}
          block={block}
          productPrice={product.price}
          theme={theme}
        />
      )
    case "order-summary":
      return (
        <OrderSummaryView
          key={key}
          block={block}
          product={product}
          theme={theme}
          bumpAdded={state.bumpAdded}
          bumpPrice={state.bumpPrice}
        />
      )
    case "payment":
      return (
        <PaymentView
          key={key}
          block={block}
          selected={state.paymentMethod}
          onChange={setters.setPaymentMethod}
          product={product}
          theme={theme}
        />
      )
    case "customer-info":
      return (
        <CustomerInfoView
          key={key}
          block={block}
          theme={theme}
          values={state.customer}
          onChange={setters.setCustomer}
        />
      )
    case "order-bump":
      return (
        <OrderBumpView
          key={key}
          block={block}
          theme={theme}
          checked={state.bumpAdded}
          onChange={setters.setBumpAdded}
        />
      )
    case "submit":
      return null
  }
}

export function CheckoutPublicView({ checkout }: { checkout: CheckoutData }) {
  const theme = checkout.checkoutTheme
  const blocks = (theme?.blocks as Block[] | null) || []

  const storeLogoUrl = (checkout as { checkout?: { logoUrl?: string | null } }).checkout?.logoUrl ?? null
  const defaultTheme = {
    layout: "classic" as const,
    fontFamily: resolveCheckoutFont("Inter"),
    primaryColor: "#18181b",
    backgroundColor: "#ffffff",
    textColor: "#0f172a",
    buttonColor: "#18181b",
    buttonText: "Pagar agora",
    logoUrl: null as string | null,
    bannerUrl: null as string | null,
  }
  const t = {
    ...defaultTheme,
    ...(theme || {}),
    fontFamily: resolveCheckoutFont(theme?.fontFamily || "Inter"),
    logoUrl: theme?.logoUrl || storeLogoUrl || null,
  }
  const layoutStyles = getCheckoutLayout(t.layout)

  const firstPayment = blocks.find((b) => b.type === "payment") as
    | Extract<Block, { type: "payment" }>
    | undefined
  const firstBump = blocks.find((b) => b.type === "order-bump") as
    | Extract<Block, { type: "order-bump" }>
    | undefined

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    (firstPayment?.defaultMethod as PaymentMethod) || "pix"
  )
  const [bumpAdded, setBumpAdded] = useState(false)
  const [customer, setCustomerField] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [pixScreen, setPixScreen] = useState<{
    chargeId: string
    pixQrCode: string
    pixQrCodeBase64: string
    expiresAt: string
    amount: number
  } | null>(null)
  const [success, setSuccess] = useState(false)
  const [initiateCheckout, setInitiateCheckout] = useState(false)

  const pixelId =
    checkout.integrations?.metaPixelEnabled && checkout.integrations?.metaPixelId
      ? checkout.integrations.metaPixelId
      : null

  const bumpPrice = firstBump?.price || 0
  const customerInfoBlock = blocks.find((b) => b.type === "customer-info") as
    | Extract<Block, { type: "customer-info" }>
    | undefined

  const total = useMemo(() => {
    let v = checkout.price
    if (bumpAdded) v += bumpPrice
    return v
  }, [checkout.price, bumpAdded, bumpPrice])

  function setCustomer(k: string, v: string) {
    setCustomerField((s) => ({ ...s, [k]: v }))
  }

  function validateCustomer(): boolean {
    const block = customerInfoBlock
    const requireName = block?.requireName ?? true
    const requireEmail = block?.requireEmail ?? true
    const requireDocument = block?.requireDocument ?? true
    const requirePhone = block?.requirePhone ?? true

    if (requireName && !customer.name?.trim()) {
      setError("Preencha o nome completo")
      return false
    }
    if (requireEmail && !customer.email?.trim()) {
      setError("Preencha o e-mail")
      return false
    }
    if (requirePhone && !customer.phone?.trim()) {
      setError("Preencha o telefone")
      return false
    }
    if (requireDocument) {
      if (!customer.document?.trim()) {
        setError("Preencha o CPF/CNPJ")
        return false
      }
      if (!isValidCPFOrCNPJ(customer.document)) {
        setError("CPF ou CNPJ inválido")
        return false
      }
    }
    setError(null)
    return true
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validateCustomer()) return

    setSubmitting(true)
    setError(null)
    setInitiateCheckout(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://5440-2804-88c-c0dd-b300-5166-27ad-1461-1a79.ngrok-free.app"
      const res = await fetch(`${apiUrl}/charges/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: checkout.id,
          paymentMethod: paymentMethod === "pix" ? "PIX" : "CREDIT_CARD",
          customer: {
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            document: customer.document.replace(/\D/g, ""),
          },
          checkoutSlug: checkout.slug,
          includeBump: bumpAdded,
          bumpPrice: bumpAdded ? bumpPrice : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || "Erro ao processar pagamento")
        return
      }

      if (data.paymentMethod === "PIX") {
        setPixScreen({
          chargeId: data.chargeId,
          pixQrCode: data.pixQrCode,
          pixQrCodeBase64: data.pixQrCodeBase64,
          expiresAt: data.expiresAt,
          amount: data.amount,
        })
      } else if (data.paymentMethod === "CREDIT_CARD" && data.billingUrl) {
        window.location.href = data.billingUrl
      }
    } catch (err: any) {
      setError(err?.message || "Erro de conexão. Tente novamente.")
    } finally {
      setSubmitting(false)
    }
  }

  const state: CheckoutState = { paymentMethod, bumpAdded, bumpPrice, customer, total }
  const setters: CheckoutSetters = {
    setPaymentMethod,
    setBumpAdded,
    setCustomer,
  }

  if (success) {
    return (
      <>
        {pixelId && (
          <MetaPixelTracker
            pixelId={pixelId}
            onPurchase={{ value: total, productId: checkout.id }}
          />
        )}
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: t.backgroundColor, color: t.textColor, fontFamily: t.fontFamily }}
      >
        <div className="max-w-md w-full text-center space-y-4">
          <div
            className="w-20 h-20 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: t.primaryColor + "20" }}
          >
            <CheckCircle2 className="w-10 h-10" style={{ color: t.primaryColor }} />
          </div>
          <h1 className="text-3xl font-bold">Pagamento confirmado!</h1>
          <p className="opacity-70">
            Seu pagamento foi aprovado. Enviamos um email com o link de acesso ao produto.
          </p>
          <div
            className="p-4 rounded-xl text-left space-y-1.5"
            style={{ backgroundColor: t.textColor + "08" }}
          >
            <p className="text-xs opacity-60">Produto</p>
            <p className="text-sm font-semibold">{checkout.name}</p>
            <p className="text-xs opacity-60 mt-2">Pago</p>
            <p className="text-base font-bold" style={{ color: t.primaryColor }}>
              {fmt(total)}
            </p>
          </div>
          <p className="text-xs opacity-50">
            Não recebeu o email? Verifique a caixa de spam.
          </p>
        </div>
      </div>
      </>
    )
  }

  if (pixScreen) {
    return (
      <>
        {pixelId && (
          <MetaPixelTracker
            pixelId={pixelId}
            onInitiateCheckout={initiateCheckout}
          />
        )}
      <div
        className="min-h-screen px-4 py-6 sm:py-10"
        style={{ backgroundColor: t.backgroundColor, color: t.textColor, fontFamily: t.fontFamily }}
      >
        <div className="max-w-md mx-auto">
          {t.logoUrl && (
            <div className="text-center mb-4">
              <img src={t.logoUrl} alt="Logo" className="h-8 sm:h-10 inline-block object-contain" />
            </div>
          )}
          <div
            className="p-5 sm:p-6 rounded-2xl shadow-xl"
            style={{ backgroundColor: t.backgroundColor, border: `1px solid ${t.textColor}10` }}
          >
            <PixPaymentScreen
              theme={t}
              chargeId={pixScreen.chargeId}
              pixQrCode={pixScreen.pixQrCode}
              pixQrCodeBase64={pixScreen.pixQrCodeBase64}
              expiresAt={pixScreen.expiresAt}
              amount={pixScreen.amount}
              onBack={() => setPixScreen(null)}
              onPaid={() => setSuccess(true)}
            />
          </div>
        </div>
      </div>
      </>
    )
  }

  return (
    <>
      {pixelId && (
        <MetaPixelTracker
          pixelId={pixelId}
          onInitiateCheckout={initiateCheckout}
        />
      )}
    <form
      onSubmit={handleSubmit}
      className="min-h-screen"
      style={{
        fontFamily: t.fontFamily,
        backgroundColor: t.layout === "modern" ? t.textColor + "06" : t.backgroundColor,
        color: t.textColor,
      }}
    >
      <div
        className={`mx-auto ${layoutStyles.maxWidth}`}
        style={{
          backgroundColor: t.backgroundColor,
          minHeight: "100vh",
          borderLeft: t.layout === "classic" ? `4px solid ${t.primaryColor}` : undefined,
          boxShadow: t.layout === "modern" ? `0 0 60px ${t.primaryColor}10` : undefined,
        }}
      >
        {t.logoUrl && (
          <div className={layoutStyles.logo} style={{ borderColor: t.textColor + "15" }}>
            <img src={t.logoUrl} alt="Logo" className="h-8 sm:h-10 object-contain" />
          </div>
        )}
        {t.bannerUrl && (
          <div className={layoutStyles.banner}>
            <img src={t.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
          </div>
        )}
        <div className={layoutStyles.content}>
          {blocks.length === 0 ? (
            <div className="py-12 text-center opacity-50">
              <p>Este checkout ainda não foi configurado.</p>
            </div>
          ) : (
            blocks.map((b, i) => {
              const rendered = renderBlock(b, checkout, t, state, setters, i)
              if (!rendered || !shouldWrapBlock(b.type)) return rendered
              return (
                <div
                  key={`wrap-${i}`}
                  style={getBlockWrapperStyle(t.layout, t.textColor, t.primaryColor)}
                >
                  {rendered}
                </div>
              )
            })
          )}
          <SubmitView
            block={{ id: "main", type: "submit", text: t.buttonText, fullWidth: true }}
            theme={t}
            loading={submitting}
            total={total}
          />
          {error && (
            <div
              className="p-3 rounded-lg text-sm text-center"
              style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}
            >
              {error}
            </div>
          )}
        </div>
        <div className={layoutStyles.footer} style={{ borderColor: t.textColor + "15" }}>
          Powered by <span className="font-semibold">Sellfy</span>
        </div>
      </div>
    </form>
    </>
  )
}
