import {
  Type, Image as ImageIcon, MousePointerClick, Minus, Space,
  ListChecks, Quote, Timer, AlignLeft, CreditCard, User, ShoppingCart, Plus, type LucideIcon,
} from "lucide-react"

export type BlockId = string

export type HeadingBlock = {
  id: BlockId
  type: "heading"
  text: string
  align: "left" | "center" | "right"
  size: "sm" | "md" | "lg" | "xl"
}

export type TextBlock = {
  id: BlockId
  type: "text"
  content: string
  align: "left" | "center" | "right"
}

export type ImageBlock = {
  id: BlockId
  type: "image"
  url: string
  alt: string
  rounded: boolean
}

export type ButtonBlock = {
  id: BlockId
  type: "button"
  text: string
  action: "buy" | "checkout" | "external"
  externalUrl?: string
  fullWidth: boolean
}

export type DividerBlock = {
  id: BlockId
  type: "divider"
  style: "solid" | "dashed" | "dotted"
}

export type SpacerBlock = {
  id: BlockId
  type: "spacer"
  height: number
}

export type BenefitsBlock = {
  id: BlockId
  type: "benefits"
  items: string[]
  icon: "check" | "star" | "zap" | "shield"
}

export type TestimonialBlock = {
  id: BlockId
  type: "testimonial"
  text: string
  author: string
  role: string
}

export type CountdownBlock = {
  id: BlockId
  type: "countdown"
  minutes: number
  label: string
}

export type PriceBlock = {
  id: BlockId
  type: "price"
  showOriginal: boolean
  originalPrice?: number
}

export type PaymentMethod = "pix" | "credit" | "boleto"

export type PaymentBlock = {
  id: BlockId
  type: "payment"
  methods: PaymentMethod[]
  defaultMethod: PaymentMethod
  showInstallments: boolean
  maxInstallments: number
}

export type CustomerInfoBlock = {
  id: BlockId
  type: "customer-info"
  requireEmail: boolean
  requirePhone: boolean
  requireDocument: boolean
  requireName: boolean
}

export type OrderBumpBlock = {
  id: BlockId
  type: "order-bump"
  title: string
  description: string
  price: number
  originalPrice?: number
}

export type OrderSummaryBlock = {
  id: BlockId
  type: "order-summary"
  showProductImage: boolean
  showDiscount: boolean
}

export type SubmitButtonBlock = {
  id: BlockId
  type: "submit"
  text: string
  fullWidth: boolean
}

export type Block =
  | HeadingBlock
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | BenefitsBlock
  | TestimonialBlock
  | CountdownBlock
  | PriceBlock
  | PaymentBlock
  | CustomerInfoBlock
  | OrderBumpBlock
  | OrderSummaryBlock
  | SubmitButtonBlock

export type BlockType = Block["type"]

interface BlockTypeMeta {
  type: BlockType
  label: string
  description: string
  icon: LucideIcon
  group: "conteudo" | "midia" | "layout" | "conversao"
}

export const BLOCK_TYPES: BlockTypeMeta[] = [
  {
    type: "heading",
    label: "Título",
    description: "Cabeçalho em diferentes tamanhos",
    icon: Type,
    group: "conteudo",
  },
  {
    type: "text",
    label: "Texto",
    description: "Parágrafo de texto rico",
    icon: AlignLeft,
    group: "conteudo",
  },
  {
    type: "benefits",
    label: "Benefícios",
    description: "Lista com ícones de check",
    icon: ListChecks,
    group: "conteudo",
  },
  {
    type: "testimonial",
    label: "Depoimento",
    description: "Texto com autor e cargo",
    icon: Quote,
    group: "conteudo",
  },
  {
    type: "image",
    label: "Imagem",
    description: "Upload de imagem",
    icon: ImageIcon,
    group: "midia",
  },
  {
    type: "price",
    label: "Preço",
    description: "Destaque do preço do produto",
    icon: AlignLeft,
    group: "conversao",
  },
  {
    type: "order-summary",
    label: "Resumo do pedido",
    description: "Lista produto, valor e total",
    icon: ShoppingCart,
    group: "conversao",
  },
  {
    type: "payment",
    label: "Pagamento",
    description: "Pix, cartão de crédito ou boleto",
    icon: CreditCard,
    group: "conversao",
  },
  {
    type: "customer-info",
    label: "Dados do cliente",
    description: "Formulário com nome, email, CPF",
    icon: User,
    group: "conversao",
  },
  {
    type: "order-bump",
    label: "Order bump",
    description: "Oferta extra no checkout",
    icon: Plus,
    group: "conversao",
  },
  {
    type: "submit",
    label: "Botão de pagar",
    description: "Finaliza o pagamento",
    icon: MousePointerClick,
    group: "conversao",
  },
  {
    type: "countdown",
    label: "Contador",
    description: "Urgência com tempo limitado",
    icon: Timer,
    group: "conversao",
  },
  {
    type: "divider",
    label: "Divisor",
    description: "Linha separadora",
    icon: Minus,
    group: "layout",
  },
  {
    type: "spacer",
    label: "Espaço",
    description: "Espaço em branco vertical",
    icon: Space,
    group: "layout",
  },
]

export function createBlock(type: BlockType): Block {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  switch (type) {
    case "heading":
      return { id, type, text: "Seu título aqui", align: "center", size: "lg" }
    case "text":
      return { id, type, content: "Adicione um texto descritivo aqui...", align: "left" }
    case "image":
      return { id, type, url: "", alt: "", rounded: true }
    case "button":
      return { id, type, text: "Comprar agora", action: "buy", fullWidth: true }
    case "divider":
      return { id, type, style: "solid" }
    case "spacer":
      return { id, type, height: 32 }
    case "benefits":
      return { id, type, items: ["Acesso vitalício", "Suporte direto", "Garantia de 7 dias"], icon: "check" }
    case "testimonial":
      return {
        id,
        type,
        text: "Este produto mudou minha vida, recomendo muito!",
        author: "Nome do Cliente",
        role: "Cargo ou Empresa",
      }
    case "countdown":
      return { id, type, minutes: 15, label: "Oferta termina em" }
    case "price":
      return { id, type, showOriginal: false, originalPrice: 0 }
    case "payment":
      return {
        id, type,
        methods: ["pix", "credit"],
        defaultMethod: "pix",
        showInstallments: true,
        maxInstallments: 12,
      }
    case "customer-info":
      return {
        id, type,
        requireEmail: true,
        requirePhone: true,
        requireDocument: true,
        requireName: true,
      }
    case "order-bump":
      return {
        id, type,
        title: "Adicione este bônus exclusivo",
        description: "Uma oferta especial para você que está comprando agora.",
        price: 27,
        originalPrice: 97,
      }
    case "order-summary":
      return {
        id, type,
        showProductImage: true,
        showDiscount: true,
      }
    case "submit":
      return { id, type, text: "Pagar agora", fullWidth: true }
  }
}

export function getBlockMeta(type: BlockType): BlockTypeMeta {
  return BLOCK_TYPES.find((b) => b.type === type)!
}

export const BLOCK_GROUPS = [
  { key: "conteudo", label: "Conteúdo" },
  { key: "midia", label: "Mídia" },
  { key: "conversao", label: "Conversão" },
  { key: "layout", label: "Layout" },
] as const
