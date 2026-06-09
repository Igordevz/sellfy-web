"use client"

import { useState, useEffect, useMemo } from "react"
import { api } from "@/lib/api"
import { toast } from "sonner"
import {
  ShoppingCart, Loader2, ExternalLink, ArrowLeft, Plus,
  Layout, Type, Palette, Image as ImageIcon, Layers,
  Save, RotateCcw, Globe, Sparkles, Eye, X, Share2, Copy, Check,
  MessageCircle, Twitter, Send, Facebook, Settings, PenSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ImageUploadField } from "@/components/ui/image-upload-field"
import { BlockEditorPanel } from "@/components/dashboard/block-editor"
import { CheckoutPreview } from "@/components/dashboard/checkout-preview"
import { ColorPicker } from "@/components/dashboard/color-picker"
import { TemplatePicker } from "@/components/dashboard/template-picker"
import {
  CHECKOUT_TEMPLATES, DEFAULT_TEMPLATE_ID,
  getTemplate,
} from "@/components/dashboard/checkout-templates"
import { type Block } from "@/components/dashboard/checkout-blocks"

const LAYOUTS = [
  { value: "classic", label: "Clássico" },
  { value: "modern", label: "Moderno" },
  { value: "minimal", label: "Minimal" },
] as const

const FONTS = ["Inter", "Poppins", "Roboto", "Montserrat", "Open Sans", "Lato"] as const

interface Product {
  id: string
  name: string
  slug: string
  price: number
  description: string
  productImg: string[]
  checkoutTheme?: CheckoutTheme | null
}

interface CheckoutTheme {
  id: string
  layout: string
  fontFamily: string
  primaryColor: string
  backgroundColor: string
  textColor: string
  buttonColor: string
  buttonText: string
  logoUrl: string | null
  bannerUrl: string | null
  blocks: Block[] | null
}

interface Checkout {
  id: string
  name: string
  slug: string
  active: boolean
  isDefault: boolean
  products: Product[]
}

const DEFAULT_THEME: Omit<CheckoutTheme, "id"> = {
  layout: "classic",
  fontFamily: "Inter",
  primaryColor: "#0f172a",
  backgroundColor: "#ffffff",
  textColor: "#0f172a",
  buttonColor: "#0f172a",
  buttonText: "Comprar agora",
  logoUrl: null,
  bannerUrl: null,
  blocks: [],
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "produto"
}

function ShareCheckoutModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== "undefined"
    ? `${window.location.origin}/s/${product.slug}`
    : `/s/${product.slug}`
  const message = encodeURIComponent(`Olha esse produto: ${product.name}`)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Não foi possível copiar")
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-accent" />
            <h2 className="text-base font-semibold text-foreground">Compartilhar checkout</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-foreground mb-1.5">{product.name}</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-10 px-3 rounded-lg bg-secondary/50 border border-border text-sm text-foreground flex items-center font-mono truncate">
                {url}
              </div>
              <Button onClick={copy} size="sm" className="h-10 px-3">
                {copied ? <><Check className="w-4 h-4" /> Copiado</> : <><Copy className="w-4 h-4" /> Copiar</>}
              </Button>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-2">Compartilhar via</p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/?text=${message}%20${encodeURIComponent(url)}`}
                target="_blank" rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-[#25D366] text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${message}`}
                target="_blank" rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-[#0088cc] text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Telegram
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${message}&url=${encodeURIComponent(url)}`}
                target="_blank" rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-black text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Twitter className="w-4 h-4" /> X / Twitter
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                target="_blank" rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-[#1877F2] text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Facebook className="w-4 h-4" /> Facebook
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StoreHeader({ checkout, onEdit }: { checkout: Checkout; onEdit: () => void }) {
  const productCount = checkout.products.length

  return (
    <div className="flex items-center justify-between gap-2">
      <div>
        <h1 className="text-sm font-semibold text-foreground">{checkout.name}</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          {productCount} produto{productCount !== 1 ? "s" : ""} · sellfy.app/s/&lt;produto&gt;
        </p>
      </div>
      <Button variant="ghost" size="sm" onClick={onEdit} className="h-7 px-2 text-xs">
        <Settings className="w-3 h-3 mr-1" /> Loja
      </Button>
    </div>
  )
}

function StoreSettingsDialog({ checkout, open, onClose, onSaved }: {
  checkout: Checkout; open: boolean; onClose: () => void; onSaved: () => void
}) {
  const [name, setName] = useState(checkout.name)
  const [saving, setSaving] = useState(false)

  useEffect(() => { if (open) setName(checkout.name) }, [open, checkout.name])

  if (!open) return null

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.patch(`/checkouts/${checkout.id}`, { name })
      toast.success("Configurações salvas")
      onSaved()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || "Erro ao salvar")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Configurações da loja</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-foreground mb-1.5 block">Nome da loja</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-secondary/50 border border-border text-sm text-foreground focus:outline-none focus:border-accent"
              placeholder="Minha loja"
            />
            <p className="text-xs text-muted-foreground mt-1.5">
              Este nome aparece no painel. A loja é sua e não pode ser removida.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-accent/5 border border-accent/20">
            <p className="text-xs text-foreground flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-accent" />
              Esta é sua loja padrão e não pode ser removida.
            </p>
          </div>
        </div>
        <div className="p-5 border-t border-border flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancelar</Button>
          <Button onClick={handleSave} disabled={saving || !name.trim()} className="flex-1">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Salvar
          </Button>
        </div>
      </div>
    </div>
  )
}

function ProductCheckoutCard({
  product, onEdit, onShare,
}: { product: Product; onEdit: () => void; onShare: () => void }) {
  const theme = product.checkoutTheme
  const t: CheckoutTheme = (theme as CheckoutTheme) ?? { id: "", ...DEFAULT_THEME, blocks: [] }
  const blocks = Array.isArray(t.blocks) ? t.blocks : []
  const safeTheme = {
    layout: t.layout,
    fontFamily: t.fontFamily,
    primaryColor: t.primaryColor,
    backgroundColor: t.backgroundColor,
    textColor: t.textColor,
    buttonColor: t.buttonColor,
    buttonText: t.buttonText,
    logoUrl: t.logoUrl,
    bannerUrl: t.bannerUrl,
  }
  const isReady = !!theme
  const layoutLabel = LAYOUTS.find((l) => l.value === t.layout)?.label || t.layout

  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors group">
      <div className="w-12 h-12 rounded-md border border-border bg-secondary/30 shrink-0 overflow-hidden">
        <CheckoutPreview theme={safeTheme} product={product} blocks={blocks} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
          {isReady ? (
            <span className="text-[10px] text-accent shrink-0">configurado</span>
          ) : (
            <span className="text-[10px] text-muted-foreground shrink-0">padrão</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate mt-0.5">
          /s/{product.slug}
        </p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button onClick={onEdit} size="sm" variant="ghost" className="h-7 px-2 text-xs">
          Editar
        </Button>
        <Button onClick={onShare} size="sm" variant="ghost" className="h-7 w-7 p-0" title="Compartilhar">
          <Share2 className="w-3 h-3" />
        </Button>
        <Button asChild size="sm" variant="ghost" className="h-7 w-7 p-0" title="Abrir">
          <a href={`/s/${product.slug}`} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="w-3 h-3" />
          </a>
        </Button>
      </div>
    </div>
  )
}

function AppearanceTab({
  themeForm, setThemeForm,
}: {
  themeForm: CheckoutTheme
  setThemeForm: React.Dispatch<React.SetStateAction<CheckoutTheme>>
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">Layout</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {LAYOUTS.map((l) => (
            <button
              key={l.value}
              onClick={() => setThemeForm({ ...themeForm, layout: l.value })}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                themeForm.layout === l.value
                  ? "border-accent bg-accent/5"
                  : "border-border hover:border-accent/30"
              }`}
            >
              <div
                className="w-full h-12 rounded-md mb-2"
                style={{
                  background: l.value === "classic"
                    ? "linear-gradient(to right, #f1f5f9 50%, transparent 50%)"
                    : l.value === "modern"
                    ? "linear-gradient(180deg, transparent 50%, #f1f5f9 50%)"
                    : "#f8fafc",
                }}
              />
              <p className="text-xs font-medium text-foreground">{l.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">Fonte</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {FONTS.map((f) => (
            <button
              key={f}
              onClick={() => setThemeForm({ ...themeForm, fontFamily: f })}
              className={`p-2.5 rounded-lg border-2 text-xs font-medium transition-all ${
                themeForm.fontFamily === f
                  ? "border-accent bg-accent/5"
                  : "border-border hover:border-accent/30"
              }`}
              style={{ fontFamily: f }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">Cores</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {([
            { key: "primaryColor", label: "Primária" },
            { key: "backgroundColor", label: "Fundo" },
            { key: "textColor", label: "Texto" },
            { key: "buttonColor", label: "Botão" },
          ] as const).map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/50">
              <span className="text-xs text-muted-foreground">{label}</span>
              <ColorPicker
                value={(themeForm as any)[key]}
                onChange={(v) => setThemeForm({ ...themeForm, [key]: v })}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">Logo & Banner</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-muted-foreground mb-1.5">Logo</p>
            <ImageUploadField
              value={themeForm.logoUrl}
              onChange={(url) => setThemeForm({ ...themeForm, logoUrl: url })}
              prefix="checkout-logo"
              aspectRatio="auto"
              maxSizeMB={2}
              placeholder="Arraste o logo"
            />
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1.5">Banner</p>
            <ImageUploadField
              value={themeForm.bannerUrl}
              onChange={(url) => setThemeForm({ ...themeForm, bannerUrl: url })}
              prefix="checkout-banner"
              aspectRatio="banner"
              maxSizeMB={5}
              placeholder="Arraste o banner"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductCheckoutEditor({
  product, onBack, onSaved,
}: { product: Product; onBack: () => void; onSaved: () => void }) {
  const initial = useMemo(() => {
    const t = product.checkoutTheme
    return {
      id: t?.id || "",
      layout: t?.layout || DEFAULT_THEME.layout,
      fontFamily: t?.fontFamily || DEFAULT_THEME.fontFamily,
      primaryColor: t?.primaryColor || DEFAULT_THEME.primaryColor,
      backgroundColor: t?.backgroundColor || DEFAULT_THEME.backgroundColor,
      textColor: t?.textColor || DEFAULT_THEME.textColor,
      buttonColor: t?.buttonColor || DEFAULT_THEME.buttonColor,
      buttonText: t?.buttonText || DEFAULT_THEME.buttonText,
      logoUrl: t?.logoUrl || null,
      bannerUrl: t?.bannerUrl || null,
      blocks: Array.isArray(t?.blocks) ? (t!.blocks as Block[]) : [],
    } as CheckoutTheme
  }, [product.id])

  const [themeForm, setThemeForm] = useState<CheckoutTheme>(initial)
  const [savedTheme, setSavedTheme] = useState<CheckoutTheme>(initial)
  const [saving, setSaving] = useState(false)
  const [showTemplatePicker, setShowTemplatePicker] = useState(false)

  const dirty = JSON.stringify(themeForm) !== JSON.stringify(savedTheme)

  const save = async () => {
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        layout: themeForm.layout,
        fontFamily: themeForm.fontFamily,
        primaryColor: themeForm.primaryColor,
        backgroundColor: themeForm.backgroundColor,
        textColor: themeForm.textColor,
        buttonColor: themeForm.buttonColor,
        buttonText: themeForm.buttonText,
        logoUrl: themeForm.logoUrl,
        bannerUrl: themeForm.bannerUrl,
        blocks: themeForm.blocks || [],
      }
      await api.patch(`/checkout-themes/${product.id}`, body)
      setSavedTheme(themeForm)
      toast.success("Salvo")
      onSaved()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao salvar")
    } finally {
      setSaving(false)
    }
  }

  const reset = () => setThemeForm(savedTheme)

  const applyTemplate = (templateId: string) => {
    const t = getTemplate(templateId)
    if (!t) return
    setThemeForm({
      ...themeForm,
      ...t.theme,
      blocks: t.blocks(product.name, product.description),
    })
    setShowTemplatePicker(false)
  }

  const previewTheme = {
    layout: themeForm.layout,
    fontFamily: themeForm.fontFamily,
    primaryColor: themeForm.primaryColor,
    backgroundColor: themeForm.backgroundColor,
    textColor: themeForm.textColor,
    buttonColor: themeForm.buttonColor,
    buttonText: themeForm.buttonText,
    logoUrl: themeForm.logoUrl,
    bannerUrl: themeForm.bannerUrl,
  }

  if (showTemplatePicker) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => setShowTemplatePicker(false)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Trocar modelo</h2>
            <p className="text-sm text-muted-foreground">
              Substitui o conteúdo atual pelo modelo escolhido
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <TemplatePicker
            templates={CHECKOUT_TEMPLATES}
            selectedId={DEFAULT_TEMPLATE_ID}
            onSelect={applyTemplate}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-foreground truncate">{product.name}</h2>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Globe className="w-3 h-3" />
            /s/{product.slug}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowTemplatePicker(true)}>
          <Sparkles className="w-3.5 h-3.5" /> Modelo
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a
            href={typeof window !== "undefined" ? `${window.location.origin}/s/${product.slug}` : `/s/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Abrir
          </a>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">
        <Tabs defaultValue="content" className="space-y-4">
          <TabsList>
            <TabsTrigger value="content">
              <Layers className="w-3.5 h-3.5" /> Conteúdo
            </TabsTrigger>
            <TabsTrigger value="appearance">
              <Palette className="w-3.5 h-3.5" /> Aparência
            </TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-3">
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Blocos</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Arraste para reordenar
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {themeForm.blocks?.length || 0} bloco{(themeForm.blocks?.length || 0) !== 1 ? "s" : ""}
                </span>
              </div>
              <BlockEditorPanel
                blocks={themeForm.blocks || []}
                onChange={(blocks) => setThemeForm({ ...themeForm, blocks })}
                productPrice={product.price}
              />
            </div>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-3">
            <AppearanceTab themeForm={themeForm} setThemeForm={setThemeForm} />
          </TabsContent>
        </Tabs>

        <div className="lg:sticky lg:top-4 lg:self-start space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <Eye className="w-3.5 h-3.5 text-accent" />
            <h3 className="text-xs font-semibold text-foreground">Preview</h3>
          </div>
          <CheckoutPreview
            theme={previewTheme}
            product={product}
            blocks={themeForm.blocks || []}
          />
        </div>
      </div>

      {dirty && (
        <div className="sticky bottom-4 z-10">
          <div className="flex items-center gap-2 p-3 rounded-xl border border-accent/30 bg-accent/5 backdrop-blur-sm shadow-lg">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <p className="text-sm text-foreground flex-1">Alterações não salvas</p>
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw className="w-3.5 h-3.5" /> Descartar
            </Button>
            <Button size="sm" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Salvar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export function CheckoutsSection() {
  const [checkout, setCheckout] = useState<Checkout | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showEmptyTemplate, setShowEmptyTemplate] = useState(false)

  const load = async () => {
    try {
      const res = await api.get<Checkout>("/checkouts/me")
      setCheckout(res)
    } catch {
      setCheckout(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const editingProduct = checkout?.products.find((p) => p.id === editingProductId)

  if (editingProduct) {
    return (
      <ProductCheckoutEditor
        product={editingProduct}
        onBack={() => setEditingProductId(null)}
        onSaved={load}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-6 h-6 text-accent animate-spin" />
      </div>
    )
  }

  const products = checkout?.products ?? []

  return (
    <div className="space-y-5">
      {checkout && (
        <StoreHeader checkout={checkout} onEdit={() => setShowSettings(true)} />
      )}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/30 p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-secondary mx-auto flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Sua loja ainda não tem produtos
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Crie seu primeiro produto para configurar uma página de checkout personalizada.
            </p>
          </div>
          <Button asChild>
            <a href="/dashboard?section=produtos">
              <Plus className="w-4 h-4" /> Criar produto
            </a>
          </Button>
        </div>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {products.length} página{products.length !== 1 ? "s" : ""} de checkout
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {products.map((p) => (
              <ProductCheckoutCard
                key={p.id}
                product={p}
                onEdit={() => setEditingProductId(p.id)}
                onShare={() => setSharingProduct(p)}
              />
            ))}
          </div>
        </>
      )}

      {checkout && (
        <StoreSettingsDialog
          checkout={checkout}
          open={showSettings}
          onClose={() => setShowSettings(false)}
          onSaved={load}
        />
      )}

      {sharingProduct && (
        <ShareCheckoutModal
          product={sharingProduct}
          onClose={() => setSharingProduct(null)}
        />
      )}

      {showEmptyTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowEmptyTemplate(false)}>
          <div
            className="bg-card border border-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-base font-semibold text-foreground">Modelos de checkout</h2>
              <button onClick={() => setShowEmptyTemplate(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-muted-foreground mb-4">
                Aplique um modelo ao próximo produto que você editar. Você pode customizar tudo depois.
              </p>
              <TemplatePicker
                templates={CHECKOUT_TEMPLATES}
                selectedId={DEFAULT_TEMPLATE_ID}
                onSelect={() => setShowEmptyTemplate(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
