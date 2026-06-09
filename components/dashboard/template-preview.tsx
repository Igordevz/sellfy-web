"use client"

import { Check, Star, Zap, Shield, Quote } from "lucide-react"
import { type Block, type BenefitsBlock } from "@/components/dashboard/checkout-blocks"
import { type CheckoutTemplate } from "@/components/dashboard/checkout-templates"

const ICON_MAP: Record<BenefitsBlock["icon"], typeof Check> = {
  check: Check,
  star: Star,
  zap: Zap,
  shield: Shield,
}

const FONT_SCALE: Record<string, string> = {
  Inter: "'Inter', sans-serif",
  Poppins: "'Poppins', sans-serif",
  Montserrat: "'Montserrat', sans-serif",
}

function sizeClass(size: "sm" | "md" | "lg" | "xl", scale: number) {
  const base = { sm: 12, md: 14, lg: 18, xl: 22 }[size]
  return Math.max(7, base * scale)
}

function renderMiniBlock(
  block: Block,
  productName: string,
  productDescription: string,
  theme: CheckoutTemplate["theme"],
  scale: number,
  key: string | number
) {
  const font = FONT_SCALE[theme.fontFamily] || "Inter, sans-serif"
  const sw = (size: "sm" | "md" | "lg" | "xl") => sizeClass(size, scale)
  const al = (a: "left" | "center" | "right") =>
    a === "center" ? "center" : a === "right" ? "right" : "left"

  switch (block.type) {
    case "heading":
      return (
        <div
          key={key}
          style={{
            textAlign: al(block.align) as any,
            color: theme.textColor,
            fontSize: sw(block.size),
            fontWeight: 700,
            lineHeight: 1.15,
            fontFamily: font,
          }}
        >
          {block.text.replace("{name}", productName || "Nome do Produto")}
        </div>
      )
    case "text":
      return (
        <div
          key={key}
          style={{
            textAlign: al(block.align) as any,
            color: theme.textColor,
            opacity: 0.75,
            fontSize: Math.max(6, 8 * scale),
            lineHeight: 1.3,
            fontFamily: font,
          }}
        >
          {(block.content || "").replace("{description}", productDescription || "Descrição do produto").slice(0, 80)}
        </div>
      )
    case "image":
      if (!block.url) return null
      return (
        <div
          key={key}
          style={{
            width: "100%",
            height: Math.max(30, 50 * scale),
            backgroundColor: theme.primaryColor + "20",
            borderRadius: block.rounded ? 4 : 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: theme.primaryColor,
            fontSize: Math.max(7, 10 * scale),
          }}
        >
          Imagem
        </div>
      )
    case "button":
      return (
        <div
          key={key}
          style={{
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: theme.buttonColor,
              color: "#ffffff",
              fontSize: Math.max(7, 9 * scale),
              fontWeight: 600,
              padding: `${Math.max(4, 6 * scale)}px ${Math.max(8, 14 * scale)}px`,
              borderRadius: 4,
              fontFamily: font,
              width: block.fullWidth ? "100%" : "auto",
              textAlign: "center",
            }}
          >
            {block.text}
          </div>
        </div>
      )
    case "divider":
      return (
        <hr
          key={key}
          style={{
            width: "100%",
            border: "none",
            borderTop: `1px ${block.style} ${theme.textColor}30`,
            margin: 0,
          }}
        />
      )
    case "spacer":
      return <div key={key} style={{ height: Math.max(2, block.height * scale * 0.15) }} />
    case "benefits": {
      const Icon = ICON_MAP[block.icon]
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {block.items.slice(0, 3).map((item, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                color: theme.textColor,
                fontSize: Math.max(6, 7.5 * scale),
                fontFamily: font,
              }}
            >
              <span
                style={{
                  width: Math.max(8, 10 * scale),
                  height: Math.max(8, 10 * scale),
                  borderRadius: "50%",
                  backgroundColor: theme.primaryColor + "25",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon style={{ width: Math.max(5, 6 * scale), height: Math.max(5, 6 * scale), color: theme.primaryColor }} />
              </span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item}
              </span>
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
            border: `1px solid ${theme.textColor}20`,
            backgroundColor: theme.textColor + "08",
            borderRadius: 4,
            padding: Math.max(4, 6 * scale),
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Quote
            style={{
              width: Math.max(6, 8 * scale),
              height: Math.max(6, 8 * scale),
              color: theme.primaryColor,
            }}
          />
          <div
            style={{
              color: theme.textColor,
              fontSize: Math.max(6, 7 * scale),
              fontStyle: "italic",
              lineHeight: 1.3,
              fontFamily: font,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            "{block.text}"
          </div>
          <div
            style={{
              color: theme.textColor,
              fontSize: Math.max(5, 6 * scale),
              fontWeight: 600,
              fontFamily: font,
            }}
          >
            {block.author}
          </div>
        </div>
      )
    case "countdown":
      return (
        <div
          key={key}
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 3,
          }}
        >
          {["00", "00", "00"].map((v, i) => (
            <div
              key={i}
              style={{
                backgroundColor: theme.textColor + "15",
                borderRadius: 3,
                padding: `${Math.max(2, 3 * scale)}px ${Math.max(4, 6 * scale)}px`,
                textAlign: "center",
                minWidth: Math.max(14, 18 * scale),
              }}
            >
              <div
                style={{
                  color: theme.textColor,
                  fontSize: Math.max(8, 10 * scale),
                  fontWeight: 700,
                  fontFamily: font,
                }}
              >
                {v}
              </div>
            </div>
          ))}
        </div>
      )
    case "price":
      return (
        <div
          key={key}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 4,
          }}
        >
          {block.showOriginal && (
            <div
              style={{
                color: theme.textColor,
                opacity: 0.4,
                textDecoration: "line-through",
                fontSize: Math.max(7, 9 * scale),
                fontFamily: font,
              }}
            >
              R$ XX
            </div>
          )}
          <div
            style={{
              color: theme.primaryColor,
              fontSize: Math.max(12, 16 * scale),
              fontWeight: 700,
              fontFamily: font,
            }}
          >
            R$ 99
          </div>
        </div>
      )
    case "order-summary": {
      return (
        <div
          key={key}
          style={{
            border: `1px solid ${theme.textColor}25`,
            borderRadius: 4,
            padding: Math.max(3, 5 * scale),
            display: "flex",
            alignItems: "center",
            gap: Math.max(3, 5 * scale),
          }}
        >
          <div
            style={{
              width: Math.max(14, 22 * scale),
              height: Math.max(14, 22 * scale),
              borderRadius: 3,
              backgroundColor: theme.primaryColor + "20",
            }}
          />
          <div
            style={{
              flex: 1,
              height: Math.max(4, 7 * scale),
              backgroundColor: theme.textColor,
              borderRadius: 2,
              opacity: 0.7,
            }}
          />
          <div
            style={{
              width: Math.max(14, 22 * scale),
              height: Math.max(4, 7 * scale),
              backgroundColor: theme.primaryColor,
              borderRadius: 2,
            }}
          />
        </div>
      )
    }
    case "payment": {
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {block.methods.slice(0, 2).map((m) => (
            <div
              key={m}
              style={{
                border: `1px solid ${m === block.defaultMethod ? theme.primaryColor : theme.textColor + "20"}`,
                borderRadius: 3,
                padding: `${Math.max(2, 3 * scale)}px ${Math.max(3, 5 * scale)}px`,
                display: "flex",
                alignItems: "center",
                gap: 3,
                backgroundColor: m === block.defaultMethod ? theme.primaryColor + "10" : "transparent",
              }}
            >
              <div
                style={{
                  width: Math.max(5, 7 * scale),
                  height: Math.max(5, 7 * scale),
                  borderRadius: "50%",
                  border: `1.5px solid ${m === block.defaultMethod ? theme.primaryColor : theme.textColor + "40"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {m === block.defaultMethod && (
                  <div
                    style={{
                      width: Math.max(2, 4 * scale),
                      height: Math.max(2, 4 * scale),
                      borderRadius: "50%",
                      backgroundColor: theme.primaryColor,
                    }}
                  />
                )}
              </div>
              <div
                style={{
                  color: theme.textColor,
                  fontSize: Math.max(6, 8 * scale),
                  fontWeight: 600,
                  fontFamily: font,
                }}
              >
                {m === "pix" ? "Pix" : m === "credit" ? "Cartão" : "Boleto"}
              </div>
            </div>
          ))}
        </div>
      )
    }
    case "customer-info":
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[1, 2].map((i) => (
            <div
              key={i}
              style={{
                border: `1px solid ${theme.textColor}20`,
                borderRadius: 3,
                height: Math.max(10, 16 * scale),
                backgroundColor: theme.textColor + "05",
              }}
            />
          ))}
        </div>
      )
    case "order-bump":
      return (
        <div
          key={key}
          style={{
            border: `1.5px dashed ${theme.primaryColor}80`,
            borderRadius: 4,
            padding: Math.max(3, 5 * scale),
            display: "flex",
            alignItems: "center",
            gap: Math.max(3, 4 * scale),
            backgroundColor: theme.primaryColor + "08",
          }}
        >
          <div
            style={{
              width: Math.max(6, 9 * scale),
              height: Math.max(6, 9 * scale),
              border: `1.5px solid ${theme.primaryColor}`,
              borderRadius: 2,
            }}
          />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
            <div
              style={{
                height: Math.max(3, 4 * scale),
                width: "60%",
                backgroundColor: theme.textColor,
                borderRadius: 1,
                opacity: 0.6,
              }}
            />
            <div
              style={{
                height: Math.max(3, 4 * scale),
                width: "40%",
                backgroundColor: theme.primaryColor,
                borderRadius: 1,
              }}
            />
          </div>
        </div>
      )
    case "submit":
      return (
        <div
          key={key}
          style={{
            backgroundColor: theme.buttonColor,
            color: "#ffffff",
            fontSize: Math.max(7, 9 * scale),
            fontWeight: 700,
            padding: `${Math.max(4, 6 * scale)}px ${Math.max(8, 14 * scale)}px`,
            borderRadius: 4,
            fontFamily: font,
            textAlign: "center",
          }}
        >
          {block.text}
        </div>
      )
  }
}

export function TemplatePreview({
  template,
  productName = "",
  productDescription = "",
  scale = 0.5,
}: {
  template: CheckoutTemplate
  productName?: string
  productDescription?: string
  scale?: number
}) {
  const { theme, blocks } = template
  const rendered = blocks(productName, productDescription)
  const isModern = theme.layout === "modern"
  const font = FONT_SCALE[theme.fontFamily] || "Inter, sans-serif"
  return (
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
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: Math.max(4, 6 * scale),
          padding: Math.max(8, 12 * scale),
          textAlign: isModern ? "center" : "left",
        }}
      >
        {rendered.slice(0, 12).map((b, i) =>
          renderMiniBlock(b, productName, productDescription, theme, scale, i)
        )}
      </div>
    </div>
  )
}
