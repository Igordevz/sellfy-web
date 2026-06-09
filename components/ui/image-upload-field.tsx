"use client"

import { useState, useRef, useEffect } from "react"
import { api } from "@/lib/api"
import { toast } from "sonner"
import { Upload, X, Loader2, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageUploadFieldProps {
  value: string | null
  onChange: (url: string | null) => void
  prefix?: string
  accept?: string
  maxSizeMB?: number
  aspectRatio?: "square" | "banner" | "auto"
  placeholder?: string
  className?: string
  disabled?: boolean
}

export const uploadToR2 = async (
  file: File,
  prefix: string
): Promise<string> => {
  const { presignedUrl, publicUrl } = await api.post<{
    presignedUrl: string
    publicUrl: string
    key: string
  }>("/upload/presigned", {
    fileName: `${prefix}-${Date.now()}-${file.name}`,
    contentType: file.type,
  })
  await fetch(presignedUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  })
  return publicUrl
}

export function ImageUploadField({
  value,
  onChange,
  prefix = "upload",
  accept = "image/*",
  maxSizeMB = 5,
  aspectRatio = "auto",
  placeholder = "Arraste uma imagem ou clique para selecionar",
  className,
  disabled = false,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const aspectClass =
    aspectRatio === "square"
      ? "aspect-square"
      : aspectRatio === "banner"
        ? "aspect-[4/1]"
        : "aspect-[4/3]"

  const validate = (file: File): string | null => {
    if (!file.type.startsWith("image/")) return "Formato inválido. Envie uma imagem."
    if (file.size > maxSizeMB * 1024 * 1024)
      return `Arquivo muito grande. Máximo: ${maxSizeMB}MB`
    return null
  }

  const handleFile = async (file: File) => {
    const err = validate(file)
    if (err) {
      toast.error(err)
      return
    }
    setUploading(true)
    setProgress(0)
    intervalRef.current = window.setInterval(() => {
      setProgress((p) => Math.min(p + 10, 90))
    }, 150)
    try {
      const url = await uploadToR2(file, prefix)
      setProgress(100)
      onChange(url)
      toast.success("Imagem enviada")
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Erro ao enviar imagem")
    } finally {
      if (intervalRef.current) clearInterval(intervalRef.current)
      intervalRef.current = null
      setUploading(false)
      setTimeout(() => setProgress(0), 600)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (disabled || uploading) return
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ""
  }

  const remove = () => {
    onChange(null)
  }

  if (value) {
    return (
      <div
        className={cn(
          "relative rounded-xl overflow-hidden border border-border bg-secondary/30 group",
          aspectClass,
          className
        )}
      >
        <img
          src={value}
          alt="Upload"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || uploading}
            className="px-3 h-9 rounded-lg bg-background text-foreground text-sm font-medium hover:bg-background/90 transition-colors disabled:opacity-50"
          >
            Trocar
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={disabled || uploading}
            className="w-9 h-9 rounded-lg bg-destructive text-destructive-foreground flex items-center justify-center hover:bg-destructive/90 transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={onSelect}
          disabled={disabled || uploading}
          className="hidden"
        />
      </div>
    )
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled && !uploading) setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => !disabled && !uploading && inputRef.current?.click()}
      className={cn(
        "relative rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden",
        aspectClass,
        dragOver
          ? "border-accent bg-accent/5"
          : "border-border hover:border-accent/50 hover:bg-secondary/30",
        (disabled || uploading) && "pointer-events-none opacity-60",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={onSelect}
        disabled={disabled || uploading}
        className="hidden"
      />
      {uploading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-secondary/80 backdrop-blur-sm">
          <Loader2 className="w-6 h-6 text-accent animate-spin" />
          <div className="w-2/3 space-y-2">
            <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-center text-muted-foreground">{progress}%</p>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
          <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
            {dragOver ? (
              <Upload className="w-6 h-6 text-accent" />
            ) : (
              <ImageIcon className="w-6 h-6 text-muted-foreground" />
            )}
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">
              {placeholder}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              PNG, JPG ou WEBP até {maxSizeMB}MB
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
