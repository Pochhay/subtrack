"use client";

import { useState } from "react";
import { IconCheck, IconPause, IconPlay } from "@/components/icons";
import { formatMoney, monthlyCost, type BillingCycle } from "@/lib/money";

interface DemoSubscription {
  id: string;
  name: string;
  cost: number;
  billingCycle: BillingCycle;
  category: string;
  color: string;
  dueInDays: number;
  isActive: boolean;
}

const INITIAL_SUBS: DemoSubscription[] = [
  { id: "chatgpt", name: "ChatGPT Plus", cost: 20, billingCycle: "monthly", category: "Software", color: "#3b82f6", dueInDays: 2, isActive: true },
  { id: "netflix", name: "Netflix", cost: 15.49, billingCycle: "monthly", category: "Streaming", color: "#dc2626", dueInDays: 6, isActive: true },
  { id: "figma", name: "Figma", cost: 144, billingCycle: "yearly", category: "Software", color: "#3b82f6", dueInDays: 14, isActive: true },
  { id: "spotify", name: "Spotify", cost: 11.99, billingCycle: "monthly", category: "Music", color: "#7c3aed", dueInDays: 19, isActive: true },
  { id: "icloud", name: "iCloud+", cost: 2.99, billingCycle: "monthly", category: "Cloud", color: "#0891b2", dueInDays: 24, isActive: true },
];

export function HeroPreview() {
  const [subs, setSubs] = useState<DemoSubscription[]>(INITIAL_SUBS);

  function toggleSub(id: string) {
    setSubs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
    );
  }

  const active = subs.filter((s) => s.isActive);
  const paused = subs.filter((s) => !s.isActive);

  const monthly = active.reduce(
    (sum, s) => sum + monthlyCost(s.cost, s.billingCycle),
    0,
  );
  const yearly = monthly * 12;
  const pausedSavings = paused.reduce(
    (sum, s) => sum + monthlyCost(s.cost, s.billingCycle),
    0,
  );

  const byCat = new Map<string, { name: string; color: string; value: number }>();
  for (const s of active) {
    const prev = byCat.get(s.category) ?? {
      name: s.category,
      color: s.color,
      value: 0,
    };
    prev.value += monthlyCost(s.cost, s.billingCycle);
    byCat.set(s.category, prev);
  }
  const catRows = [...byCat.values()].sort((a, b) => b.value - a.value);

  const upcoming = [...active]
    .sort((a, b) => a.dueInDays - b.dueInDays)
    .slice(0, 3);

  return (
    <div className="rounded-[12px] border border-border bg-surface p-3 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex size-5 items-center justify-center rounded-[4px] border border-border bg-card text-foreground">
            <IconCheck size={11} />
          </span>
          Interactive preview — toggle pause on any row to see totals update live
        </div>
        {paused.length > 0 && (
          <button
            type="button"
            onClick={() => setSubs(INITIAL_SUBS)}
            className="text-xs font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
          >
            Reset preview
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Left: Live subscription rows */}
        <div className="overflow-hidden rounded-[10px] border border-border bg-card lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border-soft px-4 py-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Recurring ledger
            </span>
            <span className="text-xs tabular-nums text-muted-foreground">
              {active.length} active{paused.length > 0 ? ` · ${paused.length} paused` : ""}
            </span>
          </div>
          <ul className="divide-y divide-border-soft">
            {subs.map((s) => {
              const norm = monthlyCost(s.cost, s.billingCycle);
              return (
                <li
                  key={s.id}
                  className={
                    "flex items-center justify-between gap-3 px-4 py-3 transition-opacity " +
                    (s.isActive ? "" : "opacity-55")
                  }
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {s.name}
                        {!s.isActive && (
                          <span className="ml-2 rounded-[4px] border border-border bg-surface px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                            Paused
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {s.category} · {s.billingCycle === "yearly" ? `${formatMoney(s.cost)}/yr` : `in ${s.dueInDays}d`}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-sm tabular-nums text-foreground">
                      {formatMoney(norm)}
                      <span className="text-xs text-muted-foreground">/mo</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSub(s.id)}
                      aria-label={s.isActive ? `Pause ${s.name}` : `Resume ${s.name}`}
                      className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
                    >
                      {s.isActive ? (
                        <>
                          <IconPause size={11} /> Pause
                        </>
                      ) : (
                        <>
                          <IconPlay size={11} /> Resume
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: Live spend summary */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[10px] border border-border bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                Monthly spend
              </p>
              <p className="mt-2 font-mono text-2xl font-normal tracking-tight tabular-nums text-foreground">
                {formatMoney(monthly)}
              </p>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                {formatMoney(yearly)} / year
              </p>
            </div>
            <div className="rounded-[10px] border border-border bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                Paused savings
              </p>
              <p className="mt-2 font-mono text-2xl font-normal tracking-tight tabular-nums text-success">
                {formatMoney(pausedSavings)}
              </p>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                {formatMoney(pausedSavings * 12)} / year
              </p>
            </div>
          </div>

          <div className="rounded-[10px] border border-border bg-card p-4">
            <p className="mb-3 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              By category
            </p>
            {catRows.length === 0 ? (
              <p className="py-3 text-xs text-muted-foreground">
                All subscriptions paused — {formatMoney(0)}/mo active spend.
              </p>
            ) : (
              <div className="space-y-2.5">
                {catRows.map((c) => {
                  const pct = monthly > 0 ? Math.round((c.value / monthly) * 100) : 0;
                  return (
                    <div key={c.name}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-foreground">{c.name}</span>
                        <span className="font-mono tabular-nums text-muted-foreground">
                          {formatMoney(c.value)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                        <div
                          className="h-full rounded-full transition-[width] duration-300"
                          style={{ width: `${pct}%`, backgroundColor: c.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-[10px] border border-border bg-card p-4">
            <p className="mb-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              Next 30 days
            </p>
            {upcoming.length === 0 ? (
              <p className="text-xs text-muted-foreground">No upcoming renewals.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {upcoming.map((s) => (
                  <li key={s.id} className="flex items-center justify-between">
                    <span className="text-foreground">{s.name}</span>
                    <span className="font-mono tabular-nums text-muted-foreground">
                      in {s.dueInDays}d · {formatMoney(s.cost)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
