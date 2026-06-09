"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Plus, Search, Pencil, Trash2, Loader2, X, Package,
  Image, Link, File as FileIcon, Filter, XCircle,
  ArrowUpDown, Clock, DollarSign, Tag, User,
  ExternalLink, Eye, AlertCircle, FolderDown,
  Share2, Copy, Check, MessageCircle, Twitter, Send, Facebook
} from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import { ProductFormPage } from "./product-form-page";

interface Checkout {
  id: string
  name: string
  slug: string
  active: boolean
  isDefault: boolean
  products?: Array<{ id: string; slug?: string; name: string }>
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "produto"
}

function ShareCheckoutModal({
  product,
  slug,
  onClose,
}: {
  product: Product
  slug: string
  onClose: () => void
}) {
  const origin = typeof window !== "undefined" ? window.location.origin : ""
  const link = `${origin}/s/${slug}`
  const [copied, setCopied] = useState(false)

  const message = encodeURIComponent(`Olha esse produto: ${product.name}`)
  const shareLinks = {
    whatsapp: `https://wa.me/?text=${message}%20${encodeURIComponent(link)}`,
    twitter: `https://twitter.com/intent/tweet?text=${message}&url=${encodeURIComponent(link)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${message}`,
  }

  function copyLink() {
    navigator.clipboard.writeText(link)
    setCopied(true)
    toast.success("Link copiado!")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border rounded-2xl w-full max-w-md shadow-xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <Share2 className="w-4.5 h-4.5 text-accent" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Compartilhar checkout</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{product.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
              Link público
            </label>
            <div className="flex items-stretch gap-2 p-1.5 rounded-lg border border-border bg-secondary/30">
              <code className="flex-1 text-xs font-mono px-2 py-1.5 truncate text-foreground">
                {link}
              </code>
              <button
                onClick={copyLink}
                className="px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copiado" : "Copiar"}
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground block mb-2">
              Compartilhar em
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={shareLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-[#25D366] hover:bg-[#25D366]/5 transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#25D366]/10 flex items-center justify-center group-hover:bg-[#25D366]/20">
                  <MessageCircle className="w-4.5 h-4.5 text-[#25D366]" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">WhatsApp</p>
                  <p className="text-[10px] text-muted-foreground">Mensagem direta</p>
                </div>
              </a>
              <a
                href={shareLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-foreground hover:bg-foreground/5 transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-foreground/10 flex items-center justify-center group-hover:bg-foreground/20">
                  <Twitter className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">X / Twitter</p>
                  <p className="text-[10px] text-muted-foreground">Tweetar agora</p>
                </div>
              </a>
              <a
                href={shareLinks.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-[#0088cc] hover:bg-[#0088cc]/5 transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#0088cc]/10 flex items-center justify-center group-hover:bg-[#0088cc]/20">
                  <Send className="w-4.5 h-4.5 text-[#0088cc]" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">Telegram</p>
                  <p className="text-[10px] text-muted-foreground">Enviar pelo app</p>
                </div>
              </a>
              <a
                href={shareLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-[#1877F2] hover:bg-[#1877F2]/5 transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#1877F2]/10 flex items-center justify-center group-hover:bg-[#1877F2]/20">
                  <Facebook className="w-4.5 h-4.5 text-[#1877F2]" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">Facebook</p>
                  <p className="text-[10px] text-muted-foreground">Compartilhar post</p>
                </div>
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 text-xs text-muted-foreground">
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Quem abrir este link verá seu checkout público pronto para comprar.</span>
          </div>
        </div>
      </div>
    </div>
  )
}

interface Product {
  id: string;
  name: string;
  slug?: string;
  price: number;
  description: string;
  tags: string[];
  productImg: string[];
  producerDisplayName?: string;
  supportEmail?: string;
  salesPageLink?: string;
  productFile?: string;
  createdAt: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
}

type SortField = "name" | "price" | "createdAt";
type SortDir = "asc" | "desc";

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden animate-pulse">
      <div className="aspect-video w-full bg-secondary" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-secondary rounded w-3/4" />
        <div className="h-3 bg-secondary rounded w-1/3" />
        <div className="h-3 bg-secondary rounded w-full" />
        <div className="h-3 bg-secondary rounded w-2/3" />
        <div className="flex justify-between pt-1">
          <div className="h-5 bg-secondary rounded w-20" />
          <div className="h-4 bg-secondary rounded w-12" />
        </div>
      </div>
    </div>
  );
}

export function ProdutosSection() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const searchTimer = useRef<number | null>(null);
  const [tagFilter, setTagFilter] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [checkoutSlugs, setCheckoutSlugs] = useState<Record<string, string>>({});
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null);
  const [shareLoading, setShareLoading] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await api.get<PaginatedResponse<Product>>(`/products?${params}`);
      setProducts(res.data || []);
    } catch {}
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => setSearch(searchInput), 400);
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
  }, [searchInput]);

  const allTags = Array.from(
    new Set(products.flatMap((p) => p.tags))
  ).sort();

  const filtered = [...products]
    .filter((p) => {
      const matchName = p.name.toLowerCase().includes(search.toLowerCase());
      const matchTag = !tagFilter || p.tags.includes(tagFilter);
      const matchPriceMin = !priceMin || p.price >= Number(priceMin);
      const matchPriceMax = !priceMax || p.price <= Number(priceMax);
      return matchName && matchTag && matchPriceMin && matchPriceMax;
    })
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortField === "name") return a.name.localeCompare(b.name) * dir;
      if (sortField === "price") return (a.price - b.price) * dir;
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
    });

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setTagFilter("");
    setPriceMin("");
    setPriceMax("");
  };

  const hasFilters = search || tagFilter || priceMin || priceMax;

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirm(null);
      toast.success("Produto removido");
    } catch {
      toast.error("Erro ao remover produto");
    }
  };

  const loadCheckoutSlugs = useCallback(async () => {
    try {
      const checkout = await api.get<Checkout>("/checkouts/me")
      if (!checkout) {
        setCheckoutSlugs({})
        return
      }
      const map: Record<string, string> = {}
      ;(checkout.products || []).forEach((p: any) => {
        if (p.slug) map[p.id] = p.slug
      })
      setCheckoutSlugs(map)
    } catch {}
  }, [])

  useEffect(() => {
    loadCheckoutSlugs()
  }, [loadCheckoutSlugs])

  const ensureCheckoutAndShare = async (product: Product) => {
    setShareLoading(product.id)
    try {
      let slug = (product as any).slug || checkoutSlugs[product.id]
      if (!slug) {
        // Cria/atualiza product com slug
        const baseSlug = slugify(product.name)
        let candidate = baseSlug
        let attempt = 1
        while (attempt < 10) {
          try {
            await api.patch(`/products/${product.id}`, { slug: candidate })
            slug = candidate
            break
          } catch (err: any) {
            const msg = err?.message || ""
            if (msg.toLowerCase().includes("slug") && msg.toLowerCase().includes("uso")) {
              attempt += 1
              candidate = `${baseSlug}-${attempt}`
              continue
            }
            throw err
          }
        }
        if (slug) {
          setCheckoutSlugs((prev) => ({ ...prev, [product.id]: slug! }))
          // Atualiza o product no state também
          setProducts((prev) =>
            prev.map((p) => p.id === product.id ? { ...p, slug } : p) as any
          )
        }
      }
      if (slug) {
        setSharingProduct(product)
      } else {
        toast.error("Não foi possível preparar o link de checkout")
      }
    } catch (err: any) {
      toast.error(err?.message || "Erro ao preparar checkout")
    } finally {
      setShareLoading(null)
    }
  }

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
  };

  // Form page
  if (formMode) {
    return (
      <ProductFormPage
        product={formMode === "edit" ? editing : null}
        onSave={() => { setFormMode(null); setEditing(null); loadProducts(); }}
        onCancel={() => { setFormMode(null); setEditing(null); }}
        onOpenCheckoutEditor={() => router.push("/dashboard?section=checkouts", { scroll: false })}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-accent transition-all"
            />
            {searchInput && (
              <button
                onClick={() => { setSearchInput(""); setSearch(""); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`h-9 px-3 rounded-lg border text-sm flex items-center gap-1.5 transition-all shrink-0 ${
              showFilters || hasFilters
                ? "bg-accent text-accent-foreground border-accent"
                : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filtros</span>
            {hasFilters && <span className="w-2 h-2 rounded-full bg-accent-foreground" />}
          </button>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="h-9 px-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all shrink-0"
              title="Limpar filtros"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center rounded-lg border border-border overflow-hidden shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 transition-colors ${viewMode === "grid" ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"}`}
              title="Grade"
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor"/><rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor"/><rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/></svg>
            </button>
            <div className="w-px h-5 bg-border" />
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 transition-colors ${viewMode === "list" ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"}`}
              title="Lista"
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="3" rx="1" fill="currentColor"/><rect x="1" y="6.5" width="14" height="3" rx="1" fill="currentColor"/><rect x="1" y="12" width="14" height="3" rx="1" fill="currentColor"/></svg>
            </button>
          </div>
          <button
            onClick={() => { setEditing(null); setFormMode("create"); }}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition-colors shadow-sm shadow-accent/20 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Novo Produto</span>
            <span className="sm:hidden">Novo</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 p-4 rounded-xl bg-secondary/50 border border-border animate-in fade-in slide-in-from-top-2 duration-200">
          {allTags.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                <Tag className="w-3 h-3" /> Tag
              </label>
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="h-9 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
              >
                <option value="">Todas</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Preço mín.
            </label>
            <input
              type="number" min="0" step="0.01"
              placeholder="R$ 0"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              className="h-9 w-28 px-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Preço máx.
            </label>
            <input
              type="number" min="0" step="0.01"
              placeholder="R$ 9999"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              className="h-9 w-28 px-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3" /> Ordenar
            </label>
            <div className="flex items-center gap-1">
              {(["name", "price", "createdAt"] as const).map((field) => (
                <button
                  key={field}
                  onClick={() => toggleSort(field)}
                  className={`h-9 px-2.5 rounded-lg text-xs font-medium border transition-all ${
                    sortField === field
                      ? "bg-accent text-accent-foreground border-accent"
                      : "bg-background text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {field === "name" ? "Nome" : field === "price" ? "Preço" : "Data"}
                  {sortField === field && (sortDir === "asc" ? " ↑" : " ↓")}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Package className="w-8 h-8 opacity-60" />
          </div>
          <p className="text-lg font-medium text-foreground">
            {search || hasFilters ? "Nenhum resultado encontrado" : "Nenhum produto ainda"}
          </p>
          <p className="text-sm mt-1">
            {search || hasFilters
              ? "Tente ajustar sua busca ou limpar os filtros"
              : "Comece criando seu primeiro produto digital"}
          </p>
          {!search && !hasFilters && (
            <button
              onClick={() => { setEditing(null); setFormMode("create"); }}
              className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Criar Produto
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product, index) => (
            <div
              key={product.id}
              className="group bg-card border border-border rounded-xl overflow-hidden hover:border-accent/50 hover:shadow-sm hover:shadow-accent/5 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 50}ms`, animationFillMode: "both" }}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                {product.productImg?.[0] ? (
                  <img
                    src={product.productImg[0]}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Image className="w-12 h-12 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => { e.stopPropagation(); ensureCheckoutAndShare(product); }}
                    disabled={shareLoading === product.id}
                    className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur-sm text-foreground flex items-center justify-center hover:bg-background transition-all disabled:opacity-50"
                    title="Compartilhar checkout"
                  >
                    {shareLoading === product.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setViewingProduct(product); }}
                    className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur-sm text-foreground flex items-center justify-center hover:bg-background transition-all"
                    title="Visualizar"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditing(product); setFormMode("edit"); }}
                    className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur-sm text-foreground flex items-center justify-center hover:bg-background transition-all"
                    title="Editar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteConfirm(product.id); }}
                    className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur-sm text-destructive flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition-all"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {product.productFile && (
                  <div className="absolute bottom-2 left-2">
                    <span className="px-2 py-0.5 rounded-md bg-background/80 backdrop-blur-sm text-[10px] font-medium text-foreground flex items-center gap-1">
                      {product.productFile.startsWith("http") && !product.productFile.includes("product-file")
                        ? <><Link className="w-3 h-3" /> Link</>
                        : <><FileIcon className="w-3 h-3" /> Arquivo</>}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="mb-2">
                  <h3 className="text-sm font-semibold text-foreground leading-tight line-clamp-1 group-hover:text-accent transition-colors">
                    {product.name}
                  </h3>
                  {product.producerDisplayName && (
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <User className="w-3 h-3" /> {product.producerDisplayName}
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-foreground">{formatCurrency(product.price)}</p>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(product.createdAt)}
                  </span>
                </div>
                <button
                  onClick={() => ensureCheckoutAndShare(product)}
                  disabled={shareLoading === product.id}
                  className="w-full mt-3 h-9 px-3 rounded-lg bg-accent text-accent-foreground text-xs font-semibold hover:bg-accent/90 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {shareLoading === product.id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Preparando…
                    </>
                  ) : checkoutSlugs[product.id] ? (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      Compartilhar checkout
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      Criar e compartilhar
                    </>
                  )}
                </button>
                {product.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-3 pt-3 border-t border-border">
                    {product.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="px-1.5 py-0.5 rounded-md bg-secondary text-[10px] text-muted-foreground font-medium">
                        {tag}
                      </span>
                    ))}
                    {product.tags.length > 3 && (
                      <span className="px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        +{product.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Produto</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Produtor</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Preço</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">Tipo</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">Data</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3 w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-secondary shrink-0">
                        {product.productImg?.[0] ? (
                          <img src={product.productImg[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="w-4 h-4 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-sm text-muted-foreground">{product.producerDisplayName || "-"}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-semibold text-foreground">{formatCurrency(product.price)}</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell">
                    {product.productFile ? (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        {product.productFile.startsWith("http") && !product.productFile.includes("product-file")
                          ? <><Link className="w-3 h-3" /> Link</>
                          : <><FileIcon className="w-3 h-3" /> Arquivo</>}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right hidden lg:table-cell">
                    <span className="text-xs text-muted-foreground">{formatDate(product.createdAt)}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => ensureCheckoutAndShare(product)}
                        disabled={shareLoading === product.id}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-all disabled:opacity-50"
                        title="Compartilhar checkout"
                      >
                        {shareLoading === product.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => { setEditing(product); setFormMode("edit"); }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(product.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Excluir produto</h2>
                <p className="text-sm text-muted-foreground">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 h-10 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 h-10 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:bg-destructive/90 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setViewingProduct(null)}>
          <div className="bg-card border border-border rounded-xl w-full max-w-lg mx-4 shadow-xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-video bg-secondary overflow-hidden rounded-t-xl">
              {viewingProduct.productImg?.[0] ? (
                <img src={viewingProduct.productImg[0]} alt={viewingProduct.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Image className="w-16 h-16 text-muted-foreground/30" />
                </div>
              )}
              <button
                onClick={() => setViewingProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-background/80 backdrop-blur-sm text-foreground flex items-center justify-center hover:bg-background transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-foreground">{viewingProduct.name}</h2>
                {viewingProduct.producerDisplayName && (
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                    <User className="w-4 h-4" /> {viewingProduct.producerDisplayName}
                  </p>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-foreground">{formatCurrency(viewingProduct.price)}</span>
                {viewingProduct.tags.length > 0 && (
                  <div className="flex gap-1">
                    {viewingProduct.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-[10px] font-medium">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground mb-1">Descrição</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{viewingProduct.description}</p>
              </div>
              {(viewingProduct.supportEmail || viewingProduct.salesPageLink) && (
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-secondary/50">
                  {viewingProduct.supportEmail && (
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-0.5">E-mail de Suporte</p>
                      <p className="text-sm text-foreground">{viewingProduct.supportEmail}</p>
                    </div>
                  )}
                  {viewingProduct.salesPageLink && (
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-0.5">Página de Vendas</p>
                      <a href={viewingProduct.salesPageLink} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline flex items-center gap-1">
                        {viewingProduct.salesPageLink.replace(/^https?:\/\//, "").slice(0, 25)}…
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}
              {viewingProduct.productFile && (
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">Produto</h3>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                      <FolderDown className="w-5 h-5 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {viewingProduct.productFile.split("/").pop() || "Download"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {viewingProduct.productFile.startsWith("http") && !viewingProduct.productFile.includes("product-file") ? "Link externo" : "Arquivo"}
                      </p>
                    </div>
                    <a
                      href={viewingProduct.productFile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-4 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:bg-accent/90 transition-colors flex items-center gap-1.5 shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" /> Acessar
                    </a>
                  </div>
                </div>
              )}
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> Criado em {formatDate(viewingProduct.createdAt)}
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  onClick={() => {
                    const product = viewingProduct
                    setViewingProduct(null)
                    ensureCheckoutAndShare(product)
                  }}
                  className="flex-1 h-10 px-4 rounded-lg bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Compartilhar checkout
                </button>
                <a
                  href={checkoutSlugs[viewingProduct.id] ? `${typeof window !== "undefined" ? window.location.origin : ""}/s/${checkoutSlugs[viewingProduct.id]}` : "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => { if (!checkoutSlugs[viewingProduct.id]) e.preventDefault() }}
                  className="flex-1 h-10 px-4 rounded-lg border border-border text-sm font-semibold hover:bg-secondary transition-colors flex items-center justify-center gap-2 text-foreground"
                >
                  <ExternalLink className="w-4 h-4" />
                  Abrir checkout
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {sharingProduct && ((sharingProduct as any).slug || checkoutSlugs[sharingProduct.id]) && (
        <ShareCheckoutModal
          product={sharingProduct}
          slug={(sharingProduct as any).slug || checkoutSlugs[sharingProduct.id]}
          onClose={() => setSharingProduct(null)}
        />
      )}
    </div>
  );
}
