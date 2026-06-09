"use client"

import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { COLOR_PRESETS } from "@/components/dashboard/checkout-templates"

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  presets?: string[]
  className?: string
}

export function ColorPicker({ value, onChange, presets = COLOR_PRESETS, className }: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const isValidHex = /^#[0-9a-fA-F]{6}$/.test(value)
  const safeValue = isValidHex ? value : "#000000"

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-2 h-9 px-2 rounded-lg border border-border bg-secondary hover:bg-secondary/80 transition-colors",
            className
          )}
        >
          <span
            className="w-5 h-5 rounded border border-border shrink-0"
            style={{ backgroundColor: safeValue }}
          />
          <span className="text-xs font-mono text-foreground uppercase">{safeValue.slice(1)}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={safeValue}
              onChange={(e) => onChange(e.target.value)}
              className="w-9 h-9 rounded-lg border border-border cursor-pointer bg-transparent"
            />
            <Input
              value={value}
              onChange={(e) => {
                const v = e.target.value
                if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v)
              }}
              placeholder="#000000"
              className="font-mono text-xs h-9"
              maxLength={7}
            />
          </div>
          <div className="border-t border-border pt-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
              Paleta
            </p>
            <div className="grid grid-cols-9 gap-1.5">
              {presets.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => { onChange(color); setOpen(false) }}
                  className={cn(
                    "w-6 h-6 rounded border border-border transition-transform hover:scale-110",
                    value.toLowerCase() === color.toLowerCase() && "ring-2 ring-accent ring-offset-1 ring-offset-background"
                  )}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
