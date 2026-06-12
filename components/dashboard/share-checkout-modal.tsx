"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  Share2, X, Copy, Check, MessageCircle, Twitter, Send, Facebook, QrCode, Download,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface ShareCheckoutModalProps {
  title: string
  subtitle?: string
  url: string
  shareMessage?: string
  onClose: () => void
}

export function ShareCheckoutModal({
  title,
  subtitle,
  url,
  shareMessage,
  onClose,
}: ShareCheckoutModalProps) {
  const [copied, setCopied] = useState(false)
  const message = encodeURIComponent(shareMessage || title)
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(url)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success("Link copiado!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Não foi possível copiar")
    }
  }

  const downloadQr = async () => {
    try {
      const res = await fetch(qrUrl)
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = objectUrl
      link.download = "checkout-qrcode.png"
      link.click()
      URL.revokeObjectURL(objectUrl)
    } catch {
      window.open(qrUrl, "_blank")
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2 min-w-0">
            <Share2 className="w-4 h-4 text-primary shrink-0" />
            <h2 className="text-base font-semibold text-foreground truncate">Compartilhar checkout</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[calc(100vh-8rem)] overflow-y-auto">
          <div className="text-center space-y-0.5">
            <p className="text-sm font-medium text-foreground">{title}</p>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>

          <div className="flex justify-center">
            <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
              <img
                src={qrUrl}
                alt="QR Code do checkout"
                width={200}
                height={200}
                className="rounded-lg block"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>Escaneie ou copie o link</span>
            </div>
            <div className="flex items-stretch gap-2">
              <div className="flex-1 min-w-0 h-10 px-3 rounded-lg bg-secondary/50 border border-border text-xs text-foreground flex items-center font-mono overflow-hidden">
                <span className="truncate">{url}</span>
              </div>
              <Button type="button" onClick={copy} size="sm" className="h-10 px-3 shrink-0">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <Button type="button" variant="outline" size="sm" className="w-full h-10" onClick={() => void downloadQr()}>
              <Download className="w-4 h-4 mr-2" />
              Baixar QR Code
            </Button>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-2">Compartilhar via</p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/?text=${message}%20${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-[#25D366] text-white text-sm font-medium hover:opacity-90 flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 shrink-0" /> WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-[#0088cc] text-white text-sm font-medium hover:opacity-90 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 shrink-0" /> Telegram
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${message}&url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-black text-white text-sm font-medium hover:opacity-90 flex items-center justify-center gap-2"
              >
                <Twitter className="w-4 h-4 shrink-0" /> X
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-lg bg-[#1877F2] text-white text-sm font-medium hover:opacity-90 flex items-center justify-center gap-2"
              >
                <Facebook className="w-4 h-4 shrink-0" /> Facebook
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
