"use client"

import { useState } from "react"
import { type CheckoutTemplate } from "@/components/dashboard/checkout-templates"
import { TemplatePreview } from "@/components/dashboard/template-preview"
import { cn } from "@/lib/utils"
import { Check, Bookmark, Sparkles, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface TemplateCardProps {
  template: CheckoutTemplate
  selected: boolean
  onClick: () => void
  onDelete?: () => void
  productName?: string
  productDescription?: string
  badge?: string
}

export function TemplateCard({
  template,
  selected,
  onClick,
  onDelete,
  productName,
  productDescription,
  badge,
}: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative text-left rounded-2xl border-2 overflow-hidden transition-all hover:shadow-md",
        selected
          ? "border-primary ring-2 ring-primary/25 shadow-md"
          : "border-border hover:border-primary/40"
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-muted/30">
        <TemplatePreview
          template={template}
          productName={productName || "Seu Produto"}
          productDescription={productDescription || ""}
          scale={0.48}
        />
        {selected && (
          <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
            <Check className="w-4 h-4" />
          </div>
        )}
        {badge && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-background/90 backdrop-blur text-[10px] font-medium text-foreground border border-border">
            {badge}
          </div>
        )}
        {onDelete && (
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute bottom-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
      <div className="p-3.5 bg-card border-t border-border">
        <p className="text-sm font-semibold text-foreground">{template.name}</p>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
          {template.description}
        </p>
      </div>
    </button>
  )
}

export function TemplatePicker({
  templates,
  savedTemplates = [],
  selectedId,
  onSelect,
  onDeleteSaved,
  productName,
  productDescription,
}: {
  templates: CheckoutTemplate[]
  savedTemplates?: CheckoutTemplate[]
  selectedId: string
  onSelect: (id: string) => void
  onDeleteSaved?: (id: string) => void
  productName?: string
  productDescription?: string
}) {
  const [tab, setTab] = useState<"builtin" | "saved">(
    savedTemplates.length > 0 ? "saved" : "builtin"
  )

  const activeList = tab === "saved" ? savedTemplates : templates

  return (
    <div className="space-y-4">
      <div className="flex gap-1 p-1 rounded-xl bg-secondary/60 border border-border w-fit">
        <button
          type="button"
          onClick={() => setTab("builtin")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
            tab === "builtin" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
          )}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Modelos SellFy
        </button>
        <button
          type="button"
          onClick={() => setTab("saved")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
            tab === "saved" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
          )}
        >
          <Bookmark className="w-3.5 h-3.5" />
          Meus modelos
          {savedTemplates.length > 0 && (
            <span className="ml-0.5 px-1.5 py-0 rounded-full bg-primary/15 text-primary text-[10px]">
              {savedTemplates.length}
            </span>
          )}
        </button>
      </div>

      {tab === "saved" && savedTemplates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <Bookmark className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm font-medium text-foreground">Nenhum modelo salvo ainda</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
            Personalize um checkout e clique em &quot;Salvar meu modelo&quot; para reutilizar depois.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {activeList.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              selected={t.id === selectedId}
              onClick={() => onSelect(t.id)}
              onDelete={
                t.id.startsWith("saved-") && onDeleteSaved
                  ? () => onDeleteSaved(t.id.replace("saved-", ""))
                  : undefined
              }
              productName={productName}
              productDescription={productDescription}
              badge={t.id.startsWith("saved-") ? "Seu modelo" : t.tag}
            />
          ))}
        </div>
      )}
    </div>
  )
}
