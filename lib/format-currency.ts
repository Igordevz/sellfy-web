const EXCHANGE_RATE = 5

export function formatBRLAmount(value: number): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function parseBRLAmount(value: string): number {
  const digits = value.replace(/\D/g, "")
  if (!digits) return 0
  return Number(digits) / 100
}

export function maskBRLAmountInput(raw: string, maxAmount?: number): string {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return ""
  let amount = Number(digits) / 100
  if (maxAmount !== undefined) {
    const maxDigits = String(Math.round(maxAmount * 100)).length
    amount = Number(digits.slice(0, maxDigits)) / 100
    amount = Math.min(amount, maxAmount)
  }
  return formatBRLAmount(amount)
}

export function formatCurrency(value: number): string {
  if (typeof window === 'undefined') {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  }

  const currency = localStorage.getItem("sellfy_currency") || "BRL";

  if (currency === "USD") {
    const usdValue = value / EXCHANGE_RATE;
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(usdValue);
  }

  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
