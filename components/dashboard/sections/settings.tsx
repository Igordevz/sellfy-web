"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { uploadToR2 } from "@/components/ui/image-upload-field";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api";
import {
  Loader2, Check, Eye, EyeOff, Pencil, Sun, Moon, User, Landmark, Shield, Palette,
} from "lucide-react";

const PIX_TYPES = [
  { value: "CPF", label: "CPF" },
  { value: "CNPJ", label: "CNPJ" },
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Celular" },
  { value: "RANDOM", label: "Chave aleatória" },
];

function applyPixMask(value: string, type: string): string {
  const digits = value.replace(/\D/g, "");
  if (type === "CPF")
    return digits.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2").slice(0, 14);
  if (type === "CNPJ")
    return digits.replace(/(\d{2})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1/$2").replace(/(\d{4})(\d{1,2})$/, "$1-$2").slice(0, 18);
  if (type === "PHONE")
    return digits.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d{1,4})$/, "$1-$2").slice(0, 15);
  return value;
}

function getPixPlaceholder(type: string): string {
  switch (type) {
    case "CPF": return "000.000.000-00";
    case "CNPJ": return "00.000.000/0000-00";
    case "EMAIL": return "seu@email.com";
    case "PHONE": return "(00) 00000-0000";
    case "RANDOM": return "Chave aleatória";
    default: return "Chave PIX";
  }
}

function ProfileSection() {
  const { user, refreshSession } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarPosition, setAvatarPosition] = useState("center");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const positionCycle = ["center", "top", "bottom", "left", "right"];

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setAvatarUrl(user.avatarUrl ?? null);
    }
  }, [user]);

  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "??";

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setUploading(true);
    try {
      const url = await uploadToR2(file, "avatar");
      setAvatarUrl(url);
      await api.patch("/auth/user", { name, email, avatarUrl: url });
      await refreshSession();
    } catch { /* ignore */ }
    setUploading(false);
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      await api.patch("/auth/user", { name, email, avatarUrl });
      await refreshSession();
      setMsg("ok");
    } catch (err: unknown) {
      setMsg((err as { message?: string })?.message || "Erro ao salvar");
    }
    setSaving(false);
  };

  return (
    <AccordionItem value="perfil" className="border-border/50">
      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3">
        <span className="flex items-center gap-2"><User className="w-4 h-4 text-muted-foreground" />Perfil</span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-5 pt-2">
      <div className="flex items-center gap-4">
        <div className="relative group shrink-0">
          <Avatar className="size-14 bg-secondary">
            {avatarUrl ? (
              <AvatarImage src={avatarUrl} alt={user?.name} className="object-cover" style={{ objectPosition: avatarPosition }} />
            ) : null}
            <AvatarFallback className="bg-accent text-accent-foreground text-lg font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
          <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-md hover:bg-accent/90 disabled:opacity-50">
            {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Pencil className="w-3 h-3" />}
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{user?.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
        {avatarUrl && (
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[10px] text-muted-foreground mr-0.5">Enquadrar</span>
            {positionCycle.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setAvatarPosition(pos)}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  avatarPosition === pos
                    ? "border-accent bg-accent/20"
                    : "border-border hover:border-accent/50"
                }`}
                title={pos === "center" ? "Centro" : pos === "top" ? "Topo" : pos === "bottom" ? "Base" : pos === "left" ? "Esquerda" : "Direita"}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    avatarPosition === pos ? "bg-accent" : "bg-muted-foreground/40"
                  }`}
                  style={
                    pos === "top" ? { marginTop: "-3px" } :
                    pos === "bottom" ? { marginBottom: "-3px" } :
                    pos === "left" ? { marginRight: "-3px" } :
                    pos === "right" ? { marginLeft: "-3px" } :
                    {}
                  }
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Nome</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} className="h-9 text-sm bg-secondary border-border" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-9 text-sm bg-secondary border-border" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : msg === "ok" ? <Check className="w-3.5 h-3.5" /> : "Salvar"}
        </Button>
      </div>
      {msg && msg !== "ok" && <p className="text-xs text-destructive text-right">{msg}</p>}
        </div>
        </AccordionContent>
      </AccordionItem>
  );
}

