"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatMoney } from "@/lib/money";

interface Datum {
  name: string;
  color: string;
  value: number;
}

export function CategoryChart({
  data,
  total,
  currency = "USD",
}: {
  data: Datum[];
  total: number;
  currency?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="70%"
              outerRadius="92%"
              paddingAngle={2}
              cornerRadius={4}
              strokeWidth={0}
              animationDuration={450}
              animationEasing="ease-out"
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatMoney(Number(value), currency)}
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                color: "var(--foreground)",
                fontSize: "0.75rem",
                boxShadow: "none",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
            /month
          </span>
          <span className="font-mono text-lg font-normal tabular-nums tracking-tight text-foreground">
            {formatMoney(total, currency)}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-3">
        {data.map((d) => {
          const pct = total > 0 ? (d.value / total) * 100 : 0;
          return (
            <li key={d.name}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-foreground">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: d.color }}
                  />
                  {d.name}
                </span>
                <span className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="text-muted-foreground">{Math.round(pct)}%</span>
                  <span className="text-foreground">{formatMoney(d.value, currency)}</span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: d.color,
                    transitionTimingFunction: "var(--ease-out-expo)",
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
