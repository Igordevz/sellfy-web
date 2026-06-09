"use client"

import { useState } from "react"
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Trash2, ChevronDown, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  type Block, type BlockType,
  BLOCK_TYPES, BLOCK_GROUPS,
  getBlockMeta, createBlock,
} from "@/components/dashboard/checkout-blocks"
import {
  HeadingBlockEditor, TextBlockEditor, ImageBlockEditor, ButtonBlockEditor,
  DividerBlockEditor, SpacerBlockEditor, BenefitsBlockEditor, TestimonialBlockEditor,
  CountdownBlockEditor, PriceBlockEditor,
  PaymentBlockEditor, CustomerInfoBlockEditor, OrderSummaryBlockEditor,
  OrderBumpBlockEditor, SubmitButtonBlockEditor,
} from "@/components/dashboard/block-editors"

function SortableBlock({
  block, expanded, onToggle, onUpdate, onRemove, productPrice,
}: {
  block: Block
  expanded: boolean
  onToggle: () => void
  onUpdate: (patch: Partial<Block>) => void
  onRemove: () => void
  productPrice: number
}) {
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id: block.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const meta = getBlockMeta(block.type)
  const Icon = meta.icon

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-xl border transition-all bg-card",
        isDragging ? "border-accent shadow-md" : "border-border",
        expanded && "ring-1 ring-accent/40"
      )}
    >
      <div className="flex items-center gap-1.5 p-2">
        <button
          type="button"
          className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-secondary cursor-grab active:cursor-grabbing touch-none"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          className="flex-1 flex items-center gap-2 text-left text-sm font-medium text-foreground hover:text-accent transition-colors min-w-0"
        >
          <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="truncate">{meta.label}</span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-muted-foreground ml-auto shrink-0 transition-transform",
              expanded && "rotate-180"
            )}
          />
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
          title="Remover bloco"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {expanded && (
        <div className="p-3 border-t border-border bg-secondary/10">
          <BlockEditorBody block={block} onUpdate={onUpdate} productPrice={productPrice} />
        </div>
      )}
    </div>
  )
}

const BLOCK_EDITOR_REGISTRY = {
  heading: HeadingBlockEditor,
  text: TextBlockEditor,
  image: ImageBlockEditor,
  button: ButtonBlockEditor,
  divider: DividerBlockEditor,
  spacer: SpacerBlockEditor,
  benefits: BenefitsBlockEditor,
  testimonial: TestimonialBlockEditor,
  countdown: CountdownBlockEditor,
  price: PriceBlockEditor,
  payment: PaymentBlockEditor,
  "customer-info": CustomerInfoBlockEditor,
  "order-summary": OrderSummaryBlockEditor,
  "order-bump": OrderBumpBlockEditor,
  submit: SubmitButtonBlockEditor,
} as const

function BlockEditorBody({
  block, onUpdate, productPrice,
}: {
  block: Block
  onUpdate: (patch: Partial<Block>) => void
  productPrice: number
}) {
  const Editor = BLOCK_EDITOR_REGISTRY[block.type] as React.ComponentType<{
    block: any
    onChange: (patch: any) => void
    productPrice?: number
  }>
  if (block.type === "price") {
    return <Editor block={block} onChange={onUpdate} productPrice={productPrice} />
  }
  return <Editor block={block} onChange={onUpdate} />
}

function AddBlockMenu({ onAdd, onClose }: { onAdd: (type: BlockType) => void; onClose: () => void }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-foreground">Adicionar bloco</p>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Fechar
        </button>
      </div>
      {BLOCK_GROUPS.map((group) => {
        const items = BLOCK_TYPES.filter((b) => b.group === group.key)
        if (items.length === 0) return null
        return (
          <div key={group.key} className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              {group.label}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {items.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => onAdd(item.type)}
                    className="flex items-center gap-2 p-2 rounded-lg border border-border hover:border-accent hover:bg-accent/5 transition-all text-left"
                  >
                    <Icon className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span className="text-xs font-medium text-foreground">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function BlockEditorPanel({
  blocks, onChange, productPrice,
}: {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
  productPrice: number
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [showAdd, setShowAdd] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = blocks.findIndex((b) => b.id === active.id)
    const newIdx = blocks.findIndex((b) => b.id === over.id)
    if (oldIdx < 0 || newIdx < 0) return
    onChange(arrayMove(blocks, oldIdx, newIdx))
  }

  const addBlock = (type: BlockType) => {
    const block = createBlock(type)
    onChange([...blocks, block])
    setExpanded((prev) => ({ ...prev, [block.id]: true }))
    setShowAdd(false)
  }

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id))
  }

  const updateBlock = (id: string, patch: Partial<Block>) => {
    onChange(
      blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b))
    )
  }

  return (
    <div className="space-y-2">
      {blocks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center bg-secondary/20">
          <p className="text-sm text-muted-foreground">
            Nenhum bloco. Adicione um para começar.
          </p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-1.5">
              {blocks.map((block) => (
                <SortableBlock
                  key={block.id}
                  block={block}
                  expanded={!!expanded[block.id]}
                  onToggle={() => setExpanded((prev) => ({ ...prev, [block.id]: !prev[block.id] }))}
                  onUpdate={(patch) => updateBlock(block.id, patch)}
                  onRemove={() => removeBlock(block.id)}
                  productPrice={productPrice}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {showAdd ? (
        <AddBlockMenu onAdd={addBlock} onClose={() => setShowAdd(false)} />
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowAdd(true)}
          className="w-full h-9 border-dashed text-muted-foreground hover:text-foreground"
        >
          <Plus className="w-3.5 h-3.5" /> Adicionar bloco
        </Button>
      )}
    </div>
  )
}
