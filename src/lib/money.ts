import type { Subscription } from "@/db/schema";

export type BillingCycle = "weekly" | "monthly" | "yearly";

export const SUPPORTED_CURRENCIES = [
  { code: "USD", label: "USD ($)" },
  { code: "EUR", label: "EUR (€)" },
  { code: "GBP", label: "GBP (£)" },
  { code: "CAD", label: "CAD ($)" },
  { code: "AUD", label: "AUD ($)" },
  { code: "JPY", label: "JPY (¥)" },
  { code: "SGD", label: "SGD ($)" },
  { code: "KHR", label: "KHR (៛)" },
] as const;

const WEEKS_PER_MONTH = 52 / 12;

export function monthlyCost(cost: number, cycle: BillingCycle): number {
  switch (cycle) {
    case "weekly":
      return cost * WEEKS_PER_MONTH;
    case "monthly":
      return cost;
    case "yearly":
      return cost / 12;
  }
}

export function yearlyCost(cost: number, cycle: BillingCycle): number {
  return monthlyCost(cost, cycle) * 12;
}

export function totalMonthly(
  subs: Pick<Subscription, "cost" | "billingCycle" | "isActive">[],
): number {
  return subs
    .filter((s) => s.isActive)
    .reduce((sum, s) => sum + monthlyCost(Number(s.cost), s.billingCycle), 0);
}

export interface CurrencyTotal {
  currency: string;
  monthly: number;
  yearly: number;
}

/** Group active subscriptions by currency so mixed currencies are never summed silently. */
export function totalsByCurrency(
  subs: Pick<Subscription, "cost" | "billingCycle" | "isActive" | "currency">[],
): CurrencyTotal[] {
  const byCode = new Map<string, number>();
  for (const s of subs) {
    if (!s.isActive) continue;
    const code = normalizeCurrencyCode(s.currency);
    byCode.set(code, (byCode.get(code) ?? 0) + monthlyCost(Number(s.cost), s.billingCycle));
  }
  return [...byCode.entries()]
    .map(([currency, monthly]) => ({
      currency,
      monthly,
      yearly: monthly * 12,
    }))
    .sort((a, b) => b.monthly - a.monthly);
}

export function normalizeCurrencyCode(currency = "USD"): string {
  const trimmed = currency.trim();
  return /^[A-Za-z]{3}$/.test(trimmed) ? trimmed.toUpperCase() : "USD";
}

export function formatMoney(amount: number, currency = "USD"): string {
  // Intl throws RangeError on malformed codes; never let bad data break a render
  const code = normalizeCurrencyCode(currency);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
  }).format(amount);
}
