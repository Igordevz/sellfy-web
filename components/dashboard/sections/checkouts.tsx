"use client"

import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { api } from "@/lib/api"
import { toast } from "sonner"
import {
  ShoppingCart, Loader2, ExternalLink, ArrowLeft, Plus,
  Layout, Type, Palette, Image as ImageIcon, Layers,
  Save, RotateCcw, Globe, Sparkles, Eye, X, Share2, Copy, Check,
  Settings, PenSquare, CheckCircle2, AlertCircle, ChevronRight, Bookmark,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format-currency"
import { ImageUploadField } from "@/components/ui/image-upload-field"
import { BlockEditorPanel } from "@/components/dashboard/block-editor"
import { CheckoutPreview } from "@/components/dashboard/checkout-preview"
import { ColorPicker } from "@/components/dashboard/color-picker"
import { TemplatePicker } from "@/components/dashboard/template-picker"
import { ShareCheckoutModal } from "@/components/dashboard/share-checkout-modal"
import {
  CHECKOUT_TEMPLATES, DEFAULT_TEMPLATE_ID,
  getTemplate, type CheckoutTemplate,
} from "@/components/dashboard/checkout-templates"
import { type Block } from "@/components/dashboard/checkout-blocks"
import {
  type SavedCheckoutTemplate,
  savedTemplateToCheckoutTemplate,
  getTemplateShareUrl,
} from "@/lib/saved-checkout-template"
import { CHECKOUT_FONT_OPTIONS, resolveCheckoutFont } from "@/lib/checkout-fonts"

const LAYOUTS = [
  { value: "classic", label: "Clássico" },
  { value: "modern", label: "Moderno" },
  { value: "minimal", label: "Minimal" },
] as const

const FONTS = CHECKOUT_FONT_OPTIONS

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
  logoUrl?: string | null
  active: boolean
  isDefault: boolean
  products: Product[]
}

const EDITOR_STEPS = [
  { id: "appearance", label: "Aparência", icon: Palette },
  { id: "content", label: "Conteúdo", icon: Layers },
  { id: "review", label: "Revisar", icon: Eye },
] as const

type EditorStep = (typeof EDITOR_STEPS)[number]["id"]
type SaveStatus = "idle" | "saving" | "saved" | "error"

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

function resolveTemplate(id: string, saved: CheckoutTemplate[]): CheckoutTemplate | undefined {
  if (id.startsWith("saved-")) return saved.find((t) => t.id === id)
  return getTemplate(id)
}

function SaveTemplateDialog({
  open, onClose, themeForm, onSaved,
}: {
  open: boolean
  onClose: () => void
  themeForm: CheckoutTheme
  onSaved: (template: SavedCheckoutTemplate) => void
}) {
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setName("")
  }, [open])

  if (!open) return null

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      const res = await api.post<SavedCheckoutTemplate>("/checkout-templates", {
        name: name.trim(),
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
      })
      toast.success("Modelo salvo nos seus modelos!")
      onSaved(res)
      onClose()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao salvar modelo")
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
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">Salvar meu modelo</h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-muted-foreground">
            Dê um nome para reutilizar este layout em outros produtos sem personalizar tudo de novo.
          </p>
          <div>
            <label className="text-xs font-medium text-foreground mb-1.5 block">Nome do modelo</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void handleSave()}
              className="w-full h-10 px-3 rounded-lg bg-secondary/50 border border-border text-sm text-foreground focus:outline-none focus:border-primary"
              placeholder="Ex: Checkout curso premium"
              autoFocus
            />
          </div>
        </div>
        <div className="p-5 border-t border-border flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancelar</Button>
          <Button onClick={() => void handleSave()} disabled={saving || !name.trim()} className="flex-1">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Salvar
          </Button>
        </div>
      </div>
    </div>
  )
}

