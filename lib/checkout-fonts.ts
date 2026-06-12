import {
  Inter,
  Poppins,
  Roboto,
  Montserrat,
  Open_Sans,
  Lato,
} from "next/font/google"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
})

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
})

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
})

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
})

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-open-sans",
  display: "swap",
})

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
})

/** Classes CSS para aplicar no `<html>` e carregar todas as fontes do checkout */
export const checkoutFontVariables = [
  inter.variable,
  poppins.variable,
  roboto.variable,
  montserrat.variable,
  openSans.variable,
  lato.variable,
].join(" ")

export const CHECKOUT_FONT_OPTIONS = [
  "Inter",
  "Poppins",
  "Roboto",
  "Montserrat",
  "Open Sans",
  "Lato",
] as const

export type CheckoutFontName = (typeof CHECKOUT_FONT_OPTIONS)[number]

const FONT_CSS: Record<CheckoutFontName, string> = {
  Inter: "var(--font-inter), system-ui, sans-serif",
  Poppins: "var(--font-poppins), system-ui, sans-serif",
  Roboto: "var(--font-roboto), system-ui, sans-serif",
  Montserrat: "var(--font-montserrat), system-ui, sans-serif",
  "Open Sans": "var(--font-open-sans), system-ui, sans-serif",
  Lato: "var(--font-lato), system-ui, sans-serif",
}

/** Converte o nome salvo no tema para a stack CSS com a fonte carregada */
export function resolveCheckoutFont(name: string | undefined | null): string {
  if (!name) return FONT_CSS.Inter
  const normalized = name.trim()
  if (normalized in FONT_CSS) return FONT_CSS[normalized as CheckoutFontName]
  // Valores legados já com stack CSS (ex: "Inter, sans-serif")
  if (normalized.includes("var(--font-")) return normalized
  return FONT_CSS.Inter
}
