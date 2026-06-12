import { CheckoutPublicView } from "@/components/public/checkout-public-view"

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
    logoUrl?: string | null
    isDefault: boolean
  }
}

async function fetchCheckout(slug: string): Promise<CheckoutData | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
  try {
    const res = await fetch(`${apiUrl}/checkouts/public/${slug}`, {
      cache: "no-store",
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const checkout = await fetchCheckout(slug)

  if (!checkout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center px-4">
          <h1 className="text-4xl font-bold text-foreground mb-2">404</h1>
          <p className="text-muted-foreground">Produto não encontrado</p>
        </div>
      </div>
    )
  }

  return <CheckoutPublicView checkout={checkout} />
}