function ImportTemplateDialog({
  template, onClose, onSaved,
}: {
  template: SavedCheckoutTemplate
  onClose: () => void
  onSaved: () => void
}) {
  const [saving, setSaving] = useState(false)

  const handleImport = async () => {
    setSaving(true)
    try {
      await api.post("/checkout-templates", {
        name: template.name,
        layout: template.layout,
        fontFamily: template.fontFamily,
        primaryColor: template.primaryColor,
        backgroundColor: template.backgroundColor,
        textColor: template.textColor,
        buttonColor: template.buttonColor,
        buttonText: template.buttonText,
        logoUrl: template.logoUrl,
        bannerUrl: template.bannerUrl,
        blocks: template.blocks,
      })
      toast.success("Modelo adicionado aos seus modelos!")
      onSaved()
      onClose()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao importar modelo")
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
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">Modelo compartilhado</h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-foreground font-medium">{template.name}</p>
          <p className="text-sm text-muted-foreground">
            Alguém compartilhou este modelo de checkout com você. Deseja salvá-lo na sua conta para usar nos seus produtos?
          </p>
        </div>
        <div className="p-5 border-t border-border flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">Agora não</Button>
          <Button onClick={() => void handleImport()} disabled={saving} className="flex-1">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bookmark className="w-4 h-4" />}
            Salvar nos meus modelos
          </Button>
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
  const [logoUrl, setLogoUrl] = useState<string | null>(checkout.logoUrl ?? null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setName(checkout.name)
      setLogoUrl(checkout.logoUrl ?? null)
    }
  }, [open, checkout.name, checkout.logoUrl])

  if (!open) return null

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.patch(`/checkouts/${checkout.id}`, { name, logoUrl })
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
              Este nome aparece no painel. A logo será usada em todos os checkouts dos seus produtos.
            </p>
          </div>
          <div>
            <label className="text-xs font-medium text-foreground mb-1.5 block">Logo da loja</label>
            <ImageUploadField
              value={logoUrl}
              onChange={setLogoUrl}
              prefix="store-logo"
              aspectRatio="auto"
              maxSizeMB={2}
              placeholder="Arraste a logo da sua loja"
            />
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
  product, storeLogoUrl, onEdit, onShare,
}: { product: Product; storeLogoUrl?: string | null; onEdit: () => void; onShare: () => void }) {
  const [copied, setCopied] = useState(false)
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
    logoUrl: t.logoUrl || storeLogoUrl || null,
    bannerUrl: t.bannerUrl,
  }
  const isReady = !!theme && (blocks.length > 0)
  const url = typeof window !== "undefined" ? `${window.location.origin}/s/${product.slug}` : `/s/${product.slug}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Não foi possível copiar")
    }
  }

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden hover:border-accent/40 transition-colors">
      <div className="h-28 border-b border-border bg-secondary/20 overflow-hidden">
        <CheckoutPreview theme={safeTheme} product={product} blocks={blocks.slice(0, 4)} />
      </div>
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div>
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-foreground line-clamp-2">{product.name}</p>
            {isReady ? (
              <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" /> Pronto
              </span>
            ) : (
              <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" /> Configurar
              </span>
            )}
          </div>
          <p className="text-lg font-bold text-foreground mt-1">{formatCurrency(product.price)}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <code className="flex-1 text-[10px] font-mono text-muted-foreground truncate bg-secondary/50 px-2 py-1.5 rounded-md">
            /s/{product.slug}
          </code>
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={copyLink} title="Copiar link">
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          </Button>
        </div>
        <div className="flex gap-2 mt-auto pt-1">
          <Button onClick={onEdit} size="sm" className="flex-1 h-8 text-xs">
            <PenSquare className="w-3.5 h-3.5" /> Personalizar
          </Button>
          <Button onClick={onShare} size="sm" variant="outline" className="h-8 w-8 p-0" title="Compartilhar">
            <Share2 className="w-3.5 h-3.5" />
          </Button>
          <Button asChild size="sm" variant="outline" className="h-8 w-8 p-0" title="Abrir">
            <a href={`/s/${product.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </Button>
        </div>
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
              type="button"
              onClick={() => setThemeForm({ ...themeForm, layout: l.value })}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                themeForm.layout === l.value
                  ? "border-accent bg-accent/5"
                  : "border-border hover:border-accent/30"
              }`}
            >
              <div className="w-full h-14 rounded-md mb-2 overflow-hidden border border-border/60 bg-muted/30 relative">
                {l.value === "classic" && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l" />
                )}
                {l.value === "modern" && (
                  <div className="absolute inset-x-2 top-2 h-3 rounded bg-accent/30 mx-auto max-w-[60%]" />
                )}
                {l.value === "minimal" && (
                  <div className="absolute inset-x-4 top-3 space-y-1">
                    <div className="h-1 rounded bg-foreground/20 w-full" />
                    <div className="h-1 rounded bg-foreground/10 w-2/3" />
                  </div>
                )}
                {l.value === "classic" && (
                  <div className="absolute inset-y-2 left-3 right-2 space-y-1 pl-1">
                    <div className="h-1.5 rounded bg-foreground/15 w-3/4" />
                    <div className="h-4 rounded border border-foreground/10 bg-background/50 mt-1" />
                  </div>
                )}
                {l.value === "modern" && (
                  <div className="absolute inset-x-3 bottom-2 h-5 rounded-lg bg-accent/20 shadow-sm" />
                )}
              </div>
              <p className="text-xs font-medium text-foreground">{l.label}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {l.value === "classic" ? "Bordas e estrutura" : l.value === "modern" ? "Centralizado" : "Compacto"}
              </p>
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
              style={{ fontFamily: resolveCheckoutFont(f) }}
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
  product, storeLogoUrl, savedTemplates, onBack, onSaved, onTemplatesChange,
}: {
  product: Product
  storeLogoUrl?: string | null
  savedTemplates: CheckoutTemplate[]
  onBack: () => void
  onSaved: () => void
  onTemplatesChange: () => void
}) {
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
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle")
  const [editorStep, setEditorStep] = useState<EditorStep>("appearance")
  const [showTemplatePicker, setShowTemplatePicker] = useState(false)
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null)
  const [showSaveTemplate, setShowSaveTemplate] = useState(false)
  const [sharingTemplate, setSharingTemplate] = useState<SavedCheckoutTemplate | null>(null)
  const saveInFlight = useRef(false)

  const dirty = JSON.stringify(themeForm) !== JSON.stringify(savedTheme)

  const buildBody = useCallback((form: CheckoutTheme) => ({
    layout: form.layout,
    fontFamily: form.fontFamily,
    primaryColor: form.primaryColor,
    backgroundColor: form.backgroundColor,
    textColor: form.textColor,
    buttonColor: form.buttonColor,
    buttonText: form.buttonText,
    logoUrl: form.logoUrl,
    bannerUrl: form.bannerUrl,
    blocks: form.blocks || [],
  }), [])

  const save = useCallback(async (form: CheckoutTheme = themeForm, silent = false) => {
    if (saveInFlight.current) return
    saveInFlight.current = true
    setSaveStatus("saving")
    try {
      await api.patch(`/checkout-themes/${product.id}`, buildBody(form))
      setSavedTheme(form)
      setSaveStatus("saved")
      if (!silent) toast.success("Salvo")
      onSaved()
    } catch (err: unknown) {
      setSaveStatus("error")
      toast.error((err as { message?: string })?.message || "Erro ao salvar")
    } finally {
      saveInFlight.current = false
    }
  }, [themeForm, product.id, buildBody, onSaved])

  useEffect(() => {
    if (!dirty) return
    const timer = setTimeout(() => { void save(themeForm, true) }, 1500)
    return () => clearTimeout(timer)
  }, [themeForm, dirty, save])

  const reset = () => setThemeForm(savedTheme)

  const confirmApplyTemplate = () => {
    if (!pendingTemplateId) return
    const t = resolveTemplate(pendingTemplateId, savedTemplates)
    if (!t) return
    setThemeForm({
      ...themeForm,
      ...t.theme,
      blocks: t.blocks(product.name, product.description),
    })
    setPendingTemplateId(null)
    setShowTemplatePicker(false)
    toast.success("Modelo aplicado")
  }

  const handleDeleteSavedTemplate = async (id: string) => {
    try {
      await api.delete(`/checkout-templates/${id}`)
      toast.success("Modelo removido")
      onTemplatesChange()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Erro ao remover modelo")
    }
  }

  const previewTheme = {
    layout: themeForm.layout,
    fontFamily: themeForm.fontFamily,
    primaryColor: themeForm.primaryColor,
    backgroundColor: themeForm.backgroundColor,
    textColor: themeForm.textColor,
    buttonColor: themeForm.buttonColor,
    buttonText: themeForm.buttonText,
    logoUrl: themeForm.logoUrl || storeLogoUrl || null,
    bannerUrl: themeForm.bannerUrl,
  }

  const saveStatusLabel = {
    idle: dirty ? "Alterações pendentes…" : "",
    saving: "Salvando…",
    saved: "Salvo automaticamente",
    error: "Erro ao salvar",
  }[saveStatus]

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
              Escolha um ponto de partida — você pode editar tudo depois
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <TemplatePicker
            templates={CHECKOUT_TEMPLATES}
            savedTemplates={savedTemplates}
            selectedId={DEFAULT_TEMPLATE_ID}
            onSelect={(id) => setPendingTemplateId(id)}
            onDeleteSaved={handleDeleteSavedTemplate}
            productName={product.name}
            productDescription={product.description}
          />
        </div>
        {pendingTemplateId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-semibold text-foreground">Substituir conteúdo?</h3>
              <p className="text-sm text-muted-foreground">
                O modelo escolhido vai substituir os blocos e a aparência atuais desta página de venda.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setPendingTemplateId(null)}>Cancelar</Button>
                <Button className="flex-1" onClick={confirmApplyTemplate}>Aplicar modelo</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-foreground truncate">Sua página de venda</h2>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Globe className="w-3 h-3" />
            {product.name} · /s/{product.slug}
          </p>
        </div>
        {saveStatusLabel && (
          <span className={`text-xs ${saveStatus === "error" ? "text-destructive" : "text-muted-foreground"}`}>
            {saveStatus === "saving" && <Loader2 className="w-3 h-3 inline animate-spin mr-1" />}
            {saveStatusLabel}
          </span>
        )}
        <Button variant="outline" size="sm" onClick={() => setShowTemplatePicker(true)}>
          <Sparkles className="w-3.5 h-3.5" /> Modelo
        </Button>
        <Button variant="outline" size="sm" onClick={() => setShowSaveTemplate(true)}>
          <Bookmark className="w-3.5 h-3.5" /> Salvar modelo
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a
            href={typeof window !== "undefined" ? `${window.location.origin}/s/${product.slug}` : `/s/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Testar
          </a>
        </Button>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/50 border border-border w-fit">
        {EDITOR_STEPS.map((step, i) => {
          const Icon = step.icon
          const active = editorStep === step.id
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setEditorStep(step.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {step.label}
              {i < EDITOR_STEPS.length - 1 && !active && <ChevronRight className="w-3 h-3 ml-1 opacity-40" />}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">
        <div className="space-y-3">
          {editorStep === "appearance" && (
            <AppearanceTab themeForm={themeForm} setThemeForm={setThemeForm} />
          )}
          {editorStep === "content" && (
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Como o cliente paga</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Arraste para reordenar os blocos</p>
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
          )}
          {editorStep === "review" && (
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Tudo pronto?</h3>
              <p className="text-sm text-muted-foreground">
                Revise o preview ao lado e teste a página antes de compartilhar com seus clientes.
              </p>
              <ul className="text-sm space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> {themeForm.blocks?.length || 0} blocos configurados</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Layout: {LAYOUTS.find((l) => l.value === themeForm.layout)?.label}</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Preço: {formatCurrency(product.price)}</li>
              </ul>
              <Button asChild className="w-full">
                <a href={`/s/${product.slug}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" /> Abrir página de venda
                </a>
              </Button>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-4 lg:self-start space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <Eye className="w-3.5 h-3.5 text-accent" />
            <h3 className="text-xs font-semibold text-foreground">Preview</h3>
          </div>
          <CheckoutPreview theme={previewTheme} product={product} blocks={themeForm.blocks || []} />
        </div>
      </div>

      {dirty && (
        <div className="sticky bottom-4 z-10">
          <div className="flex items-center gap-2 p-3 rounded-xl border border-border bg-card/95 backdrop-blur-sm shadow-lg">
            <p className="text-sm text-foreground flex-1">Alterações pendentes</p>
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw className="w-3.5 h-3.5" /> Descartar
            </Button>
            <Button size="sm" onClick={() => void save()} disabled={saveStatus === "saving"}>
              <Save className="w-3.5 h-3.5" /> Salvar agora
            </Button>
          </div>
        </div>
      )}

      <SaveTemplateDialog
        open={showSaveTemplate}
        onClose={() => setShowSaveTemplate(false)}
        themeForm={themeForm}
        onSaved={(saved) => {
          onTemplatesChange()
          setSharingTemplate(saved)
        }}
      />

      {sharingTemplate && (
        <ShareCheckoutModal
          title={sharingTemplate.name}
          subtitle="Compartilhe este modelo com outras pessoas"
          url={getTemplateShareUrl(sharingTemplate.shareToken)}
          shareMessage={`Confira meu modelo de checkout: ${sharingTemplate.name}`}
          onClose={() => setSharingTemplate(null)}
        />
      )}
    </div>
  )
}

export function CheckoutsSection() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [checkout, setCheckout] = useState<Checkout | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showEmptyTemplate, setShowEmptyTemplate] = useState(false)
  const [savedRaw, setSavedRaw] = useState<SavedCheckoutTemplate[]>([])
  const [importingTemplate, setImportingTemplate] = useState<SavedCheckoutTemplate | null>(null)

  const savedTemplates = useMemo(
    () => savedRaw.map(savedTemplateToCheckoutTemplate),
    [savedRaw],
  )

  const loadTemplates = async () => {
    try {
      const res = await api.get<SavedCheckoutTemplate[]>("/checkout-templates")
      setSavedRaw(res)
    } catch {
      setSavedRaw([])
    }
  }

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

  useEffect(() => {
    void load()
    void loadTemplates()
  }, [])

  useEffect(() => {
    const token = searchParams.get("importTemplate")
    if (!token) return
    void api.get<SavedCheckoutTemplate>(`/checkout-templates/share/${token}`)
      .then(setImportingTemplate)
      .catch(() => toast.error("Modelo não encontrado ou link expirado"))
  }, [searchParams])

  const closeImport = () => {
    setImportingTemplate(null)
    const params = new URLSearchParams(searchParams.toString())
    params.delete("importTemplate")
    const qs = params.toString()
    router.replace(qs ? `/dashboard?${qs}` : "/dashboard?section=checkouts", { scroll: false })
  }

  const editingProduct = checkout?.products.find((p) => p.id === editingProductId)

  if (editingProduct) {
    return (
      <ProductCheckoutEditor
        product={editingProduct}
        storeLogoUrl={checkout?.logoUrl}
        savedTemplates={savedTemplates}
        onBack={() => setEditingProductId(null)}
        onSaved={load}
        onTemplatesChange={loadTemplates}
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
          <p className="text-sm text-muted-foreground">
            Cada produto tem sua própria página de venda. Clique em <strong className="text-foreground font-medium">Personalizar</strong> para editar.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <ProductCheckoutCard
                key={p.id}
                product={p}
                storeLogoUrl={checkout?.logoUrl}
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
          title={sharingProduct.name}
          subtitle="Link público de compra"
          url={typeof window !== "undefined" ? `${window.location.origin}/s/${sharingProduct.slug}` : `/s/${sharingProduct.slug}`}
          shareMessage={`Olha esse produto: ${sharingProduct.name}`}
          onClose={() => setSharingProduct(null)}
        />
      )}

      {importingTemplate && (
        <ImportTemplateDialog
          template={importingTemplate}
          onClose={closeImport}
          onSaved={() => {
            void loadTemplates()
            closeImport()
          }}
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
