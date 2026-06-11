"use client"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ImageUploadField } from "@/components/ui/image-upload-field"
import { formatCurrency } from "@/lib/format-currency"
import { Check, Star, Zap, Shield } from "lucide-react"
import {
  type HeadingBlock, type TextBlock, type ImageBlock, type ButtonBlock,
  type DividerBlock, type SpacerBlock, type BenefitsBlock, type TestimonialBlock,
  type CountdownBlock, type PriceBlock, type PaymentBlock, type CustomerInfoBlock,
  type OrderBumpBlock, type OrderSummaryBlock, type SubmitButtonBlock,
} from "@/components/dashboard/checkout-blocks"

type UpdateBlock<T> = (patch: Partial<T>) => void

const SEGMENTED = "flex items-center gap-1 p-1 rounded-lg bg-secondary border border-border"

function SegmentedControl<T extends string | number | boolean>({
  value, onChange, options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <div className={SEGMENTED}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={`px-2.5 h-7 rounded-md text-xs font-medium transition-all ${
            value === o.value
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

export function HeadingBlockEditor({
  block, onChange,
}: { block: HeadingBlock; onChange: UpdateBlock<HeadingBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Texto">
        <Input
          value={block.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Seu título"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tamanho">
          <SegmentedControl
            value={block.size}
            onChange={(v) => onChange({ size: v as HeadingBlock["size"] })}
            options={[
              { value: "sm", label: "P" },
              { value: "md", label: "M" },
              { value: "lg", label: "G" },
              { value: "xl", label: "XL" },
            ]}
          />
        </Field>
        <Field label="Alinhamento">
          <SegmentedControl
            value={block.align}
            onChange={(v) => onChange({ align: v as HeadingBlock["align"] })}
            options={[
              { value: "left", label: "Esq" },
              { value: "center", label: "Cen" },
              { value: "right", label: "Dir" },
            ]}
          />
        </Field>
      </div>
    </div>
  )
}

export function TextBlockEditor({
  block, onChange,
}: { block: TextBlock; onChange: UpdateBlock<TextBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Conteúdo">
        <Textarea
          value={block.content}
          onChange={(e) => onChange({ content: e.target.value })}
          placeholder="Seu texto..."
          rows={4}
        />
      </Field>
      <Field label="Alinhamento">
        <SegmentedControl
          value={block.align}
          onChange={(v) => onChange({ align: v as TextBlock["align"] })}
          options={[
            { value: "left", label: "Esquerda" },
            { value: "center", label: "Centro" },
            { value: "right", label: "Direita" },
          ]}
        />
      </Field>
    </div>
  )
}

export function ImageBlockEditor({
  block, onChange,
}: { block: ImageBlock; onChange: UpdateBlock<ImageBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Imagem">
        <ImageUploadField
          value={block.url || null}
          onChange={(url) => onChange({ url: url || "" })}
          prefix="checkout-image"
          aspectRatio="auto"
        />
      </Field>
      <Field label="Texto alternativo (acessibilidade)">
        <Input
          value={block.alt}
          onChange={(e) => onChange({ alt: e.target.value })}
          placeholder="Descrição da imagem"
        />
      </Field>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`rounded-${block.id}`}
          checked={block.rounded}
          onChange={(e) => onChange({ rounded: e.target.checked })}
          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
        />
        <Label htmlFor={`rounded-${block.id}`} className="text-sm cursor-pointer">
          Cantos arredondados
        </Label>
      </div>
    </div>
  )
}

export function ButtonBlockEditor({
  block, onChange,
}: { block: ButtonBlock; onChange: UpdateBlock<ButtonBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Texto do botão">
        <Input
          value={block.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Comprar agora"
        />
      </Field>
      <Field label="Ação">
        <SegmentedControl
          value={block.action}
          onChange={(v) => onChange({ action: v as ButtonBlock["action"] })}
          options={[
            { value: "buy", label: "Comprar" },
            { value: "checkout", label: "Finalizar" },
            { value: "external", label: "Externo" },
          ]}
        />
      </Field>
      {block.action === "external" && (
        <Field label="URL externa">
          <Input
            value={block.externalUrl || ""}
            onChange={(e) => onChange({ externalUrl: e.target.value })}
            placeholder="https://..."
          />
        </Field>
      )}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`full-${block.id}`}
          checked={block.fullWidth}
          onChange={(e) => onChange({ fullWidth: e.target.checked })}
          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
        />
        <Label htmlFor={`full-${block.id}`} className="text-sm cursor-pointer">
          Largura total
        </Label>
      </div>
    </div>
  )
}

export function DividerBlockEditor({
  block, onChange,
}: { block: DividerBlock; onChange: UpdateBlock<DividerBlock> }) {
  return (
    <Field label="Estilo">
      <SegmentedControl
        value={block.style}
        onChange={(v) => onChange({ style: v as DividerBlock["style"] })}
        options={[
          { value: "solid", label: "Sólido" },
          { value: "dashed", label: "Tracejado" },
          { value: "dotted", label: "Pontilhado" },
        ]}
      />
    </Field>
  )
}

export function SpacerBlockEditor({
  block, onChange,
}: { block: SpacerBlock; onChange: UpdateBlock<SpacerBlock> }) {
  return (
    <Field label={`Altura: ${block.height}px`}>
      <input
        type="range"
        min={8}
        max={120}
        step={4}
        value={block.height}
        onChange={(e) => onChange({ height: Number(e.target.value) })}
        className="w-full accent-accent"
      />
    </Field>
  )
}

const ICONS: Record<BenefitsBlock["icon"], typeof Check> = {
  check: Check, star: Star, zap: Zap, shield: Shield,
}

export function BenefitsBlockEditor({
  block, onChange,
}: { block: BenefitsBlock; onChange: UpdateBlock<BenefitsBlock> }) {
  const updateItem = (i: number, val: string) => {
    const items = [...block.items]
    items[i] = val
    onChange({ items })
  }
  const addItem = () => onChange({ items: [...block.items, "Novo benefício"] })
  const removeItem = (i: number) => onChange({ items: block.items.filter((_, idx) => idx !== i) })

  return (
    <div className="space-y-3">
      <Field label="Ícone">
        <SegmentedControl
          value={block.icon}
          onChange={(v) => onChange({ icon: v as BenefitsBlock["icon"] })}
          options={[
            { value: "check", label: "Check" },
            { value: "star", label: "Estrela" },
            { value: "zap", label: "Raio" },
            { value: "shield", label: "Escudo" },
          ]}
        />
      </Field>
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">Itens</Label>
        {block.items.map((item, i) => {
          const Icon = ICONS[block.icon]
          return (
            <div key={i} className="flex items-center gap-2">
              <Icon className="w-4 h-4 text-accent shrink-0" />
              <Input
                value={item}
                onChange={(e) => updateItem(i, e.target.value)}
                placeholder="Benefício"
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => removeItem(i)}
                className="w-8 h-8 shrink-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center transition-colors"
              >
                ×
              </button>
            </div>
          )
        })}
        <button
          type="button"
          onClick={addItem}
          className="w-full h-8 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:text-foreground hover:border-accent/50 transition-all"
        >
          + Adicionar item
        </button>
      </div>
    </div>
  )
}

export function TestimonialBlockEditor({
  block, onChange,
}: { block: TestimonialBlock; onChange: UpdateBlock<TestimonialBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Depoimento">
        <Textarea
          value={block.text}
          onChange={(e) => onChange({ text: e.target.value })}
          rows={3}
          placeholder="O que o cliente disse..."
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Autor">
          <Input
            value={block.author}
            onChange={(e) => onChange({ author: e.target.value })}
            placeholder="Nome"
          />
        </Field>
        <Field label="Cargo/Empresa">
          <Input
            value={block.role}
            onChange={(e) => onChange({ role: e.target.value })}
            placeholder="CEO, Empresa"
          />
        </Field>
      </div>
    </div>
  )
}

export function CountdownBlockEditor({
  block, onChange,
}: { block: CountdownBlock; onChange: UpdateBlock<CountdownBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Rótulo">
        <Input
          value={block.label}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="Oferta termina em"
        />
      </Field>
      <Field label={`Duração: ${block.minutes} minutos`}>
        <input
          type="range"
          min={1}
          max={1440}
          step={1}
          value={block.minutes}
          onChange={(e) => onChange({ minutes: Number(e.target.value) })}
          className="w-full accent-accent"
        />
      </Field>
    </div>
  )
}

export function PriceBlockEditor({
  block, onChange, productPrice,
}: {
  block: PriceBlock
  onChange: UpdateBlock<PriceBlock>
  productPrice: number
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`original-${block.id}`}
          checked={block.showOriginal}
          onChange={(e) => onChange({ showOriginal: e.target.checked })}
          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
        />
        <Label htmlFor={`original-${block.id}`} className="text-sm cursor-pointer">
          Mostrar preço original riscado
        </Label>
      </div>
      {block.showOriginal && (
        <Field label="Preço original (R$)">
          <Input
            type="number"
            min={0}
            step="0.01"
            value={block.originalPrice ?? ""}
            onChange={(e) => onChange({ originalPrice: Number(e.target.value) })}
            placeholder={String(productPrice)}
          />
        </Field>
      )}
      <p className="text-xs text-muted-foreground">
        O preço atual ({formatCurrency(productPrice)}) será exibido em destaque.
      </p>
    </div>
  )
}

export function PaymentBlockEditor({
  block, onChange,
}: { block: PaymentBlock; onChange: UpdateBlock<PaymentBlock> }) {
  const toggleMethod = (m: PaymentBlock["methods"][number]) => {
    const has = block.methods.includes(m)
    if (has && block.methods.length === 1) return
    onChange({
      methods: has ? block.methods.filter((x) => x !== m) : [...block.methods, m],
      defaultMethod: has && block.defaultMethod === m ? block.methods[0] : block.defaultMethod,
    })
  }
  const availableMethods: { value: PaymentBlock["methods"][number]; label: string }[] = [
    { value: "pix", label: "Pix" },
    { value: "credit", label: "Cartão" },
    { value: "boleto", label: "Boleto" },
  ]
  return (
    <div className="space-y-3">
      <Field label="Métodos de pagamento disponíveis">
        <div className="grid grid-cols-3 gap-1.5">
          {availableMethods.map((m) => {
            const active = block.methods.includes(m.value)
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => toggleMethod(m.value)}
                className={`h-9 rounded-md text-xs font-medium border transition-all ${
                  active
                    ? "bg-accent text-accent-foreground border-accent"
                    : "border-border text-muted-foreground hover:border-accent/50"
                }`}
              >
                {m.label}
              </button>
            )
          })}
        </div>
      </Field>
      {block.methods.length > 1 && (
        <Field label="Método padrão">
          <SegmentedControl
            value={block.defaultMethod}
            onChange={(v) => onChange({ defaultMethod: v })}
            options={block.methods.map((m) => ({ value: m, label: availableMethods.find((a) => a.value === m)!.label }))}
          />
        </Field>
      )}
      {block.methods.includes("credit") && (
        <>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id={`installments-${block.id}`}
              checked={block.showInstallments}
              onChange={(e) => onChange({ showInstallments: e.target.checked })}
              className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
            />
            <Label htmlFor={`installments-${block.id}`} className="text-sm cursor-pointer">
              Mostrar parcelamento
            </Label>
          </div>
          {block.showInstallments && (
            <Field label="Máximo de parcelas">
              <Input
                type="number"
                min={1}
                max={12}
                value={block.maxInstallments}
                onChange={(e) => onChange({ maxInstallments: Math.max(1, Math.min(12, Number(e.target.value))) })}
              />
            </Field>
          )}
        </>
      )}
    </div>
  )
}

export function CustomerInfoBlockEditor({
  block, onChange,
}: { block: CustomerInfoBlock; onChange: UpdateBlock<CustomerInfoBlock> }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Selecione os campos obrigatórios do formulário:</p>
      {[
        { key: "requireName", label: "Nome completo" },
        { key: "requireEmail", label: "Email" },
        { key: "requireDocument", label: "CPF/CNPJ" },
        { key: "requirePhone", label: "Telefone" },
      ].map((f) => (
        <div key={f.key} className="flex items-center gap-2">
          <input
            type="checkbox"
            id={`${f.key}-${block.id}`}
            checked={block[f.key as keyof CustomerInfoBlock] as boolean}
            onChange={(e) => onChange({ [f.key]: e.target.checked } as Partial<CustomerInfoBlock>)}
            className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
          />
          <Label htmlFor={`${f.key}-${block.id}`} className="text-sm cursor-pointer">
            {f.label}
          </Label>
        </div>
      ))}
    </div>
  )
}

export function OrderSummaryBlockEditor({
  block, onChange,
}: { block: OrderSummaryBlock; onChange: UpdateBlock<OrderSummaryBlock> }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Exibe o produto, valor e total a pagar.</p>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`img-${block.id}`}
          checked={block.showProductImage}
          onChange={(e) => onChange({ showProductImage: e.target.checked })}
          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
        />
        <Label htmlFor={`img-${block.id}`} className="text-sm cursor-pointer">
          Mostrar imagem do produto
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`disc-${block.id}`}
          checked={block.showDiscount}
          onChange={(e) => onChange({ showDiscount: e.target.checked })}
          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
        />
        <Label htmlFor={`disc-${block.id}`} className="text-sm cursor-pointer">
          Mostrar economia/desconto
        </Label>
      </div>
    </div>
  )
}

export function OrderBumpBlockEditor({
  block, onChange,
}: { block: OrderBumpBlock; onChange: UpdateBlock<OrderBumpBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Título da oferta">
        <Input
          value={block.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Ex: Adicione um e-book bônus"
        />
      </Field>
      <Field label="Descrição">
        <Textarea
          value={block.description}
          onChange={(e) => onChange({ description: e.target.value })}
          rows={2}
          placeholder="Por que o cliente deveria adicionar isso?"
        />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Preço (R$)">
          <Input
            type="number"
            min={0}
            step="0.01"
            value={block.price}
            onChange={(e) => onChange({ price: Number(e.target.value) })}
          />
        </Field>
        <Field label="De (R$)">
          <Input
            type="number"
            min={0}
            step="0.01"
            value={block.originalPrice ?? ""}
            onChange={(e) => onChange({ originalPrice: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="Opcional"
          />
        </Field>
      </div>
    </div>
  )
}

export function SubmitButtonBlockEditor({
  block, onChange,
}: { block: SubmitButtonBlock; onChange: UpdateBlock<SubmitButtonBlock> }) {
  return (
    <div className="space-y-3">
      <Field label="Texto do botão">
        <Input
          value={block.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Pagar agora"
        />
      </Field>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`fw-${block.id}`}
          checked={block.fullWidth}
          onChange={(e) => onChange({ fullWidth: e.target.checked })}
          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
        />
        <Label htmlFor={`fw-${block.id}`} className="text-sm cursor-pointer">
          Botão em largura completa
        </Label>
      </div>
    </div>
  )
}
