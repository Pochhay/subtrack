"use client";

import { CountUp } from "@/components/kinetic/count-up";
import { formatMoney } from "@/lib/money";

export function StatValue({
  value,
  money = false,
  currency = "USD",
}: {
  value: number;
  money?: boolean;
  currency?: string;
}) {
  return (
    <CountUp
      value={value}
      format={
        money
          ? (n) => formatMoney(n, currency)
          : (n) => String(Math.round(n))
      }
    />
  );
}
