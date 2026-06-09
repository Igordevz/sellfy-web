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

const button = (text: string, fullWidth = true) =>
  b("button", { text, action: "buy", fullWidth } as Partial<Block>)

const price = (showOriginal = false, originalPrice?: number) =>
  b("price", { showOriginal, originalPrice } as Partial<Block>)

const payment = (methods: ("pix" | "credit" | "boleto")[] = ["pix", "credit"]) =>
  b("payment", { methods, defaultMethod: "pix", showInstallments: true, maxInstallments: 12 } as Partial<Block>)

const customerInfo = () =>
  b("customer-info", { requireName: true, requireEmail: true, requireDocument: true, requirePhone: true } as Partial<Block>)

const orderSummary = () =>
  b("order-summary", { showProductImage: true, showDiscount: true } as Partial<Block>)

const orderBump = (title: string, description: string, price: number, originalPrice?: number) =>
  b("order-bump", { title, description, price, originalPrice } as Partial<Block>)

const submit = (text = "Pagar agora") =>
  b("submit", { text, fullWidth: true } as Partial<Block>)

const benefits = (items: string[], icon: "check" | "star" | "zap" | "shield" = "check") =>
  b("benefits", { items, icon } as Partial<Block>)

const testimonial = (t: string, author: string, role = "") =>
  b("testimonial", { text: t, author, role } as Partial<Block>)

const countdown = (minutes: number, label: string) =>
  b("countdown", { minutes, label } as Partial<Block>)

