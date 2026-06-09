"use client"

import { useState, useRef, useEffect } from "react"
import { api } from "@/lib/api"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/format-currency";
import { Sparkles, X, Loader2, Check, ImageIcon, Wand2, Hash, TrendingUp } from "lucide-react"

interface AiSuggestions {
  description: string
  tagline: string
  benefits: string[]
  tags: string[]
  priceRange: { min: number; max: number; suggested: number }
  emoji: string
  targetAudience: string
}

interface AiSuggestionsDialogProps {
  open: boolean
  onClose: () => void
  initialName: string
  initialImageUrl?: string | null
  onApply: (suggestions: {
    description?: string
    tags?: string
    price?: number
    name?: string
  }) => void
}

export function AiSuggestionsDialog({
  open, onClose, initialName, initialImageUrl, onApply,
}: AiSuggestionsDialogProps) {
  const [name, setName] = useState(initialName)
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [imageMimeType, setImageMimeType] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(initialImageUrl ?? null)
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<AiSuggestions | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setName(initialName)
      setImagePreview(initialImageUrl ?? null)
      setImageBase64(null)
      setImageMimeType(null)
      setSuggestions(null)
    }
  }, [open, initialName, initialImageUrl])

  if (!open) return null

  const compressImage = (file: File, maxSize = 1024, quality = 0.8): Promise<{ base64: string; mime: string; dataUrl: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const img = new Image()
        img.onload = () => {
          let { width, height } = img
          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = Math.round((height * maxSize) / width)
              width = maxSize
            } else {
              width = Math.round((width * maxSize) / height)
              height = maxSize
            }
          }
          const canvas = document.createElement("canvas")
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext("2d")
          if (!ctx) { reject(new Error("Canvas não disponível")); return }
          ctx.drawImage(img, 0, 0, width, height)
          const dataUrl = canvas.toDataURL("image/jpeg", quality)
          const base64 = dataUrl.split(",")[1]
          resolve({ base64, mime: "image/jpeg", dataUrl })
        }
        img.onerror = () => reject(new Error("Falha ao carregar imagem"))
        img.src = reader.result as string
      }
      reader.onerror = () => reject(new Error("Falha ao ler arquivo"))
      reader.readAsDataURL(file)
    })
  }

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (!f.type.startsWith("image/")) { toast.error("Formato inválido"); return }
    if (f.size > 10 * 1024 * 1024) { toast.error("Máximo 10MB"); return }
    try {
      const { base64, mime, dataUrl } = await compressImage(f, 1024, 0.8)
      setImageBase64(base64)
      setImageMimeType(mime)
      setImagePreview(dataUrl)
    } catch (err: any) {
      toast.error(err?.message || "Erro ao processar imagem")
    }
    e.target.value = ""
  }

  const generate = async () => {
    if (!name.trim()) { toast.error("Digite o nome do produto"); return }
    setLoading(true)
    try {
      let base64Payload: string | undefined
      let mimePayload: string | undefined

      if (imageBase64) {
        base64Payload = imageBase64
        mimePayload = imageMimeType || "image/jpeg"
      } else if (imagePreview && (imagePreview.startsWith("http") || imagePreview.startsWith("https"))) {
        try {
          const res = await fetch(imagePreview)
          const blob = await res.blob()
          const file = new File([blob], "image", { type: blob.type })
          const { base64, mime } = await compressImage(file, 1024, 0.8)
          base64Payload = base64
          mimePayload = mime
        } catch {
          // sem imagem, só texto
        }
      }

      const res = await api.post<AiSuggestions>("/ai/product-suggestions", {
        name: name.trim(),
        imageBase64: base64Payload,
        imageMimeType: mimePayload,
        language: "pt-BR",
      })
      setSuggestions(res)
      toast.success("Sugestões geradas!")
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Erro ao gerar sugestões"
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const applyAll = () => {
    if (!suggestions) return
    onApply({
      description: suggestions.description,
      tags: suggestions.tags.join(", "),
      price: suggestions.priceRange.suggested,
      name: name.trim() !== initialName ? name.trim() : undefined,
    })
    toast.success("Sugestões aplicadas!")
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border bg-gradient-to-r from-accent/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Assistente de IA</h2>
              <p className="text-xs text-muted-foreground">Sugestões inteligentes para o seu produto</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-5">
          {!suggestions ? (
            <>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Wand2 className="size-3.5 text-accent" />
                  Nome do produto
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Curso Completo de Marketing Digital"
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <ImageIcon className="size-3.5 text-accent" />
                  Imagem de referência <span className="text-muted-foreground font-normal text-xs">(opcional)</span>
                </Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative rounded-xl border-2 border-dashed border-border hover:border-accent/40 transition-all cursor-pointer overflow-hidden aspect-[4/2] bg-secondary/30"
                >
                  {imagePreview ? (
                    <div className="relative w-full h-full group">
                      <img
                        src={imagePreview}
                        alt="Referência"
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-sm font-medium">Trocar imagem</span>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
                      <ImageIcon className="size-8 text-muted-foreground/50" />
                      <p className="text-sm text-muted-foreground text-center">
                        Adicione uma imagem para a IA analisar
                      </p>
                      <p className="text-xs text-muted-foreground/70">PNG, JPG, WEBP até 5MB</p>
                    </div>
                  )}
                </div>
                {imageBase64 && (
                  <button
                    onClick={() => { setImageBase64(null); setImageMimeType(null) }}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Remover imagem
                  </button>
                )}
              </div>

              <div className="rounded-xl bg-accent/5 border border-accent/20 p-4 space-y-2">
                <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                  <Sparkles className="size-4 text-accent" />
                  O que a IA vai gerar
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 ml-5 list-disc">
                  <li>Descrição de venda persuasiva com emojis</li>
                  <li>Tagline de impacto</li>
                  <li>4-6 benefícios principais</li>
                  <li>Tags relevantes para organização</li>
                  <li>Faixa de preço sugerida para o mercado</li>
                  <li>Público-alvo ideal</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent/5 border border-accent/20">
                <span className="text-2xl">{suggestions.emoji}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{suggestions.tagline}</p>
                  <p className="text-xs text-muted-foreground">{suggestions.targetAudience}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-accent" />
                  Descrição sugerida
                </Label>
                <div className="rounded-xl bg-secondary/30 border border-border p-4 max-h-60 overflow-y-auto">
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {suggestions.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-accent" />
                  Benefícios
                </Label>
                <div className="space-y-2">
                  {suggestions.benefits.map((b, i) => (
                    <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-lg bg-secondary/30 border border-border">
                      <Check className="size-4 text-accent mt-0.5 shrink-0" />
                      <p className="text-sm text-foreground">{b}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <Hash className="size-3.5 text-accent" />
                    Tags
                  </Label>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.tags.map((t, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <TrendingUp className="size-3.5 text-accent" />
                    Preço sugerido
                  </Label>
                  <div className="rounded-lg bg-secondary/30 border border-border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground">Faixa de mercado</p>
                    <p className="text-xs text-foreground">
                      {formatCurrency(suggestions.priceRange.min)} – {formatCurrency(suggestions.priceRange.max)}
                    </p>
                    <div className="pt-2 mt-2 border-t border-border">
                      <p className="text-xs text-muted-foreground">Recomendado</p>
                      <p className="text-lg font-semibold text-foreground">
                        {formatCurrency(suggestions.priceRange.suggested)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-5 border-t border-border flex gap-2 bg-secondary/20">
          {suggestions ? (
            <>
              <Button variant="outline" onClick={() => setSuggestions(null)} className="flex-1">
                <Sparkles className="size-4" /> Gerar novamente
              </Button>
              <Button onClick={applyAll} className="flex-1">
                <Check className="size-4" /> Aplicar tudo
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancelar
              </Button>
              <Button onClick={generate} disabled={loading || !name.trim()} className="flex-1">
                {loading ? (
                  <><Loader2 className="size-4 animate-spin" /> Gerando...</>
                ) : (
                  <><Sparkles className="size-4" /> Gerar sugestões</>
                )}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
