import { type Block } from "@/components/dashboard/checkout-blocks"
import { createBlock } from "@/components/dashboard/checkout-blocks"

export interface CheckoutTemplate {
  id: string
  name: string
  description: string
  tag: string
  preview: {
    primary: string
    background: string
    text: string
    button: string
    accent?: string
  }
  theme: {
    layout: "classic" | "modern" | "minimal"
    fontFamily: string
    primaryColor: string
    backgroundColor: string
    textColor: string
    buttonColor: string
    buttonText: string
  }
  blocks: (productName: string, productDescription: string) => Block[]
}

const b = (type: Block["type"], overrides: Partial<Block> = {}): Block => ({
  ...createBlock(type),
  ...overrides,
} as Block)

const heading = (text: string, size: "sm" | "md" | "lg" | "xl" = "md", align: "left" | "center" | "right" = "left") =>
  b("heading", { text, size, align } as Partial<Block>)

const text = (content: string, align: "left" | "center" | "right" = "left") =>
  b("text", { content, align } as Partial<Block>)

const divider = (style: "solid" | "dashed" | "dotted" = "solid") =>
  b("divider", { style } as Partial<Block>)

const spacer = (height: number) => b("spacer", { height } as Partial<Block>)

const payment = (methods: ("pix" | "credit" | "boleto")[] = ["pix", "credit"]) =>
  b("payment", { methods, defaultMethod: "pix", showInstallments: true, maxInstallments: 12 } as Partial<Block>)

const customerInfo = () =>
  b("customer-info", { requireName: true, requireEmail: true, requireDocument: true, requirePhone: true } as Partial<Block>)

const orderSummary = () =>
  b("order-summary", { showProductImage: true, showDiscount: false } as Partial<Block>)

const submit = (text = "Pagar agora") =>
  b("submit", { text, fullWidth: true } as Partial<Block>)

const benefits = (items: string[], icon: "check" | "star" | "zap" | "shield" = "check") =>
  b("benefits", { items, icon } as Partial<Block>)

const testimonial = (t: string, author: string, role = "") =>
  b("testimonial", { text: t, author, role } as Partial<Block>)

