import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { requireProfile } from "@/lib/auth";
import { FREE_SUBSCRIPTION_LIMIT } from "@/lib/plans";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ManageBillingButton,
  UpgradeButton,
} from "@/components/settings/billing-buttons";
import { ExportButton } from "@/components/settings/export-button";
import { PreferencesForm } from "@/components/settings/preferences-form";
import { UpgradedToast } from "@/components/settings/upgraded-toast";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage(props: {
  searchParams: Promise<{ upgraded?: string }>;
}) {
  const { upgraded } = await props.searchParams;
  const { user, profile } = await requireProfile();

  const [{ value: subCount }] = await db
    .select({ value: count() })
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id));

  const isPro = profile.plan === "pro";
  const usagePct = isPro
    ? 0
    : Math.min(100, Math.round((subCount / FREE_SUBSCRIPTION_LIMIT) * 100));

  return (
    <div className="max-w-2xl space-y-6">
      {upgraded === "1" && <UpgradedToast isPro={isPro} />}
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
          Workspace
        </p>
        <h1 className="mt-1 text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
          Settings
        </h1>
      </div>

      {/* Plan Card */}
      <Card className={isPro ? "border-2 border-primary" : ""}>
        <CardHeader>
          <CardTitle>Plan &amp; billing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-lg font-normal text-foreground">
                {isPro ? "Pro" : "Free"}
                <span
                  className={
                    isPro
                      ? "rounded-[6px] bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground"
                      : "rounded-[6px] border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                  }
                >
                  {isPro ? "Unlimited" : `${subCount}/${FREE_SUBSCRIPTION_LIMIT} used`}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {isPro
                  ? "Unlimited subscriptions, custom reminder windows, and full billing portal access."
                  : `You are using ${subCount} of ${FREE_SUBSCRIPTION_LIMIT} subscriptions on Free. Upgrade to Pro for unlimited tracking.`}
              </p>
            </div>
            {isPro ? <ManageBillingButton /> : <UpgradeButton />}
          </div>
          {!isPro && (
            <div className="h-1.5 overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-charcoal transition-[width] duration-300 dark:bg-foreground"
                style={{ width: `${usagePct}%` }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preferences Card */}
      <Card>
        <CardHeader>
          <CardTitle>Currency &amp; reminders</CardTitle>
        </CardHeader>
        <CardContent>
          <PreferencesForm
            defaultCurrency={profile.defaultCurrency}
            remindersEnabled={profile.remindersEnabled}
            reminderDays={profile.reminderDays}
          />
        </CardContent>
      </Card>

      {/* Data Card */}
      <Card>
        <CardHeader>
          <CardTitle>Data export</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-foreground">Export subscriptions</p>
            <p className="text-sm text-muted-foreground">
              Download your full recurring ledger as a formula-safe CSV file.
            </p>
          </div>
          <ExportButton />
        </CardContent>
      </Card>

      {/* Account Card */}
      <Card>
        <CardHeader>
          <CardTitle>Account &amp; security</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-foreground">{profile.email}</p>
            <p className="text-xs text-muted-foreground">
              Signed in via Supabase Auth.
            </p>
          </div>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
          >
            Change / reset password
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