function BankSection() {
  const [bank, setBank] = useState({ fullname: "", keyPix: "", keyPixType: "CPF" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/auth/bank-user").then((b: any) => { if (b) setBank(b); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!bank.fullname || !bank.keyPix) { setMsg("Preencha todos os campos"); return; }
    setSaving(true);
    setMsg("");
    try {
      await api.patch("/auth/bank-user", bank);
      setMsg("ok");
    } catch (err: unknown) { setMsg((err as { message?: string })?.message || "Erro"); }
    setSaving(false);
  };

  return (
    <AccordionItem value="banco" className="border-border/50">
      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3">
        <span className="flex items-center gap-2"><Landmark className="w-4 h-4 text-muted-foreground" />Banco</span>
      </AccordionTrigger>
      <AccordionContent>
      {loading ? (
        <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 text-accent animate-spin" /></div>
      ) : (
        <div className="space-y-5 pt-2">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Titular</Label>
            <Input value={bank.fullname} onChange={(e) => setBank({ ...bank, fullname: e.target.value })} placeholder="Nome no banco" className="h-9 text-sm bg-secondary border-border" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tipo de chave</Label>
            <Select value={bank.keyPixType} onValueChange={(t) => setBank({ ...bank, keyPixType: t, keyPix: "" })}>
              <SelectTrigger className="h-9 text-sm bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PIX_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Chave PIX</Label>
            <Input value={bank.keyPix} onChange={(e) => setBank({ ...bank, keyPix: ["CPF", "CNPJ", "PHONE"].includes(bank.keyPixType) ? applyPixMask(e.target.value, bank.keyPixType) : e.target.value })} placeholder={getPixPlaceholder(bank.keyPixType)} className="h-9 text-sm bg-secondary border-border font-mono" />
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : msg === "ok" ? <Check className="w-3.5 h-3.5" /> : "Salvar"}
            </Button>
          </div>
          {msg && msg !== "ok" && <p className="text-xs text-destructive text-right">{msg}</p>}
        </div>
      )}
        </AccordionContent>
      </AccordionItem>
  );
}

function SecuritySection() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const save = async () => {
    if (form.newPassword !== form.confirmPassword) { setMsg("Senhas não conferem"); return; }
    if (form.newPassword.length < 6) { setMsg("Mínimo 6 caracteres"); return; }
    setSaving(true);
    setMsg("");
    try {
      await api.post("/auth/change-password", { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setMsg("ok");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: unknown) { setMsg((err as { message?: string })?.message || "Erro"); }
    setSaving(false);
  };

  return (
    <AccordionItem value="seguranca" className="border-border/50">
      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3">
        <span className="flex items-center gap-2"><Shield className="w-4 h-4 text-muted-foreground" />Segurança</span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-5 pt-2">
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Senha atual</Label>
        <div className="relative">
          <Input type={show ? "text" : "password"} value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className="h-9 text-sm bg-secondary border-border pr-9" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Nova senha</Label>
          <Input type={show ? "text" : "password"} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="h-9 text-sm bg-secondary border-border" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Confirmar</Label>
          <Input type={show ? "text" : "password"} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="h-9 text-sm bg-secondary border-border" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : msg === "ok" ? <Check className="w-3.5 h-3.5" /> : "Alterar senha"}
        </Button>
      </div>
      {msg && msg !== "ok" && <p className="text-xs text-destructive text-right">{msg}</p>}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const [compact, setCompact] = useState(false);
  const [currency, setCurrency] = useState("BRL");

  useEffect(() => {
    setCompact(localStorage.getItem("sellfy_compact") === "true");
    setCurrency(localStorage.getItem("sellfy_currency") || "BRL");
  }, []);

  return (
    <AccordionItem value="aparencia" className="border-border/50">
      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3">
        <span className="flex items-center gap-2"><Palette className="w-4 h-4 text-muted-foreground" />Aparência</span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-5 pt-2">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {theme === "dark" ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
            <span className="text-sm">Modo escuro</span>
          </div>
          <Switch checked={theme === "dark"} onCheckedChange={(v) => setTheme(v ? "dark" : "light")} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-sm">Moeda</span>
          </div>
          <Select value={currency} onValueChange={(v) => { setCurrency(v); localStorage.setItem("sellfy_currency", v); }}>
            <SelectTrigger className="w-24 h-9 text-sm bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="BRL">🇧🇷 BRL</SelectItem>
              <SelectItem value="USD">🇺🇸 USD</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-muted-foreground">
              <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            <span className="text-sm">Visão compacta</span>
          </div>
          <Switch checked={compact} onCheckedChange={(v) => { setCompact(v); localStorage.setItem("sellfy_compact", v ? "true" : "false"); }} />
        </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export function SettingsSection() {
  return (
    <div className="py-8 px-4 max-w-2xl mx-auto">
      <h2 className="text-lg font-semibold text-foreground mb-8">Configurações</h2>
      <Accordion type="multiple" defaultValue={["perfil"]} className="space-y-2">
        <ProfileSection />
        <BankSection />
        <SecuritySection />
        <AppearanceSection />
      </Accordion>
    </div>
  );
}
