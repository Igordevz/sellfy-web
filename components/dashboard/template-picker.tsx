"use client"

import { type CheckoutTemplate } from "@/components/dashboard/checkout-templates"
import { TemplatePreview } from "@/components/dashboard/template-preview"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

interface TemplateCardProps {
  template: CheckoutTemplate
  selected: boolean
  onClick: () => void
  productName?: string
  productDescription?: string
}

export function TemplateCard({
  template,
  selected,
  onClick,
  productName,
  productDescription,
}: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group text-left rounded-xl border-2 overflow-hidden transition-all",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border hover:border-accent/50"
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <TemplatePreview
          template={template}
          productName={productName || "Nome do Produto"}
          productDescription={productDescription || ""}
          scale={0.5}
        />
        {selected && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-md">
            <Check className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
      <div className="p-3 bg-card border-t border-border">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">{template.name}</p>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
          {template.description}
        </p>
      </div>
    </button>
  )
}

export function TemplatePicker({
  templates,
  selectedId,
  onSelect,
  productName,
  productDescription,
}: {
  templates: CheckoutTemplate[]
  selectedId: string
  onSelect: (id: string) => void
  productName?: string
  productDescription?: string
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {templates.map((t) => (
        <TemplateCard
          key={t.id}
          template={t}
          selected={t.id === selectedId}
          onClick={() => onSelect(t.id)}
          productName={productName}
          productDescription={productDescription}
        />
      ))}
    </div>
  )
}
