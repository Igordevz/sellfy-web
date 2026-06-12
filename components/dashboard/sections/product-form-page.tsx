"use client"

import { useState, useRef, useEffect } from "react"
import { api } from "@/lib/api"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Loader2, X, Upload, Link, File as FileIcon,
  AlertCircle, Check, ArrowLeft, ChevronRight, ChevronLeft,
} from "lucide-react"
import { CHECKOUT_TEMPLATES, getTemplate } from "@/components/dashboard/checkout-templates"
import { CheckoutPreview } from "@/components/dashboard/checkout-preview"
import { formatBRLAmount, maskBRLAmountInput, parseBRLAmount } from "@/lib/format-currency"
import { PRODUCT_PRICE_MAX, PRODUCT_PRICE_MIN } from "@/lib/schemas/product"

interface Product {
  id: string
  name: string
  price: number
  description: string
  tags: string[]
  productImg: string[]
  producerDisplayName?: string
  supportEmail?: string
  salesPageLink?: string
  productFile?: string
  createdAt: string
}

interface ProductFormPageProps {
  product?: Product | null
  onSave: () => void
  onCancel: () => void
  onOpenCheckoutEditor?: (productId: string) => void
}

const STEPS = [
  { label: "Produto", description: "Informações principais" },
  { label: "Entrega", description: "Como o cliente recebe" },
  { label: "Checkout", description: "Aparência da página" },
]

