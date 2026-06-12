"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Wallet,
} from "lucide-react"

import { useAuth } from "@/contexts/auth-context"
import { api } from "@/lib/api"
import { formatCurrency } from "@/lib/format-currency"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { MarketplaceCheckoutPage } from "./marketplace-checkout-page"

interface MarketplaceProduct {
  id: string
  name: string
  slug: string
  price: number
  description: string
  productImg: string[]
  tags: string[]
  producerDisplayName?: string | null
  producerName: string
  supportsPix: boolean
  supportsBalance: boolean
}

interface MarketplaceResponse {
  data: MarketplaceProduct[]
  meta: {
    page: number
    perPage: number
    total: number
    totalPages: number
    availableTags: string[]
  }
}

interface BalanceResponse {
  balance: number
}

function priceRangeToParams(
  range: string,
): { minPrice?: number; maxPrice?: number } {
  if (range === "low") return { minPrice: 0, maxPrice: 97 }
  if (range === "mid") return { minPrice: 98, maxPrice: 297 }
  if (range === "high") return { minPrice: 298 }
  return {}
}

export function MarketplaceSection() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const checkoutProductId = searchParams.get("product")
  const { user } = useAuth()
  const [products, setProducts] = useState<MarketplaceProduct[]>([])
  const [availableTags, setAvailableTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [balanceLoading, setBalanceLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [selectedTag, setSelectedTag] = useState("all")
  const [priceRange, setPriceRange] = useState("all")
  const [balance, setBalance] = useState(0)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 250)

    return () => window.clearTimeout(timeout)
  }, [search])

  useEffect(() => {
    setBalanceLoading(true)
    api
      .get<BalanceResponse>("/payouts/balance")
      .then((response) => setBalance(response.balance))
      .catch((error: any) => {
        toast.error(error?.message || "Não foi possível carregar o saldo Sellfy")
      })
      .finally(() => setBalanceLoading(false))
  }, [])

  const priceParams = useMemo(() => priceRangeToParams(priceRange), [priceRange])

  useEffect(() => {
    if (checkoutProductId) return

    const params = new URLSearchParams({
      page: String(page),
      perPage: "6",
    })

    if (debouncedSearch) params.set("search", debouncedSearch)
    if (selectedTag !== "all") params.set("tags", selectedTag)
    if (typeof priceParams.minPrice === "number") {
      params.set("minPrice", String(priceParams.minPrice))
    }
    if (typeof priceParams.maxPrice === "number") {
      params.set("maxPrice", String(priceParams.maxPrice))
    }
    if (user?.id) params.set("excludeUserId", user.id)

    setLoading(true)
    api
      .get<MarketplaceResponse>(`/products/marketplace?${params.toString()}`)
      .then((response) => {
        setProducts(response.data)
        setAvailableTags(response.meta.availableTags)
        setTotalPages(response.meta.totalPages || 1)
      })
      .catch((error: any) => {
        toast.error(error?.message || "Erro ao carregar o marketplace")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [checkoutProductId, debouncedSearch, page, priceParams, selectedTag, user?.id])

  function openPurchase(product: MarketplaceProduct) {
    router.push(`/dashboard?section=marketplace&product=${product.id}`, { scroll: false })
  }

  if (checkoutProductId) {
    return <MarketplaceCheckoutPage productId={checkoutProductId} />
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/80 bg-card">
          <CardHeader className="gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="size-4 text-primary" />
              <span>Feature nova</span>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-2xl">Descubra produtos de outros criadores</CardTitle>
              <CardDescription className="max-w-2xl text-sm leading-6">
                Navegue por uma vitrine minimalista, compre com Pix ou use seu saldo
                Sellfy para acelerar novas aquisições dentro da plataforma.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <QrCode className="size-4 text-primary" />
                Pix imediato
              </div>
              <p className="text-sm text-muted-foreground">
                Gere o QR Code no ato da compra e acompanhe a confirmação sem sair do
                dashboard.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Wallet className="size-4 text-primary" />
                Saldo Sellfy
              </div>
              <p className="text-sm text-muted-foreground">
                Use o saldo acumulado nas suas vendas para comprar com aprovação
                instantânea.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <ShoppingBag className="size-4 text-primary" />
                Curadoria interna
              </div>
              <p className="text-sm text-muted-foreground">
                Produtos publicados na Sellfy, com checkout ativo e compra pronta para
                acontecer.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card">
          <CardHeader>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="size-4 text-primary" />
              <span>Saldo disponível</span>
            </div>
            <CardTitle className="text-3xl">
              {balanceLoading ? "Carregando..." : formatCurrency(balance)}
            </CardTitle>
            <CardDescription>
              Compras com saldo usam o mesmo valor líquido já disponível para saque.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Status para compra</span>
                <Badge variant={balance > 0 ? "default" : "secondary"}>
                  {balance > 0 ? "Disponível" : "Sem saldo"}
                </Badge>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Quando o seu saldo cobrir o valor do produto, a aprovação acontece na
                hora e o acesso é liberado sem redirecionamento externo.
              </p>
            </div>
            <Link
              href="/dashboard?section=saques"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Gerenciar saldo e saques
              <ArrowUpRight className="size-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80 bg-card">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <CardTitle>Vitrine do marketplace</CardTitle>
              <CardDescription>
                Explore produtos publicados por outros usuários da plataforma.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nome do produto"
                  className="pl-9"
                />
              </div>
              <Select
                value={selectedTag}
                onValueChange={(value) => {
                  setSelectedTag(value)
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-full md:w-52">
                  <SelectValue placeholder="Todas as tags" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as tags</SelectItem>
                  {availableTags.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={priceRange}
                onValueChange={(value) => {
                  setPriceRange(value)
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Faixa de preço" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os preços</SelectItem>
                  <SelectItem value="low">Até R$ 97</SelectItem>
                  <SelectItem value="mid">R$ 98 a R$ 297</SelectItem>
                  <SelectItem value="high">Acima de R$ 297</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-2xl border border-border/70 bg-background/50">
                  <Skeleton className="aspect-[16/9] w-full rounded-none" />
                  <div className="space-y-3 p-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <Empty className="border border-dashed border-border bg-background/30 py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ShoppingBag />
                </EmptyMedia>
                <EmptyTitle>Nenhum produto encontrado</EmptyTitle>
                <EmptyDescription>
                  Ajuste a busca ou os filtros para descobrir outros produtos
                  publicados por criadores da Sellfy.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("")
                    setSelectedTag("all")
                    setPriceRange("all")
                    setPage(1)
                  }}
                >
                  Limpar filtros
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-col min-h-[380px] overflow-hidden rounded-2xl border border-border/70 bg-background/50 transition-all hover:-translate-y-0.5 hover:border-primary/35"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                      {product.productImg?.[0] ? (
                        <Image
                          src={product.productImg[0]}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 1024px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBag className="size-10 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col flex-1 space-y-4 p-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="gap-1">
                          <QrCode className="size-3" />
                          Pix
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          <Wallet className="size-3" />
                          Saldo Sellfy
                        </Badge>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <Store className="size-3.5" />
                          <span>{product.producerDisplayName || product.producerName}</span>
                        </div>
                        <h3 className="line-clamp-2 text-lg font-semibold tracking-tight">
                          {product.name}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                          {product.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 max-h-16 overflow-hidden">
                        {product.tags.slice(0, 10).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
                          >
                            <Tag className="size-3" />
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                            A partir de
                          </p>
                          <p className="text-2xl font-semibold tracking-tight">
                            {formatCurrency(product.price)}
                          </p>
                        </div>
                        <Link
                          href={`/s/${product.slug}`}
                          target="_blank"
                          className="text-sm font-medium text-muted-foreground hover:text-foreground"
                        >
                          Ver público
                        </Link>
                      </div>

                      <Button className="w-full" onClick={() => openPurchase(product)}>
                        Comprar agora
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 border-t border-border/70 pt-4 text-sm md:flex-row md:items-center md:justify-between">
                <p className="text-muted-foreground">
                  Página {page} de {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="size-4" />
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    disabled={page >= totalPages}
                  >
                    Próxima
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
