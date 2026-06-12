"use client"

import { useEffect, useState, useMemo } from "react"
import { formatCurrency } from "@/lib/format-currency"
import { resolveCheckoutFont } from "@/lib/checkout-fonts"
import { getCheckoutLayout, getBlockWrapperStyle, shouldWrapBlock } from "@/lib/checkout-layout"
import { Check, Star, Zap, Shield, Quote } from "lucide-react"
import { type Block, type BenefitsBlock } from "@/components/dashboard/checkout-blocks"

interface Theme {
  layout: string
  fontFamily: string
  primaryColor: string
  backgroundColor: string
  textColor: string
  buttonColor: string
  buttonText: string
  logoUrl: string | null
  bannerUrl: string | null
}

interface Product {
  name: string
  price: number
  description: string
  productImg: string[]
}

const ICON_MAP: Record<BenefitsBlock["icon"], typeof Check> = {
  check: Check, star: Star, zap: Zap, shield: Shield,
}

function SizeMap(size: "sm" | "md" | "lg" | "xl") {
  return { sm: "text-base", md: "text-lg", lg: "text-2xl", xl: "text-3xl" }[size]
}

function renderBlock(
  block: Block, product: Product, theme: Theme, key: string | number
) {
  switch (block.type) {
    case "heading":
      return (
        <h2
          key={key}
          className={`${SizeMap(block.size)} font-bold ${block.align === "center" ? "text-center" : block.align === "right" ? "text-right" : "text-left"}`}
          style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
        >
          {block.text}
        </h2>
      )
    case "text":
      return (
        <p
          key={key}
          className={`text-sm leading-relaxed ${block.align === "center" ? "text-center" : block.align === "right" ? "text-right" : "text-left"}`}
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
            style={{ maxHeight: 320 }}
          />
        </div>
      )
    case "button":
      return (
        <div
          key={key}
          className={block.fullWidth ? "" : "flex justify-center"}
        >
          <button
            className={`${block.fullWidth ? "w-full" : ""} h-12 px-6 rounded-lg font-semibold text-sm transition-all hover:opacity-90`}
            style={{
              backgroundColor: theme.buttonColor,
              color: "#ffffff",
              fontFamily: theme.fontFamily,
            }}
          >
            {block.text}
          </button>
        </div>
      )
    case "divider":
      return (
        <hr
          key={key}
          className="w-full my-2"
          style={{
            border: "none",
            borderTop: `1px ${block.style} ${theme.textColor}20`,
          }}
        />
      )
    case "spacer":
      return <div key={key} style={{ height: block.height }} />
    case "benefits": {
      const Icon = ICON_MAP[block.icon]
      return (
        <ul key={key} className="space-y-2">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="flex items-center gap-2.5 text-sm"
              style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: theme.primaryColor + "20" }}
              >
                <Icon className="w-3 h-3" style={{ color: theme.primaryColor }} />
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
          className="p-4 rounded-xl border"
          style={{ borderColor: theme.textColor + "15", backgroundColor: theme.textColor + "05" }}
        >
          <Quote className="w-5 h-5 mb-2" style={{ color: theme.primaryColor }} />
          <p
            className="text-sm italic leading-relaxed mb-2"
            style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
          >
            "{block.text}"
          </p>
          <p
            className="text-xs font-semibold"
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
      return <CountdownBlockView key={key} minutes={block.minutes} label={block.label} theme={theme} />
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
      return <OrderSummaryBlockView key={key} block={block} product={product} theme={theme} />
    case "payment":
      return <PaymentBlockView key={key} block={block} product={product} theme={theme} />
    case "customer-info":
      return <CustomerInfoBlockView key={key} block={block} theme={theme} />
    case "order-bump":
      return <OrderBumpBlockView key={key} block={block} theme={theme} />
    case "submit":
      return <SubmitBlockView key={key} block={block} theme={theme} />
  }
}