export const CHECKOUT_TEMPLATES: CheckoutTemplate[] = [
  {
    id: "blank",
    name: "Em branco",
    description: "Comece do zero com um canvas vazio",
    tag: "Recomendado para customização total",
    preview: { primary: "#94a3b8", background: "#ffffff", text: "#0f172a", button: "#0f172a" },
    theme: {
      layout: "classic",
      fontFamily: "Inter",
      primaryColor: "#0f172a",
      backgroundColor: "#ffffff",
      textColor: "#0f172a",
      buttonColor: "#0f172a",
      buttonText: "Pagar agora",
    },
    blocks: (name) => [
      heading(name, "xl", "center"),
      spacer(8),
      orderSummary(),
      spacer(8),
      payment(),
      spacer(8),
      customerInfo(),
      submit("Pagar agora"),
    ],
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean e direto, focado em conversão",
    tag: "E-books, planilhas, mentorias rápidas",
    preview: { primary: "#111827", background: "#ffffff", text: "#111827", button: "#111827" },
    theme: {
      layout: "minimal",
      fontFamily: "Inter",
      primaryColor: "#111827",
      backgroundColor: "#ffffff",
      textColor: "#111827",
      buttonColor: "#111827",
      buttonText: "Finalizar compra",
    },
    blocks: (name) => [
      heading(name, "xl", "center"),
      spacer(8),
      orderSummary(),
      spacer(16),
      payment(["pix", "credit"]),
      spacer(12),
      customerInfo(),
      spacer(8),
      submit("Finalizar compra"),
    ],
  },
  {
    id: "sales",
    name: "Página de Vendas",
    description: "Long-form com benefícios e prova social",
    tag: "Cursos, mentorias, treinamentos",
    preview: { primary: "#00b348", background: "#ffffff", text: "#0f172a", button: "#00b348" },
    theme: {
      layout: "modern",
      fontFamily: "Poppins",
      primaryColor: "#00b348",
      backgroundColor: "#ffffff",
      textColor: "#0f172a",
      buttonColor: "#00b348",
      buttonText: "Quero garantir minha vaga",
    },
    blocks: (name, description) => [
      heading(name, "xl", "center"),
      spacer(8),
      text(description || "Descrição persuasiva do produto.", "center"),
      divider(),
      heading("O que você vai receber", "md", "left"),
      benefits([
        "Acesso vitalício ao conteúdo",
        "Suporte direto pelo WhatsApp",
        "Garantia incondicional de 7 dias",
        "Bônus exclusivos incluídos",
      ]),
      divider(),
      heading("Veja o que dizem nossos alunos", "md", "left"),
      testimonial(
        "Esse curso mudou completamente minha forma de trabalhar. Recomendo demais!",
        "Maria Silva",
        "Aluna do curso"
      ),
      divider(),
      heading("Garanta sua vaga agora", "md", "center"),
      countdown(30, "Oferta de lançamento termina em"),
      spacer(8),
      orderSummary(),
      spacer(8),
      orderBump(
        "E-book: 50 templates de posts",
        "Receba 50 templates prontos para postar nas redes sociais e aumentar suas vendas.",
        27,
        97
      ),
      spacer(8),
      payment(["pix", "credit"]),
      spacer(8),
      customerInfo(),
      submit("Quero garantir minha vaga"),
    ],
  },
  {
    id: "premium",
    name: "Premium",
    description: "Dark mode elegante para high-ticket",
    tag: "Mentorias premium, consultorias, masterminds",
    preview: { primary: "#facc15", background: "#0a0a0a", text: "#fafafa", button: "#facc15" },
    theme: {
      layout: "modern",
      fontFamily: "Montserrat",
      primaryColor: "#facc15",
      backgroundColor: "#0a0a0a",
      textColor: "#fafafa",
      buttonColor: "#facc15",
      buttonText: "Aplicar agora",
    },
    blocks: (name) => [
      heading(name, "xl", "center"),
      spacer(8),
      text("Vagas limitadas para profissionais que querem resultados reais.", "center"),
      countdown(1440, "As inscrições fecham em"),
      divider(),
      heading("Para quem é esse programa", "md", "left"),
      benefits([
        "Profissionais que querem acelerar resultados",
        "Empreendedores em fase de escala",
        "Líderes buscando posicionamento estratégico",
      ], "star"),
      divider(),
      heading("Depoimentos", "md", "left"),
      testimonial(
        "Em 6 meses dobrei meu faturamento. A mentoria vale 10x o investimento.",
        "João Pereira",
        "CEO, Empresa X"
      ),
      testimonial(
        "A metodologia é única. Nunca vi nada igual no mercado.",
        "Ana Costa",
        "Diretora de Marketing"
      ),
      divider(),
      heading("Finalize sua inscrição", "md", "center"),
      orderSummary(),
      spacer(8),
      payment(["credit", "pix"]),
      spacer(8),
      customerInfo(),
      submit("Aplicar agora"),
      text("Pagamento seguro · Garantia incondicional de 7 dias", "center"),
    ],
  },
  {
    id: "bold",
    name: "Bold",
    description: "Colorido e impactante para lançamentos",
    tag: "Lançamentos, promoções, eventos",
    preview: { primary: "#ec4899", background: "#fef3f9", text: "#831843", button: "#ec4899" },
    theme: {
      layout: "modern",
      fontFamily: "Poppins",
      primaryColor: "#ec4899",
      backgroundColor: "#fef3f9",
      textColor: "#831843",
      buttonColor: "#ec4899",
      buttonText: "Quero meu acesso",
    },
    blocks: (name) => [
      text("OFERTA RELÂMPAGO", "center"),
      spacer(4),
      heading(name, "xl", "center"),
      spacer(4),
      text("Não perca essa chance única.", "center"),
      spacer(12),
      countdown(60, "Termina em"),
      spacer(12),
      orderSummary(),
      spacer(12),
      orderBump(
        "Bônus: 5 aulas extras",
        "Mais 5 aulas avançadas para você dominar o assunto por completo.",
        19,
        67
      ),
      spacer(8),
      payment(["pix", "credit"]),
      spacer(8),
      customerInfo(),
      submit("Quero meu acesso"),
    ],
  },
]

export function getTemplate(id: string): CheckoutTemplate | undefined {
  return CHECKOUT_TEMPLATES.find((t) => t.id === id)
}

export const DEFAULT_TEMPLATE_ID = "blank"

export const COLOR_PRESETS = [
  "#0f172a", "#1e293b", "#475569", "#94a3b8", "#cbd5e1",
  "#ffffff", "#f8fafc", "#f1f5f9", "#e2e8f0",
  "#00e567", "#00b348", "#10b981", "#059669",
  "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af",
  "#8b5cf6", "#7c3aed", "#6d28d9",
  "#ec4899", "#db2777", "#be185d",
  "#ef4444", "#dc2626", "#b91c1c",
  "#f59e0b", "#facc15", "#eab308", "#ca8a04",
  "#f97316", "#ea580c",
]
