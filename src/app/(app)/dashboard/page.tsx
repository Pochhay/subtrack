import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { categories, subscriptions } from "@/db/schema";
import { requireProfile } from "@/lib/auth";
import { daysUntil, formatDate } from "@/lib/dates";
import {
  formatMoney,
  monthlyCost,
  normalizeCurrencyCode,
  totalMonthly,
  totalsByCurrency,
} from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { StatValue } from "@/components/dashboard/stat-value";
import {
  IconArrowRight,
  IconCalendar,
  IconLayers,
  IconPause,
  IconPlus,
  IconTrendUp,
  IconWallet,
  IconZap,
} from "@/components/icons";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage() {
  const { user, profile } = await requireProfile();
  const displayCurrency = normalizeCurrencyCode(profile.defaultCurrency);

  const [subs, cats] = await Promise.all([
    db.query.subscriptions.findMany({
      where: eq(subscriptions.userId, user.id),
      orderBy: [asc(subscriptions.nextRenewal)],
    }),
    db.query.categories.findMany({ orderBy: [asc(categories.id)] }),
  ]);

  const active = subs.filter((s) => s.isActive);
  const paused = subs.filter((s) => !s.isActive);
  const currencyTotals = totalsByCurrency(subs);
  const hasMultipleCurrencies = currencyTotals.length > 1;
  const primaryActiveMonthly = hasMultipleCurrencies
    ? active
        .filter((s) => normalizeCurrencyCode(s.currency) === displayCurrency)
        .reduce((sum, s) => sum + monthlyCost(Number(s.cost), s.billingCycle), 0)
    : totalMonthly(subs);
  const primaryYearly = primaryActiveMonthly * 12;

  const pausedSavings = paused
    .filter((s) =>
      hasMultipleCurrencies
        ? normalizeCurrencyCode(s.currency) === displayCurrency
        : true,
    )
    .reduce((sum, s) => sum + monthlyCost(Number(s.cost), s.billingCycle), 0);

  const catById = new Map(cats.map((c) => [c.id, c]));

  const biggest = [...active].sort(
    (a, b) =>
      monthlyCost(Number(b.cost), b.billingCycle) -
      monthlyCost(Number(a.cost), a.billingCycle),
  )[0];

  const byCategory = new Map<string, { name: string; color: string; value: number }>();
  for (const s of active) {
    if (
      hasMultipleCurrencies &&
      normalizeCurrencyCode(s.currency) !== displayCurrency
    ) {
      continue;
    }
    const cat = s.categoryId ? catById.get(s.categoryId) : undefined;
    const key = cat?.name ?? "Uncategorized";
    const color = cat?.color ?? "#8a8f98";
    const prev = byCategory.get(key) ?? { name: key, color, value: 0 };
    prev.value += monthlyCost(Number(s.cost), s.billingCycle);
    byCategory.set(key, prev);
  }
  const chartData = [...byCategory.values()].sort((a, b) => b.value - a.value);

  const upcomingAndOverdue = active
    .map((s) => ({ sub: s, days: daysUntil(s.nextRenewal) }))
    .filter(({ days }) => days <= 30)
    .sort((a, b) => a.days - b.days)
    .slice(0, 7);

  return (
    <div className="space-y-6">
      <div className="rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
            Recurring spend at a glance
          </h1>
        </div>
        <Link href="/subscriptions?new=1">
          <Button variant="primary" size="md">
            <IconPlus size={15} />
            Add subscription
          </Button>
        </Link>
      </div>

      {/* Top 4 KPI tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rise rise-1 p-5">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            <IconWallet size={13} />
            Monthly spend
          </div>
          <p className="mt-4 font-mono text-3xl font-normal tracking-tight text-foreground">
            <StatValue
              value={primaryActiveMonthly}
              money
              currency={hasMultipleCurrencies ? displayCurrency : (currencyTotals[0]?.currency ?? displayCurrency)}
            />
          </p>
          <p className="mt-1.5 text-xs tabular-nums text-muted-foreground">
            {formatMoney(
              primaryYearly,
              hasMultipleCurrencies
                ? displayCurrency
                : (currencyTotals[0]?.currency ?? displayCurrency),
            )}{" "}
            / year
          </p>
          {hasMultipleCurrencies && (
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border-soft pt-3">
              {currencyTotals.map((t) => (
                <span
                  key={t.currency}
                  className="rounded-[6px] border border-border bg-surface px-2 py-0.5 font-mono text-[11px] tabular-nums text-foreground"
                >
                  {formatMoney(t.monthly, t.currency)}/mo
                </span>
              ))}
            </div>
          )}
        </Card>

        <Card className="rise rise-2 p-5">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            <IconLayers size={13} />
            Active
          </div>
          <p className="mt-4 font-mono text-3xl font-normal tracking-tight text-foreground">
            <StatValue value={active.length} />
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {paused.length > 0 ? `${paused.length} paused` : "All subscriptions running"}
          </p>
        </Card>

        <Card className="rise rise-3 p-5">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            <IconZap size={13} />
            Biggest expense
          </div>
          <p className="mt-4 truncate text-2xl font-normal tracking-tight text-foreground">
            {biggest ? biggest.name : "—"}
          </p>
          <p className="mt-1.5 font-mono text-xs tabular-nums text-muted-foreground">
            {biggest
              ? `${formatMoney(monthlyCost(Number(biggest.cost), biggest.billingCycle), biggest.currency)}/mo`
              : "No active plans yet"}
          </p>
        </Card>

        <Card className="rise rise-4 p-5">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            <IconPause size={13} />
            Paused savings
          </div>
          <p className="mt-4 font-mono text-3xl font-normal tracking-tight text-success">
            <StatValue value={pausedSavings} money currency={displayCurrency} />
          </p>
          <p className="mt-1.5 font-mono text-xs tabular-nums text-muted-foreground">
            {formatMoney(pausedSavings * 12, displayCurrency)} / year saved
          </p>
        </Card>
      </div>

      {/* Main 12-column analytical split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card tone="stone" className="rise rise-5 p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              <IconTrendUp size={13} />
              Spend by category
            </div>
            {hasMultipleCurrencies && (
              <span className="text-[11px] text-muted-foreground">
                Showing {displayCurrency} only
              </span>
            )}
          </div>
          {chartData.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-border bg-card py-14 text-center">
              <p className="text-sm text-muted-foreground">
                No active subscriptions to chart yet.
              </p>
              <Link
                href="/subscriptions?new=1"
                className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-foreground hover:underline"
              >
                Add your first subscription <IconArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <CategoryChart
              data={chartData}
              total={primaryActiveMonthly}
              currency={hasMultipleCurrencies ? displayCurrency : (currencyTotals[0]?.currency ?? displayCurrency)}
            />
          )}
        </Card>

        <Card className="rise rise-6 p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              <IconCalendar size={13} />
              Upcoming &amp; overdue
            </div>
            <Link
              href="/subscriptions"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              View all →
            </Link>
          </div>
          {upcomingAndOverdue.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-border bg-surface py-14 text-center">
              <p className="text-sm text-muted-foreground">
                Nothing due in the next 30 days.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-soft">
              {upcomingAndOverdue.map(({ sub: s, days }) => {
                const cat = s.categoryId ? catById.get(s.categoryId) : undefined;
                const isOverdue = days < 0;
                const isSoon = days >= 0 && days <= 7;
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: isOverdue
                            ? "var(--destructive)"
                            : (cat?.color ?? "var(--border-strong)"),
                        }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {s.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{formatDate(s.nextRenewal)}</span>
                          {isOverdue && (
                            <span className="rounded-[4px] bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
                              Overdue
                            </span>
                          )}
                          {isSoon && (
                            <span className="rounded-[4px] bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
                              {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days}d`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="font-mono text-sm tabular-nums text-foreground">
                        {formatMoney(Number(s.cost), s.currency)}
                      </span>
                      {cat && (
                        <Badge color={cat.color} className="hidden sm:inline-flex">
                          {cat.name}
                        </Badge>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