function OrderSummaryBlockView({ block, product, theme }: { block: any; product: any; theme: any }) {
  return (
    <div
      className="p-3 rounded-lg border space-y-2 text-left"
      style={{ borderColor: theme.textColor + "20" }}
    >
      <div className="flex items-center gap-2.5">
        {block.showProductImage && product.productImg?.[0] && (
          <img
            src={product.productImg[0]}
            alt=""
            className="w-10 h-10 rounded object-cover"
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold truncate" style={{ color: theme.textColor }}>
            {product.name}
          </p>
          <p className="text-[10px] opacity-60" style={{ color: theme.textColor }}>
            1 unidade
          </p>
        </div>
        <p className="text-sm font-bold" style={{ color: theme.textColor }}>
          {formatCurrency(product.price)}
        </p>
      </div>
      <div
        className="h-px"
        style={{ backgroundColor: theme.textColor + "20" }}
      />
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold" style={{ color: theme.textColor }}>
          Total
        </p>
        <p className="text-base font-bold" style={{ color: theme.primaryColor }}>
          {formatCurrency(product.price)}
        </p>
      </div>
    </div>
  )
}

function PaymentBlockView({ block, product, theme }: { block: any; product: any; theme: any }) {
  const methodLabel = (m: string) =>
    m === "pix" ? "Pix" : m === "credit" ? "Cartão de crédito" : "Boleto"
  return (
    <div className="text-left space-y-2">
      <p className="text-xs font-semibold" style={{ color: theme.textColor }}>
        Forma de pagamento
      </p>
      <div className="space-y-1.5">
        {block.methods.map((m: string) => {
          const isActive = m === block.defaultMethod
          return (
            <div
              key={m}
              className="p-2.5 rounded-lg border flex items-center gap-2.5"
              style={{
                borderColor: isActive ? theme.primaryColor : theme.textColor + "20",
                backgroundColor: isActive ? theme.primaryColor + "10" : "transparent",
              }}
            >
              <div
                className="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                style={{ borderColor: isActive ? theme.primaryColor : theme.textColor + "40" }}
              >
                {isActive && (
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                )}
              </div>
              <span className="text-sm flex-1" style={{ color: theme.textColor }}>
                {methodLabel(m)}
              </span>
              {m === "pix" && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: theme.primaryColor + "20", color: theme.primaryColor }}>
                  -{Math.round((1 - product.price / product.price) * 0)}%
                </span>
              )}
              {m === "credit" && block.showInstallments && (
                <span className="text-[10px] opacity-60" style={{ color: theme.textColor }}>
                  em até {block.maxInstallments}x
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CustomerInfoBlockView({ block, theme }: { block: any; theme: any }) {
  const fields: { key: string; label: string; placeholder: string }[] = []
  if (block.requireName) fields.push({ key: "name", label: "Nome completo", placeholder: "Seu nome" })
  if (block.requireEmail) fields.push({ key: "email", label: "Email", placeholder: "seu@email.com" })
  if (block.requireDocument) fields.push({ key: "doc", label: "CPF", placeholder: "000.000.000-00" })
  if (block.requirePhone) fields.push({ key: "phone", label: "Telefone", placeholder: "(00) 00000-0000" })
  return (
    <div className="text-left space-y-2">
      <p className="text-xs font-semibold" style={{ color: theme.textColor }}>
        Seus dados
      </p>
      <div className="space-y-1.5">
        {fields.map((f) => (
          <div
            key={f.key}
            className="h-8 px-2.5 rounded-md border text-[11px] flex items-center opacity-60"
            style={{
              borderColor: theme.textColor + "20",
              color: theme.textColor,
            }}
          >
            {f.placeholder}
          </div>
        ))}
      </div>
    </div>
  )
}

function OrderBumpBlockView({ block, theme }: { block: any; theme: any }) {
  return (
    <div
      className="p-3 rounded-lg border-2 border-dashed text-left"
      style={{ borderColor: theme.primaryColor + "60", backgroundColor: theme.primaryColor + "08" }}
    >
      <div className="flex items-start gap-2.5">
        <div
          className="w-4 h-4 rounded border-2 mt-0.5 flex items-center justify-center shrink-0"
          style={{ borderColor: theme.primaryColor }}
        />
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.primaryColor }}>
            Oferta especial
          </p>
          <p className="text-xs font-semibold mt-0.5" style={{ color: theme.textColor }}>
            {block.title}
          </p>
          <p className="text-[11px] opacity-70 mt-0.5" style={{ color: theme.textColor }}>
            {block.description}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-sm font-bold" style={{ color: theme.primaryColor }}>
              {formatCurrency(block.price)}
            </span>
            {block.originalPrice && (
              <span className="text-[11px] line-through opacity-50" style={{ color: theme.textColor }}>
                {formatCurrency(block.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SubmitBlockView({ block, theme }: { block: any; theme: Theme }) {
  const radius =
    theme.layout === "modern" ? "rounded-2xl" : theme.layout === "minimal" ? "rounded-md" : "rounded-xl"
  const height = theme.layout === "minimal" ? "h-11" : "h-12"
  return (
    <button
      type="button"
      className={`${block.fullWidth ? "w-full" : ""} ${height} px-6 ${radius} font-semibold text-sm transition-all`}
      style={{
        backgroundColor: theme.buttonColor,
        color: "#ffffff",
        boxShadow: theme.layout === "modern" ? `0 4px 20px ${theme.buttonColor}40` : undefined,
      }}
    >
      {block.text}
    </button>
  )
}

function PriceBlockView({
  block, productPrice, theme,
}: {
  block: Extract<Block, { type: "price" }>
  productPrice: number
  theme: Theme
}) {
  return (
    <div className="flex items-baseline gap-3 flex-wrap">
      {block.showOriginal && block.originalPrice && block.originalPrice > productPrice && (
        <span
          className="text-lg line-through opacity-50"
          style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
        >
          {formatCurrency(block.originalPrice)}
        </span>
      )}
      <span
        className="text-3xl font-bold"
        style={{ color: theme.primaryColor, fontFamily: theme.fontFamily }}
      >
        {formatCurrency(productPrice)}
      </span>
    </div>
  )
}

function CountdownBlockView({
  minutes, label, theme,
}: { minutes: number; label: string; theme: Theme }) {
  const [remaining, setRemaining] = useState(minutes * 60)
  useEffect(() => {
    setRemaining(minutes * 60)
    const interval = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    return () => clearInterval(interval)
  }, [minutes])
  const h = Math.floor(remaining / 3600)
  const m = Math.floor((remaining % 3600) / 60)
  const s = remaining % 60
  const Cell = ({ value, unit }: { value: number; unit: string }) => (
    <div
      className="flex flex-col items-center px-3 py-2 rounded-lg min-w-[56px]"
      style={{ backgroundColor: theme.textColor + "10" }}
    >
      <span
        className="text-xl font-bold tabular-nums"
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

export function CheckoutPreview({
  theme, product, blocks,
}: {
  theme: Theme
  product: Product
  blocks: Block[]
}) {
  const safeBlocks = blocks || []
  const resolvedTheme = useMemo(
    () => ({ ...theme, fontFamily: resolveCheckoutFont(theme.fontFamily) }),
    [theme],
  )
  const layout = useMemo(() => getCheckoutLayout(theme.layout), [theme.layout])

  const outerStyle: React.CSSProperties = {
    fontFamily: resolvedTheme.fontFamily,
    backgroundColor: resolvedTheme.backgroundColor,
    color: resolvedTheme.textColor,
    borderLeftColor: theme.layout === "classic" ? resolvedTheme.primaryColor : undefined,
  }

  if (theme.layout === "modern") {
    outerStyle.boxShadow = `0 8px 40px ${resolvedTheme.primaryColor}18`
  }

  return (
    <div
      className={`rounded-xl overflow-hidden border-2 border-border shadow-lg ${layout.page} ${layout.maxWidth} mx-auto`}
      style={outerStyle}
    >
      {resolvedTheme.logoUrl && (
        <div className={layout.logo} style={{ borderColor: resolvedTheme.textColor + "10" }}>
          <img src={resolvedTheme.logoUrl} alt="Logo" className="h-8 object-contain" />
        </div>
      )}
      {resolvedTheme.bannerUrl && (
        <div className={layout.banner}>
          <img src={resolvedTheme.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
        </div>
      )}
      <div className={layout.content}>
        {safeBlocks.length === 0 ? (
          <div className="py-8 text-center text-sm opacity-50">
            Adicione blocos para visualizar o checkout
          </div>
        ) : (
          safeBlocks.map((b, i) => {
            const rendered = renderBlock(b, product, resolvedTheme, i)
            if (!rendered || !shouldWrapBlock(b.type)) return rendered
            return (
              <div
                key={`wrap-${i}`}
                style={getBlockWrapperStyle(theme.layout, resolvedTheme.textColor, resolvedTheme.primaryColor)}
              >
                {rendered}
              </div>
            )
          })
        )}
      </div>
      <div className={layout.footer} style={{ borderColor: resolvedTheme.textColor + "10" }}>
        Checkout Sellfy
      </div>
    </div>
  )
}
