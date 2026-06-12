import { type Block } from "@/components/dashboard/checkout-blocks"
import { type CheckoutTemplate } from "@/components/dashboard/checkout-templates"

export interface SavedCheckoutTemplate {
  id: string
  name: string
  shareToken: string
  layout: string
  fontFamily: string
  primaryColor: string
  backgroundColor: string
  textColor: string
  buttonColor: string
  buttonText: string
  logoUrl: string | null
  bannerUrl: string | null
  blocks: Block[]
  createdAt?: string
  updatedAt?: string
}

export function savedTemplateToCheckoutTemplate(
  saved: SavedCheckoutTemplate,
): CheckoutTemplate {
  const blocks = Array.isArray(saved.blocks) ? saved.blocks : []
  return {
    id: `saved-${saved.id}`,
    name: saved.name,
    description: "Seu modelo personalizado",
    tag: "Salvo por você",
    preview: {
      primary: saved.primaryColor,
      background: saved.backgroundColor,
      text: saved.textColor,
      button: saved.buttonColor,
    },
    theme: {
      layout: saved.layout as "classic" | "modern" | "minimal",
      fontFamily: saved.fontFamily,
      primaryColor: saved.primaryColor,
      backgroundColor: saved.backgroundColor,
      textColor: saved.textColor,
      buttonColor: saved.buttonColor,
      buttonText: saved.buttonText,
    },
    blocks: () => blocks,
  }
}

export function getTemplateShareUrl(shareToken: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : ""
  return `${origin}/dashboard?section=checkouts&importTemplate=${shareToken}`
}