export function ProductFormPage({ product, onSave, onCancel, onOpenCheckoutEditor }: ProductFormPageProps) {
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const [form, setForm] = useState({
    name: product?.name || "",
    price: product?.price ? Math.min(product.price, PRODUCT_PRICE_MAX) : 0,
    description: product?.description || "",
    tags: product?.tags.join(", ") || "",
    producerDisplayName: product?.producerDisplayName || "",
    supportEmail: product?.supportEmail || "",
    salesPageLink: product?.salesPageLink || "",
  })

  const [priceInput, setPriceInput] = useState(
    product?.price ? formatBRLAmount(Math.min(product.price, PRODUCT_PRICE_MAX)) : "",
  )

  const [productImgFile, setProductImgFile] = useState<File | null>(null)
  const [productImgPreview, setProductImgPreview] = useState<string>(product?.productImg?.[0] || "")
  const [productImgUploading, setProductImgUploading] = useState(false)
  const [productImgProgress, setProductImgProgress] = useState(0)
  const [imgDragOver, setImgDragOver] = useState(false)
  const productImgInputRef = useRef<HTMLInputElement>(null)

  const [productFileType, setProductFileType] = useState<"link" | "file">(() => {
    if (!product?.productFile) return "link"
    return product.productFile.startsWith("http") && !product.productFile.includes("product-file") ? "link" : "file"
  })
  const [productFileLink, setProductFileLink] = useState(() => {
    if (product?.productFile && product.productFile.startsWith("http") && !product.productFile.includes("product-file")) return product.productFile
    return ""
  })
  const [productFileName, setProductFileName] = useState(() => {
    if (product?.productFile && !(product.productFile.startsWith("http") && !product.productFile.includes("product-file"))) return product.productFile.split("/").pop() || ""
    return ""
  })
  const [productFileBlob, setProductFileBlob] = useState<string>("")
  const [productFileUploading, setProductFileUploading] = useState(false)
  const productFileInputRef = useRef<HTMLInputElement>(null)

  const [selectedTemplateId, setSelectedTemplateId] = useState(product ? "" : CHECKOUT_TEMPLATES[0].id)
  const [selectedTemplatePersonalized, setSelectedTemplatePersonalized] = useState(false)

  const uploadToR2 = async (file: File, prefix: string): Promise<string> => {
    const { presignedUrl, publicUrl } = await api.post<{
      presignedUrl: string; publicUrl: string; key: string
    }>("/upload/presigned", {
      fileName: `${prefix}-${Date.now()}-${file.name}`,
      contentType: file.type,
    })
    await fetch(presignedUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } })
    return publicUrl
  }

  useEffect(() => {
    return () => {
      if (productImgPreview.startsWith("blob:")) URL.revokeObjectURL(productImgPreview)
      if (productFileBlob.startsWith("blob:")) URL.revokeObjectURL(productFileBlob)
    }
  }, [productImgPreview, productFileBlob])

  const handleProductImgFile = (f: File) => {
    if (!f.type.startsWith("image/")) { toast.error("Formato de imagem inválido"); return }
    if (f.size > 5 * 1024 * 1024) { toast.error("Imagem muito grande. Máximo: 5MB"); return }
    if (productImgPreview.startsWith("blob:")) URL.revokeObjectURL(productImgPreview)
    setProductImgFile(f)
    setProductImgPreview(URL.createObjectURL(f))
  }

  const handleProductImgDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setImgDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleProductImgFile(f)
  }

  const handleProductImgInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleProductImgFile(f)
    e.target.value = ""
  }

  const handlePriceChange = (raw: string) => {
    const masked = maskBRLAmountInput(raw, PRODUCT_PRICE_MAX)
    const numeric = parseBRLAmount(masked)
    setPriceInput(masked)
    setForm({ ...form, price: numeric })
  }

  const handlePriceBlur = () => {
    if (form.price > 0) {
      const clamped = Math.min(form.price, PRODUCT_PRICE_MAX)
      setForm({ ...form, price: clamped })
      setPriceInput(formatBRLAmount(clamped))
    } else {
      setPriceInput("")
    }
  }

  const handlePriceFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select()
  }

  const parsedTags = form.tags.split(",").map((t) => t.trim()).filter(Boolean)

  const getPriceError = (price: number): string | null => {
    if (price < PRODUCT_PRICE_MIN) return "O preço mínimo é R$ 5,00"
    if (price > PRODUCT_PRICE_MAX) return "O preço máximo é R$ 100.000,00"
    return null
  }

  const validateStep = (): boolean => {
    setError("")
    if (step === 0) {
      if (!form.name.trim()) { setError("Nome do produto é obrigatório"); return false }
      if (!form.description.trim()) { setError("Descrição é obrigatória"); return false }
      if (!productImgPreview) { setError("Imagem do produto é obrigatória"); return false }
      const priceError = getPriceError(form.price)
      if (priceError) { setError(priceError); return false }
      if (parsedTags.length > 10) { setError("Máximo de 10 tags por produto"); return false }
    }
    return true
  }

  const handleNext = () => {
    if (!validateStep()) return
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  const handleSave = async () => {
    if (!validateStep()) return
    if (!form.name.trim()) { setError("Nome do produto é obrigatório"); return }
    if (!form.description.trim()) { setError("Descrição é obrigatória"); return }
    if (!productImgPreview) { setError("Imagem do produto é obrigatória"); return }
    const priceError = getPriceError(form.price)
    if (priceError) { setError(priceError); return }
    if (parsedTags.length > 10) { setError("Máximo de 10 tags por produto"); return }
    if (form.supportEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.supportEmail)) { setError("E-mail de suporte inválido"); return false }

    setSaving(true)
    setError("")
    try {
      let productImg: string[] = []
      if (productImgFile) {
        setProductImgUploading(true)
        const interval = setInterval(() => setProductImgProgress((p) => Math.min(p + 10, 90)), 200)
        const url = await uploadToR2(productImgFile, "product")
        clearInterval(interval)
        setProductImgProgress(100)
        productImg = [url]
        setProductImgUploading(false)
      } else if (productImgPreview && !productImgPreview.startsWith("blob:")) {
        productImg = [productImgPreview]
      }

      let productFile = ""
      if (productFileType === "link") {
        productFile = productFileLink
      } else if (productFileBlob) {
        setProductFileUploading(true)
        const response = await fetch(productFileBlob)
        const blob = await response.blob()
        const file = new globalThis.File([blob], productFileName || "file", { type: blob.type })
        productFile = await uploadToR2(file, "product-file")
        setProductFileUploading(false)
      } else if (productFileName) {
        productFile = product?.productFile || ""
      }

      const body = {
        name: form.name, price: form.price, description: form.description,
        tags: parsedTags,
        productImg,
        producerDisplayName: form.producerDisplayName || undefined,
        supportEmail: form.supportEmail || undefined,
        salesPageLink: form.salesPageLink || undefined,
        productFile: productFile || undefined,
      }

      let productId = product?.id
      if (product) {
        await api.patch(`/products/${product.id}`, body)
        toast.success("Produto atualizado com sucesso!")
      } else {
        const created = await api.post<{ id: string }>("/products", body)
        productId = created.id
        toast.success("Produto criado com sucesso!")
      }

      if (productId && selectedTemplateId && !selectedTemplatePersonalized) {
        const template = CHECKOUT_TEMPLATES.find((t) => t.id === selectedTemplateId)
        if (template) {
          await api.patch(`/checkout-themes/${productId}`, {
            ...template.theme,
            blocks: template.blocks(form.name, form.description),
          })
        }
      }

      if (selectedTemplatePersonalized && productId) {
        onSave()
        onOpenCheckoutEditor?.(productId)
        return
      }
      onSave()
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || "Erro ao salvar produto")
      toast.error("Erro ao salvar produto")
    } finally {
      setSaving(false)
      setProductImgUploading(false)
      setProductFileUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!product) return
    try {
      await api.delete(`/products/${product.id}`)
      toast.success("Produto removido")
      onSave()
    } catch {
      toast.error("Erro ao remover produto")
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onCancel} className="shrink-0">
          <ArrowLeft className="size-5" />
        </Button>
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            {product ? "Editar produto" : "Novo produto"}
          </h1>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.label} className="flex items-center flex-1">
            <div className={`flex items-center gap-2 ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>
              <div className={`size-7 rounded-full flex items-center justify-center text-xs font-medium border ${
                i < step
                  ? "bg-accent border-accent text-accent-foreground"
                  : i === step
                    ? "border-accent text-accent"
                    : "border-border"
              }`}>
                {i < step ? <Check className="size-3.5" /> : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-3 ${i < step ? "bg-accent" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-destructive/10 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Step 1: Produto */}
      {step === 0 && (
        <div className="space-y-6">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome do produto <span className="text-destructive">*</span></Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Curso Completo de Marketing Digital"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Descrição <span className="text-destructive">*</span></Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              placeholder="Descreva os benefícios e transformação que o produto entrega..."
            />
          </div>

          <div className="space-y-1.5">
            <Label>Imagem do produto <span className="text-destructive">*</span></Label>
            <input
              ref={productImgInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleProductImgInput}
            />
            <div
              onDragOver={(e) => { e.preventDefault(); if (!productImgUploading) setImgDragOver(true) }}
              onDragLeave={() => setImgDragOver(false)}
              onDrop={handleProductImgDrop}
              onClick={() => { if (!productImgUploading) productImgInputRef.current?.click() }}
              className={`relative rounded-lg border-2 border-dashed transition-all cursor-pointer ${
                imgDragOver ? "border-accent bg-accent/5" : "border-muted-foreground/20 hover:border-accent/40"
              } ${productImgPreview ? "p-1.5" : "p-6"}`}
            >
              {productImgPreview ? (
                <div className="relative group inline-flex">
                  <img src={productImgPreview} alt="" className="h-32 rounded object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); productImgInputRef.current?.click() }}
                      className="px-2.5 py-1 bg-white/20 rounded text-white text-xs hover:bg-white/30"
                    >
                      Trocar
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setProductImgFile(null); setProductImgPreview("") }}
                      className="px-2.5 py-1 bg-destructive/80 rounded text-white text-xs hover:bg-destructive"
                    >
                      Remover
                    </button>
                  </div>
                  {productImgUploading && (
                    <div className="absolute bottom-1.5 left-1.5 right-1.5">
                      <div className="h-1 bg-white/30 rounded-full overflow-hidden">
                        <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${productImgProgress}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="size-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Upload className="size-5 text-muted-foreground/60" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-foreground">Clique ou arraste uma imagem</p>
                    <p className="text-xs text-muted-foreground mt-0.5">PNG, JPG até 5MB</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price">Preço</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">R$</span>
                <Input
                  id="price"
                  inputMode="decimal"
                  value={priceInput}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  onFocus={handlePriceFocus}
                  onBlur={handlePriceBlur}
                  placeholder="0,00"
                  className="pl-8"
                />
              </div>
              <p className="text-xs text-muted-foreground">Entre R$ 5,00 e R$ 100.000,00</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tags">Tags <span className="text-muted-foreground font-normal">(máx. 10)</span></Label>
              <Input
                id="tags"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="digital, curso"
              />
              {parsedTags.length > 0 && (
                <div className="flex gap-1 flex-wrap mt-1 max-h-16 overflow-hidden">
                  {parsedTags.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              )}
              {parsedTags.length >= 10 && (
                <p className="text-xs text-amber-600 dark:text-amber-400">Limite de 10 tags atingido</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Entrega */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="space-y-1.5">
            <Label>Entrega do produto</Label>
            <div className="flex gap-2 mb-2">
              <Button
                type="button"
                variant={productFileType === "link" ? "default" : "outline"}
                size="sm"
                onClick={() => setProductFileType("link")}
              >
                <Link className="size-3.5" /> Link
              </Button>
              <Button
                type="button"
                variant={productFileType === "file" ? "default" : "outline"}
                size="sm"
                onClick={() => setProductFileType("file")}
              >
                <FileIcon className="size-3.5" /> Arquivo
              </Button>
            </div>
            {productFileType === "link" ? (
              <Input
                value={productFileLink}
                onChange={(e) => setProductFileLink(e.target.value)}
                placeholder="https://drive.google.com/..."
              />
            ) : (
              <div
                onClick={() => productFileInputRef.current?.click()}
                className="flex items-center gap-3 p-3 rounded-lg border-2 border-dashed cursor-pointer hover:border-accent/40 transition-colors"
              >
                <input
                  ref={productFileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) {
                      if (f.size > 100 * 1024 * 1024) { toast.error("Arquivo muito grande. Máximo: 100MB"); return }
                      setProductFileName(f.name); setProductFileBlob(URL.createObjectURL(f))
                    }
                    e.target.value = ""
                  }}
                />
                <div className="size-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  {productFileName ? (
                    <FileIcon className="size-5 text-accent" />
                  ) : (
                    <Upload className="size-5 text-muted-foreground/50" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  {productFileName ? (
                    <>
                      <p className="text-sm font-medium text-foreground truncate">{productFileName}</p>
                      <p className="text-xs text-muted-foreground">Clique para trocar</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-foreground">Selecionar arquivo</p>
                      <p className="text-xs text-muted-foreground">PDF, ZIP, MP4 — Máx. 100MB</p>
                    </>
                  )}
                </div>
                {productFileName && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setProductFileName(""); setProductFileBlob("") }}
                    className="size-7 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}
            {productFileUploading && (
              <div className="h-1 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full animate-pulse" style={{ width: "60%" }} />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="salesPage">Página de vendas</Label>
            <Input
              id="salesPage"
              value={form.salesPageLink}
              onChange={(e) => setForm({ ...form, salesPageLink: e.target.value })}
              placeholder="https://www.youtube.com/@..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="supportEmail">E-mail de suporte</Label>
              <Input
                id="supportEmail"
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                placeholder="exemplo@email.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="producerName">Nome do produtor</Label>
              <Input
                id="producerName"
                value={form.producerDisplayName}
                onChange={(e) => setForm({ ...form, producerDisplayName: e.target.value })}
                placeholder="João da Silva"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Checkout */}
      {step === 2 && (
        <div className="space-y-6">
          {!product ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CHECKOUT_TEMPLATES.map((t) => {
                      const selected = selectedTemplateId === t.id && !selectedTemplatePersonalized
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => { setSelectedTemplateId(t.id); setSelectedTemplatePersonalized(false) }}
                          className={`relative p-3 rounded-lg border-2 text-left transition-all ${
                            selected
                              ? "border-accent bg-accent/5 ring-1 ring-accent/30"
                              : "border-border hover:border-accent/30"
                          }`}
                        >
                          <div
                            className="h-10 rounded mb-1.5 flex items-center justify-center text-xs font-bold"
                            style={{ background: t.preview.background, color: t.preview.text }}
                          >
                            {t.name[0]}
                          </div>
                          <p className="text-xs font-medium">{t.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{t.description}</p>
                          {selected && (
                            <div className="absolute top-1.5 right-1.5 size-4 rounded-full bg-accent flex items-center justify-center">
                              <Check className="size-2.5 text-accent-foreground" />
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {selectedTemplateId && !selectedTemplatePersonalized && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-3">
                      <Check className="size-3 text-accent" />
                      Modelo será aplicado automaticamente ao criar o produto
                    </p>
                  )}
                </div>
                {selectedTemplateId && (() => {
                  const tpl = getTemplate(selectedTemplateId)
                  if (!tpl) return null
                  return (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-foreground">Pré-visualização</p>
                      <CheckoutPreview
                        theme={{ ...tpl.theme, logoUrl: null, bannerUrl: null }}
                        product={{ name: form.name || "Seu produto", price: form.price || 0, description: form.description, productImg: productImgPreview ? [productImgPreview] : [] }}
                        blocks={tpl.blocks(form.name || "Seu produto", form.description)}
                      />
                    </div>
                  )
                })()}
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Excluir produto</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Esta ação não pode ser desfeita</p>
                </div>
                {deleteConfirm ? (
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(false)}>Cancelar</Button>
                    <Button variant="destructive" size="sm" onClick={handleDelete}>Confirmar</Button>
                  </div>
                ) : (
                  <Button variant="destructive" size="sm" onClick={() => setDeleteConfirm(true)}>
                    <X className="size-3.5 mr-1" /> Excluir
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div>
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
              <ChevronLeft className="size-4 mr-1" /> Voltar
            </Button>
          ) : (
            <Button variant="ghost" onClick={onCancel} className="text-muted-foreground">
              <ArrowLeft className="size-4 mr-1" /> Cancelar
            </Button>
          )}
        </div>
        {step < STEPS.length - 1 ? (
          <Button onClick={handleNext}>
            Continuar <ChevronRight className="size-4 ml-1" />
          </Button>
        ) : (
          <Button
            onClick={handleSave}
            disabled={saving || productImgUploading || productFileUploading}
          >
            {saving || productImgUploading || productFileUploading ? (
              <><Loader2 className="size-4 mr-2 animate-spin" /> Salvando...</>
            ) : (
              <><Check className="size-4 mr-2" /> {product ? "Salvar" : "Criar produto"}</>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
