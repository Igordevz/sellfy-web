"use client"

import { Check, Star, Zap, Shield, Quote, Lock } from "lucide-react"
import { type Block, type BenefitsBlock } from "@/components/dashboard/checkout-blocks"
import { type CheckoutTemplate } from "@/components/dashboard/checkout-templates"
import { resolveCheckoutFont } from "@/lib/checkout-fonts"

const ICON_MAP: Record<BenefitsBlock["icon"], typeof Check> = {
  check: Check,
  star: Star,
  zap: Zap,
  shield: Shield,
}

function sizeClass(size: "sm" | "md" | "lg" | "xl", scale: number) {
  const base = { sm: 11, md: 13, lg: 17, xl: 20 }[size]
  return Math.max(8, base * scale)
}

function renderMiniBlock(
  block: Block,
  productName: string,
  productDescription: string,
  theme: CheckoutTemplate["theme"],
  preview: CheckoutTemplate["preview"],
  scale: number,
  key: string | number
) {
  const font = resolveCheckoutFont(theme.fontFamily)
  const sw = (size: "sm" | "md" | "lg" | "xl") => sizeClass(size, scale)
  const al = (a: "left" | "center" | "right") =>
    a === "center" ? "center" : a === "right" ? "right" : "left"
  const btnTextColor = theme.backgroundColor === "#0c0c0c" || theme.backgroundColor === "#0a0a0a" ? "#0c0c0c" : "#ffffff"

  switch (block.type) {
    case "heading":
      return (
        <div
          key={key}
          style={{
            textAlign: al(block.align) as React.CSSProperties["textAlign"],
            color: theme.textColor,
            fontSize: sw(block.size),
            fontWeight: 700,
            lineHeight: 1.2,
            fontFamily: font,
            letterSpacing: "-0.02em",
          }}
        >
          {block.text.replace("{name}", productName || "Seu Produto")}
        </div>
      )
    case "text":
      return (
        <div
          key={key}
          style={{
            textAlign: al(block.align) as React.CSSProperties["textAlign"],
            color: theme.textColor,
            opacity: 0.65,
            fontSize: Math.max(7, 9 * scale),
            lineHeight: 1.4,
            fontFamily: font,
          }}
        >
          {(block.content || "")
            .replace("{description}", productDescription || "Descrição do produto")
            .slice(0, 90)}
        </div>
      )
    case "divider":
      return (
        <hr
          key={key}
          style={{
            width: "100%",
            border: "none",
            borderTop: `1px ${block.style} ${theme.textColor}18`,
            margin: 0,
          }}
        />
      )
    case "spacer":
      return <div key={key} style={{ height: Math.max(3, block.height * scale * 0.12) }} />
    case "benefits": {
      const Icon = ICON_MAP[block.icon]
      return (
        <div
          key={key}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            padding: Math.max(4, 6 * scale),
            borderRadius: 6,
            backgroundColor: preview.accent || theme.primaryColor + "08",
          }}
        >
          {block.items.slice(0, 3).map((item, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                color: theme.textColor,
                fontSize: Math.max(6, 8 * scale),
                fontFamily: font,
              }}
            >
              <Icon style={{ width: Math.max(6, 8 * scale), height: Math.max(6, 8 * scale), color: theme.primaryColor, flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item}</span>
            </div>
          ))}
        </div>
      )
    }
    case "testimonial":
      return (
        <div
          key={key}
          style={{
            border: `1px solid ${theme.textColor}12`,
            backgroundColor: preview.accent || theme.textColor + "06",
            borderRadius: 8,
            padding: Math.max(5, 8 * scale),
          }}
        >
          <Quote style={{ width: Math.max(7, 9 * scale), height: Math.max(7, 9 * scale), color: theme.primaryColor, marginBottom: 3 }} />
          <div style={{ color: theme.textColor, fontSize: Math.max(6, 7.5 * scale), fontStyle: "italic", lineHeight: 1.35, fontFamily: font }}>
            "{block.text.slice(0, 60)}"
          </div>
        </div>
      )
    case "order-summary":
      return (
        <div
          key={key}
          style={{
            border: `1px solid ${theme.textColor}15`,
            borderRadius: 8,
            padding: Math.max(5, 8 * scale),
            display: "flex",
            alignItems: "center",
            gap: Math.max(4, 6 * scale),
            backgroundColor: preview.accent || "transparent",
          }}
        >
          <div style={{ width: Math.max(18, 28 * scale), height: Math.max(18, 28 * scale), borderRadius: 6, backgroundColor: theme.primaryColor + "18" }} />
          <div style={{ flex: 1 }}>
            <div style={{ height: Math.max(4, 6 * scale), width: "70%", backgroundColor: theme.textColor, borderRadius: 3, opacity: 0.5, marginBottom: 3 }} />
            <div style={{ height: Math.max(3, 5 * scale), width: "40%", backgroundColor: theme.textColor, borderRadius: 2, opacity: 0.25 }} />
          </div>
          <div style={{ color: theme.primaryColor, fontSize: Math.max(8, 11 * scale), fontWeight: 700, fontFamily: font }}>R$97</div>
        </div>
      )
    case "payment":
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {block.methods.slice(0, 2).map((m) => {
            const active = m === block.defaultMethod
            return (
              <div
                key={m}
                style={{
                  border: `1.5px solid ${active ? theme.primaryColor : theme.textColor + "18"}`,
                  borderRadius: 6,
                  padding: `${Math.max(4, 5 * scale)}px ${Math.max(5, 8 * scale)}px`,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  backgroundColor: active ? theme.primaryColor + "0c" : "transparent",
                }}
              >
                <div
                  style={{
                    width: Math.max(6, 8 * scale),
                    height: Math.max(6, 8 * scale),
                    borderRadius: "50%",
                    border: `2px solid ${active ? theme.primaryColor : theme.textColor + "30"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {active && (
                    <div style={{ width: Math.max(3, 4 * scale), height: Math.max(3, 4 * scale), borderRadius: "50%", backgroundColor: theme.primaryColor }} />
                  )}
                </div>
                <span style={{ color: theme.textColor, fontSize: Math.max(7, 9 * scale), fontWeight: 600, fontFamily: font }}>
                  {m === "pix" ? "Pix" : "Cartão"}
                </span>
              </div>
            )
          })}
        </div>
      )
    case "customer-info":
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {[0.85, 0.65].map((w, i) => (
            <div
              key={i}
              style={{
                border: `1px solid ${theme.textColor}15`,
                borderRadius: 5,
                height: Math.max(12, 18 * scale),
                width: `${w * 100}%`,
                backgroundColor: theme.textColor + "04",
              }}
            />
          ))}
        </div>
      )
    case "submit":
      return (
        <div
          key={key}
          style={{
            backgroundColor: theme.buttonColor,
            color: btnTextColor,
            fontSize: Math.max(8, 10 * scale),
            fontWeight: 700,
            padding: `${Math.max(6, 9 * scale)}px ${Math.max(10, 16 * scale)}px`,
            borderRadius: 8,
            fontFamily: font,
            textAlign: "center",
            boxShadow: `0 ${Math.max(2, 4 * scale)}px ${Math.max(8, 14 * scale)}px ${theme.buttonColor}40`,
          }}
        >
          {block.text}
        </div>
      )
    default:
      return null
  }
}

export function TemplatePreview({
  template,
  productName = "",
  productDescription = "",
  scale = 0.55,
  framed = true,
}: {
  template: CheckoutTemplate
  productName?: string
  productDescription?: string
  scale?: number
  framed?: boolean
}) {
  const { theme, blocks, preview } = template
  const rendered = blocks(productName, productDescription).slice(0, 10)
  const font = resolveCheckoutFont(theme.fontFamily)

  const content = (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        fontFamily: font,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {preview.accent && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "35%",
            background: `linear-gradient(180deg, ${preview.accent} 0%, transparent 100%)`,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: Math.max(5, 7 * scale),
          padding: Math.max(10, 14 * scale),
          position: "relative",
        }}
      >
        {rendered.map((block, i) =>
          renderMiniBlock(block, productName, productDescription, theme, preview, scale, i)
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          padding: `${Math.max(4, 6 * scale)}px`,
          borderTop: `1px solid ${theme.textColor}10`,
          opacity: 0.45,
          fontSize: Math.max(5, 7 * scale),
          color: theme.textColor,
        }}
      >
        <Lock style={{ width: Math.max(5, 7 * scale), height: Math.max(5, 7 * scale) }} />
        <span>Pagamento seguro</span>
      </div>
    </div>
  )

  if (!framed) return content

  return (
    <div className="w-full h-full flex items-center justify-center p-2 bg-gradient-to-b from-muted/40 to-muted/10">
      <div
        className="w-full h-full rounded-lg overflow-hidden shadow-md ring-1 ring-black/5"
        style={{ maxHeight: "100%" }}
      >
        {content}
      </div>
    </div>
  )
}