export const CHECKOUT_TEMPLATES: CheckoutTemplate[] = [
  {
    id: "blank",
    name: "Essencial",
    description: "Direto ao ponto — ideal para começar",
    tag: "Mais usado",
    preview: { primary: "#0f172a", background: "#ffffff", text: "#334155", button: "#0f172a", accent: "#f8fafc" },
    theme: {
      layout: "classic",
      fontFamily: "Inter",
      primaryColor: "#0f172a",
      backgroundColor: "#ffffff",
      textColor: "#334155",
      buttonColor: "#0f172a",
      buttonText: "Finalizar compra",
    },
    blocks: (name) => [
      spacer(12),
      heading(name, "xl", "center"),
      text("Pagamento seguro e acesso imediato após a confirmação.", "center"),
      spacer(16),
      orderSummary(),
      spacer(12),
      payment(),
      spacer(12),
      customerInfo(),
      submit("Finalizar compra"),
      spacer(8),
    ],
  },
  {
    id: "minimal",
    name: "Conversão",
    description: "Layout enxuto para máxima conversão",
    tag: "E-books e digitais",
    preview: { primary: "#3b82f6", background: "#f8fafc", text: "#1e293b", button: "#2563eb", accent: "#eff6ff" },
    theme: {
      layout: "minimal",
      fontFamily: "Inter",
      primaryColor: "#2563eb",
      backgroundColor: "#f8fafc",
      textColor: "#1e293b",
      buttonColor: "#2563eb",
      buttonText: "Comprar agora",
    },
    blocks: (name) => [
      spacer(16),
      heading(name, "lg", "center"),
      spacer(20),
      orderSummary(),
      spacer(16),
      payment(["pix", "credit"]),
      spacer(12),
      customerInfo(),
      submit("Comprar agora"),
    ],
  },
  {
    id: "sales",
    name: "Vendas",
    description: "Benefícios e prova social para convencer",
    tag: "Cursos e mentorias",
    preview: { primary: "#059669", background: "#ffffff", text: "#14532d", button: "#059669", accent: "#ecfdf5" },
    theme: {
      layout: "modern",
      fontFamily: "Poppins",
      primaryColor: "#059669",
      backgroundColor: "#ffffff",
      textColor: "#14532d",
      buttonColor: "#059669",
      buttonText: "Quero começar",
    },
    blocks: (name, description) => [
      heading(name, "xl", "center"),
      spacer(8),
      text(description || "Tudo o que você precisa em um só lugar.", "center"),
      spacer(16),
      divider(),
      heading("O que está incluso", "md", "left"),
      benefits(["Conteúdo completo e atualizado", "Suporte por e-mail", "Acesso vitalício"]),
      spacer(12),
      testimonial("Resultado real e transformador.", "Cliente verificado", ""),
      spacer(16),
      orderSummary(),
      spacer(12),
      payment(["pix", "credit"]),
      spacer(8),
      customerInfo(),
      submit("Quero começar"),
    ],
  },
  {
    id: "premium",
    name: "Premium",
    description: "Visual sofisticado para alto ticket",
    tag: "Consultorias",
    preview: { primary: "#c9a227", background: "#0c0c0c", text: "#f5f5f5", button: "#c9a227", accent: "#1a1a1a" },
    theme: {
      layout: "modern",
      fontFamily: "Montserrat",
      primaryColor: "#c9a227",
      backgroundColor: "#0c0c0c",
      textColor: "#f5f5f5",
      buttonColor: "#c9a227",
      buttonText: "Garantir minha vaga",
    },
    blocks: (name) => [
      spacer(8),
      text("EXPERIÊNCIA EXCLUSIVA", "center"),
      heading(name, "xl", "center"),
      spacer(8),
      text("Para quem busca resultados de verdade.", "center"),
      spacer(16),
      benefits(["Método comprovado", "Acompanhamento dedicado", "Comunidade seleta"], "star"),
      spacer(16),
      orderSummary(),
      spacer(12),
      payment(["credit", "pix"]),
      spacer(8),
      customerInfo(),
      submit("Garantir minha vaga"),
    ],
  },
  {
    id: "bold",
    name: "Lançamento",
    description: "Visual vibrante para campanhas",
    tag: "Promoções",
    preview: { primary: "#7c3aed", background: "#faf5ff", text: "#4c1d95", button: "#6d28d9", accent: "#ede9fe" },
    theme: {
      layout: "modern",
      fontFamily: "Poppins",
      primaryColor: "#7c3aed",
      backgroundColor: "#faf5ff",
      textColor: "#4c1d95",
      buttonColor: "#6d28d9",
      buttonText: "Garantir meu acesso",
    },
    blocks: (name) => [
      heading(name, "xl", "center"),
      spacer(8),
      text("Oferta disponível por tempo limitado.", "center"),
      spacer(16),
      orderSummary(),
      spacer(16),
      payment(["pix", "credit"]),
      spacer(8),
      customerInfo(),
      submit("Garantir meu acesso"),
    ],
  },
]

export function getTemplate(id: string): CheckoutTemplate | undefined {
  return CHECKOUT_TEMPLATES.find((t) => t.id === id)
}

export const DEFAULT_TEMPLATE_ID = "blank"

export const COLOR_PRESETS = [
  "#0f172a", "#1e293b", "#334155", "#64748b",
  "#ffffff", "#f8fafc", "#f1f5f9",
  "#2563eb", "#3b82f6", "#059669", "#10b981",
  "#7c3aed", "#6d28d9", "#c9a227", "#d97706",
  "#ec4899", "#ef4444", "#0c0c0c",
]
