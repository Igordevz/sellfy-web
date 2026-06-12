"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Hand, X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IntegrationIconBadge } from "./integration-icons"

export type IntegrationNodeId = "meta" | "discord" | "webhook" | "api"

export interface MindMapNode {
  id: IntegrationNodeId
  title: string
  description: string
  icon: React.ReactNode
  variant: "meta" | "discord" | "webhook" | "api"
  active?: boolean
  wide?: boolean
  x: number
  y: number
}

const LINE_COLORS: Record<IntegrationNodeId, string> = {
  meta: "#0081FB",
  discord: "#5865F2",
  webhook: "#8B5CF6",
  api: "#F59E0B",
}

function MindMapConnections({ nodes }: { nodes: MindMapNode[] }) {
  return (
    <svg
      className="absolute pointer-events-none overflow-visible"
      style={{ left: 0, top: 0, width: 1, height: 1, zIndex: 0 }}
      aria-hidden
    >
      {nodes.map((node) => {
        const x1 = 0
        const y1 = 0
        const x2 = node.x
        const y2 = node.y
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        const dx = x2 - x1
        const dy = y2 - y1
        const cx = mx - dy * 0.18
        const cy = my + dx * 0.18

        return (
          <g key={node.id}>
            <path
              d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
              fill="none"
              stroke={LINE_COLORS[node.id]}
              strokeWidth={node.active ? 2.5 : 1.5}
              strokeOpacity={node.active ? 0.45 : 0.15}
              strokeDasharray={node.active ? undefined : "7 5"}
              strokeLinecap="round"
            />
            <circle
              cx={x2}
              cy={y2}
              r={3}
              fill={LINE_COLORS[node.id]}
              fillOpacity={node.active ? 0.6 : 0.2}
            />
          </g>
        )
      })}
    </svg>
  )
}

function MindMapNodeCard({
  node,
  selected,
  onClick,
}: {
  node: MindMapNode
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-integration-node
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 z-10",
        "flex flex-col items-center gap-2.5 group",
        "transition-transform duration-200",
        "hover:scale-[1.03] active:scale-[0.98]",
        selected && "scale-[1.04]",
      )}
      style={{ left: node.x, top: node.y }}
    >
      <div
        className={cn(
          "relative rounded-2xl border bg-card/95 backdrop-blur-sm px-4 py-3.5 shadow-sm",
          "text-left transition-all duration-200",
          node.wide ? "min-w-[220px] max-w-[260px]" : "min-w-[148px] max-w-[180px]",
          selected
            ? "border-border shadow-md ring-2 ring-primary/25"
            : "border-border/60 hover:border-border hover:shadow-md",
        )}
      >
        <div className="flex items-center gap-3">
          <IntegrationIconBadge variant={node.variant} active={node.active}>
            {node.icon}
          </IntegrationIconBadge>
          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-tight leading-tight">
              {node.title}
            </p>
            {node.active && (
              <p className="text-[10px] text-primary-foreground/70 font-medium mt-0.5">
                Ativo
              </p>
            )}
          </div>
        </div>
        <p
          className={cn(
            "text-[11px] text-muted-foreground mt-2 leading-snug",
            node.wide ? "line-clamp-3" : "line-clamp-2",
          )}
        >
          {node.description}
        </p>
      </div>
    </button>
  )
}

function CenterHub() {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
      style={{ left: 0, top: 0 }}
    >
      <div className="flex flex-col items-center gap-2">
        <div className="size-[72px] rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/20 ring-4 ring-primary/15">
          <span className="text-lg font-bold text-primary-foreground tracking-tight">
            S
          </span>
        </div>
        <div className="rounded-full bg-card/90 backdrop-blur-sm border border-border/60 px-3 py-1 shadow-sm">
          <p className="text-xs font-semibold tracking-tight">Sellfy</p>
        </div>
      </div>
    </div>
  )
}

interface IntegrationMindMapProps {
  nodes: MindMapNode[]
  selectedId: IntegrationNodeId | null
  onSelect: (id: IntegrationNodeId) => void
  children?: React.ReactNode
}

export function IntegrationMindMap({
  nodes,
  selectedId,
  onSelect,
  children,
}: IntegrationMindMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [scale, setScale] = useState(1)
  const [isPanning, setIsPanning] = useState(false)
  const [showHint, setShowHint] = useState(true)
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 })

  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 4000)
    return () => clearTimeout(t)
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      const target = e.target as HTMLElement
      if (target.closest("[data-integration-node]") || target.closest("[data-panel]")) {
        return
      }
      setIsPanning(true)
      panStart.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      }
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    },
    [pan.x, pan.y],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isPanning) return
      setPan({
        x: panStart.current.panX + e.clientX - panStart.current.x,
        y: panStart.current.panY + e.clientY - panStart.current.y,
      })
    },
    [isPanning],
  )

  const handlePointerUp = useCallback(() => {
    setIsPanning(false)
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.92 : 1.08
    setScale((s) => Math.min(1.4, Math.max(0.55, s * delta)))
  }, [])

  const resetView = () => {
    setPan({ x: 0, y: 0 })
    setScale(1)
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-xl bg-[#F5F7F4] dark:bg-muted/30 select-none"
      style={{
        cursor: isPanning ? "grabbing" : "grab",
        backgroundImage:
          "radial-gradient(circle, rgba(14,15,12,0.12) 1px, transparent 1px)",
        backgroundSize: `${24 * scale}px ${24 * scale}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    >
      {/* vignette */}
      <div className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(14,15,12,0.04)_100%)]" />

      {/* hint */}
      <div
        className={cn(
          "pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-40",
          "flex items-center gap-2 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 px-3.5 py-2 shadow-sm",
          "text-xs text-muted-foreground transition-opacity duration-700",
          showHint ? "opacity-100" : "opacity-0",
        )}
      >
        <Hand className="size-3.5" />
        Arraste para navegar · Clique em uma integração
      </div>

      {/* controls */}
      <div className="absolute top-3 right-3 z-40 flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8 bg-card/90 backdrop-blur-sm"
          onClick={() => setScale((s) => Math.min(1.4, s * 1.12))}
        >
          <ZoomIn className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8 bg-card/90 backdrop-blur-sm"
          onClick={() => setScale((s) => Math.max(0.55, s * 0.88))}
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8 bg-card/90 backdrop-blur-sm"
          onClick={resetView}
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>

      {/* pannable canvas */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transition: isPanning ? "none" : "transform 0.05s linear",
        }}
      >
        <div className="relative" style={{ width: 0, height: 0 }}>
          <MindMapConnections nodes={nodes} />
          <CenterHub />
          {nodes.map((node) => (
            <MindMapNodeCard
              key={node.id}
              node={node}
              selected={selectedId === node.id}
              onClick={() => onSelect(node.id)}
            />
          ))}
        </div>
      </div>

      {/* detail panel */}
      {children}
    </div>
  )
}

export function IntegrationDetailPanel({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      data-panel
      className="absolute top-3 left-3 bottom-3 z-50 w-full max-w-md flex flex-col"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col h-full rounded-2xl border border-border/60 bg-card/95 backdrop-blur-md shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/40 shrink-0">
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 shrink-0"
            onClick={onClose}
          >
            <X className="size-3.5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  )
}
