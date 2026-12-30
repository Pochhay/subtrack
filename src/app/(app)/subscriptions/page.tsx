import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { categories, subscriptions } from "@/db/schema";
import { requireProfile } from "@/lib/auth";
import { normalizeCurrencyCode } from "@/lib/money";
import { FREE_SUBSCRIPTION_LIMIT } from "@/lib/plans";
import { SubscriptionList } from "@/components/subscriptions/subscription-list";

export const metadata: Metadata = { title: "Subscriptions" };

export default async function SubscriptionsPage(props: {
  searchParams: Promise<{ new?: string }>;
}) {
  const { new: newParam } = await props.searchParams;
  const { user, profile } = await requireProfile();

  const [subs, cats] = await Promise.all([
    db.query.subscriptions.findMany({
      where: eq(subscriptions.userId, user.id),
      orderBy: [asc(subscriptions.nextRenewal)],
    }),
    db.query.categories.findMany({ orderBy: [asc(categories.id)] }),
  ]);

  const isFree = profile.plan === "free";
  const usagePct = isFree
    ? Math.min(100, Math.round((subs.length / FREE_SUBSCRIPTION_LIMIT) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            Ledger
          </p>
          <h1 className="mt-1 text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
            Subscriptions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isFree
              ? `${subs.length} of ${FREE_SUBSCRIPTION_LIMIT} slots used on Free.`
              : `${subs.length} subscription${subs.length === 1 ? "" : "s"} tracked on Pro.`}
          </p>
        </div>

        {isFree && (
          <div className="w-full max-w-xs rounded-[8px] border border-border bg-surface p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-mono tabular-nums text-foreground">
                {subs.length}/{FREE_SUBSCRIPTION_LIMIT} Free limit
              </span>
              {subs.length >= FREE_SUBSCRIPTION_LIMIT - 1 && (
                <Link
                  href="/settings"
                  className="font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
                >
                  Upgrade to Pro
                </Link>
              )}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-border-soft">
              <div
                className="h-full rounded-full bg-charcoal transition-[width] duration-300 dark:bg-foreground"
                style={{ width: `${usagePct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <SubscriptionList
        subscriptions={subs}
        categories={cats}
        defaultCurrency={normalizeCurrencyCode(profile.defaultCurrency)}
        initialOpenAdd={newParam === "1"}
      />
    </div>
  );
}
