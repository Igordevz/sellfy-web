const EXCHANGE_RATE = 5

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
