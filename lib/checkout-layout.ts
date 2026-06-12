export type CheckoutLayoutType = "classic" | "modern" | "minimal"

export interface CheckoutLayoutStyles {
  page: string
  logo: string
  banner: string
  content: string
  blockWrapper: string
  footer: string
  centered: boolean
  maxWidth: string
}

export function getCheckoutLayout(layout: string): CheckoutLayoutStyles {
  switch (layout as CheckoutLayoutType) {
    case "modern":
      return {
        page: "min-h-full",
        logo: "flex justify-center p-5 border-b",
        banner: "h-36 sm:h-44 overflow-hidden",
        content: "px-5 sm:px-8 py-8 sm:py-10 space-y-6 text-center",
        blockWrapper: "rounded-2xl p-4 sm:p-5 shadow-md",
        footer: "py-3 text-center text-[10px] opacity-40 border-t mt-4",
        centered: true,
        maxWidth: "max-w-2xl",
      }
    case "minimal":
      return {
        page: "min-h-full",
        logo: "p-3 border-b",
        banner: "h-24 sm:h-28 overflow-hidden",
        content: "px-3 py-5 space-y-3",
        blockWrapper: "",
        footer: "py-2 text-center text-[10px] opacity-35 mt-2",
        centered: false,
        maxWidth: "max-w-sm",
      }
    case "classic":
    default:
      return {
        page: "min-h-full border-l-4",
        logo: "p-4 border-b",
        banner: "h-32 sm:h-36 overflow-hidden",
        content: "px-5 py-7 space-y-4",
        blockWrapper: "rounded-xl border p-4",
        footer: "py-2.5 text-center text-[10px] opacity-40 border-t",
        centered: false,
        maxWidth: "max-w-xl",
      }
  }
}

/** Estilos inline do wrapper de bloco (payment, order-summary, etc.) */
export function getBlockWrapperStyle(
  layout: string,
  textColor: string,
  primaryColor: string,
): Record<string, string | number> {
  switch (layout as CheckoutLayoutType) {
    case "modern":
      return {
        backgroundColor: textColor + "06",
        border: `1px solid ${textColor}10`,
        borderRadius: 16,
        padding: "16px 20px",
        boxShadow: `0 4px 24px ${primaryColor}12`,
      }
    case "minimal":
      return {
        borderBottom: `1px solid ${textColor}12`,
        paddingBottom: 12,
        marginBottom: 4,
      }
    case "classic":
    default:
      return {
        backgroundColor: textColor + "04",
        border: `1px solid ${textColor}15`,
        borderRadius: 12,
        padding: "14px 16px",
      }
  }
}

export const BLOCK_TYPES_WITH_WRAPPER = new Set([
  "payment",
  "customer-info",
  "order-summary",
  "benefits",
])

export function shouldWrapBlock(type: string): boolean {
  return BLOCK_TYPES_WITH_WRAPPER.has(type)
}
