import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { HeroPreview } from "@/components/landing/hero-preview";
import {
  IconArrowRight,
  IconBell,
  IconCheck,
  IconDownload,
  IconLogo,
  IconSliders,
} from "@/components/icons";

const trackedServices = [
  "Netflix",
  "Spotify",
  "ChatGPT Plus",
  "Claude Pro",
  "iCloud+",
  "Figma",
  "Notion",
  "Adobe CC",
  "GitHub Copilot",
  "YouTube Premium",
  "Dropbox",
  "Xbox Game Pass",
];

const freeFeatures = [
  "Track up to 5 subscriptions",
  "Cycle-normalized monthly & yearly totals",
  "Spend-by-category breakdown",
  "Renewal reminder emails",
  "One-click CSV export",
];

const proFeatures = [
  "Unlimited subscriptions",
  "Custom reminder windows (1–14 days)",
  "Multi-currency spend tracking",
  "Pause & resume savings insights",
  "Self-serve Stripe billing portal",
];

export default async function LandingPage() {
  let isSignedIn = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isSignedIn = Boolean(user);
  } catch {
    isSignedIn = false;
  }

  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      {/* Announcement bar */}
      <div className="flex h-10 items-center justify-center bg-charcoal px-4 text-center text-xs text-charcoal-foreground">
        <p className="truncate">
          Custom renewal windows (1–14 days) and multi-currency tracking now live.{" "}
          <a href="#pricing" className="underline underline-offset-4 hover:opacity-80">
            See plans
          </a>
        </p>
      </div>

      {/* Sticky navigation */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 text-sm font-medium tracking-tight">
              <IconLogo size={20} className="text-foreground" />
              <span>SubTrack</span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
              <a href="#features" className="transition-colors hover:text-foreground">
                Features
              </a>
              <a href="#pricing" className="transition-colors hover:text-foreground">
                Pricing
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isSignedIn ? (
              <Link href="/dashboard">
                <Button size="sm" variant="primary">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" variant="primary">
                    Start free
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="max-w-3xl">
            <p className="rise mb-4 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Subscription control
            </p>
            <h1 className="rise rise-1 text-4xl font-normal leading-[1.05] tracking-[-0.025em] sm:text-6xl">
              <span className="text-foreground">Every recurring charge.</span>{" "}
              <span className="text-muted-foreground">Zero surprise renewals.</span>
            </h1>
            <p className="rise rise-2 mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Track weekly, monthly, and yearly subscriptions in one clean ledger.
              See true monthly spend, pause unused services, and get an email
              before every renewal hits.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-3">
              <Link href={isSignedIn ? "/dashboard" : "/signup"}>
                <Button size="lg" variant="primary">
                  {isSignedIn ? "Open dashboard" : "Start tracking free"}
                  <IconArrowRight size={15} />
                </Button>
              </Link>
              <a href="#pricing">
                <Button size="lg" variant="dark">
                  View pricing
                </Button>
              </a>
            </div>
            <p className="rise rise-4 mt-4 text-xs text-muted-foreground">
              Free forever for up to 5 subscriptions. No credit card required.
            </p>
          </div>

          {/* Interactive product hero */}
          <div className="rise rise-5 mt-12">
            <HeroPreview />
          </div>
        </section>

        {/* Service ledger grid */}
        <section className="border-y border-border-soft bg-background">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Built for the subscriptions you already pay for
            </p>
            <div className="grid grid-cols-2 border-l border-t border-border-soft sm:grid-cols-3 md:grid-cols-6">
              {trackedServices.map((name) => (
                <div
                  key={name}
                  className="flex h-14 items-center justify-center border-b border-r border-border-soft px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  {name}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature grid on warm stone cards */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Why SubTrack
            </p>
            <h2 className="text-3xl font-normal leading-tight tracking-[-0.02em] sm:text-4xl">
              <span className="text-foreground">Clarity without spreadsheets.</span>{" "}
              <span className="text-muted-foreground">Every dollar normalized.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Feature 1 */}
            <div className="flex flex-col justify-between rounded-[12px] border border-border bg-surface p-6">
              <div>
                <div className="mb-4 inline-flex size-9 items-center justify-center rounded-[6px] border border-border bg-card text-foreground">
                  <IconSliders size={16} />
                </div>
                <h3 className="text-lg font-normal tracking-tight text-foreground">
                  Normalized spend &amp; multi-currency
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Weekly plans scale by 52/12, yearly plans divide by 12, and mixed
                  currencies stay clearly separated instead of summed wrong.
                </p>
              </div>
              <div className="mt-6 rounded-[8px] border border-border bg-card p-3.5 text-xs">
                <div className="mb-2 flex justify-between text-muted-foreground">
                  <span>Software</span>
                  <span className="font-mono tabular-nums text-foreground">$32.00/mo</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                  <div className="h-full w-3/5 rounded-full bg-charcoal dark:bg-foreground" />
                </div>
                <div className="mt-3 mb-2 flex justify-between text-muted-foreground">
                  <span>Streaming</span>
                  <span className="font-mono tabular-nums text-foreground">$15.49/mo</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                  <div className="h-full w-1/3 rounded-full bg-muted-foreground" />
                </div>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col justify-between rounded-[12px] border border-border bg-surface p-6">
              <div>
                <div className="mb-4 inline-flex size-9 items-center justify-center rounded-[6px] border border-border bg-card text-foreground">
                  <IconBell size={16} />
                </div>
                <h3 className="text-lg font-normal tracking-tight text-foreground">
                  Renewal alerts on your schedule
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Pick how early SubTrack emails you before a charge lands — from
                  1 day out to 14 — with built-in duplicate protection.
                </p>
              </div>
              <div className="mt-6 rounded-[8px] border border-border bg-card p-3.5 text-xs">
                <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                  Email alert · 3 days before
                </p>
                <p className="mt-1.5 font-medium text-foreground">
                  ChatGPT Plus renews soon
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-border-soft pt-2.5">
                  <span className="text-muted-foreground">Scheduled charge</span>
                  <span className="font-mono tabular-nums text-foreground">$20.00 USD</span>
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col justify-between rounded-[12px] border border-border bg-surface p-6">
              <div>
                <div className="mb-4 inline-flex size-9 items-center justify-center rounded-[6px] border border-border bg-card text-foreground">
                  <IconDownload size={16} />
                </div>
                <h3 className="text-lg font-normal tracking-tight text-foreground">
                  Pause savings &amp; portable CSV
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Pause subscriptions you are taking a break from to quantify monthly
                  savings, and export your full ledger to CSV anytime.
                </p>
              </div>
              <div className="mt-6 rounded-[8px] border border-border bg-card p-3.5 font-mono text-[11px] text-muted-foreground">
                <p className="border-b border-border-soft pb-1.5 text-foreground">
                  subtrack-subscriptions.csv
                </p>
                <p className="mt-2 truncate">Figma,144.00,USD,yearly,active</p>
                <p className="mt-1 truncate">Netflix,15.49,USD,monthly,paused</p>
                <p className="mt-1 truncate">Spotify,11.99,USD,monthly,active</p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Pricing
            </p>
            <h2 className="text-3xl font-normal leading-tight tracking-[-0.02em] sm:text-4xl">
              <span className="text-foreground">Simple pricing.</span>{" "}
              <span className="text-muted-foreground">Upgrade only when you outgrow free.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Free Tier */}
            <div className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-8">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-normal text-foreground">Free</h3>
                </div>
                <p className="mt-4 flex items-baseline gap-1">
                  <span className="font-mono text-4xl font-normal tabular-nums text-foreground">
                    $0
                  </span>
                  <span className="text-sm text-muted-foreground">/ forever</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Everything you need to stay on top of your core recurring bills.
                </p>
                <ul className="mt-6 space-y-3 border-t border-border-soft pt-6 text-sm text-foreground">
                  {freeFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <IconCheck size={15} className="mt-0.5 shrink-0 text-muted-foreground" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={isSignedIn ? "/dashboard" : "/signup"} className="mt-8 block">
                <Button variant="dark" size="lg" className="w-full">
                  Start free
                </Button>
              </Link>
            </div>

            {/* Pro Tier — Ramp signature: white surface with acid-lime outline */}
            <div className="flex flex-col justify-between rounded-[8px] border-2 border-primary bg-card p-8">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-normal text-foreground">Pro</h3>
                  <span className="rounded-[6px] bg-primary px-2.5 py-0.5 text-[11px] font-medium text-primary-foreground">
                    Recommended
                  </span>
                </div>
                <p className="mt-4 flex items-baseline gap-1">
                  <span className="font-mono text-4xl font-normal tabular-nums text-foreground">
                    $5
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Unlimited tracking, flexible alert lead times, and multi-currency clarity.
                </p>
                <ul className="mt-6 space-y-3 border-t border-border-soft pt-6 text-sm text-foreground">
                  {proFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <IconCheck size={15} className="mt-0.5 shrink-0 text-foreground" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={isSignedIn ? "/settings" : "/signup"} className="mt-8 block">
                <Button variant="primary" size="lg" className="w-full">
                  Upgrade to Pro
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Bottom CTA banner inside white card overlapping charcoal footer */}
        <section className="relative bg-charcoal">
          <div className="rounded-b-[20px] bg-background pb-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-col items-start justify-between gap-6 rounded-[12px] border border-border bg-surface p-8 sm:flex-row sm:items-center sm:p-12">
                <div className="max-w-xl">
                  <h2 className="text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
                    Take control of your recurring spend in two minutes.
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                    Add your active plans once and let SubTrack watch every renewal date.
                  </p>
                </div>
                <Link href={isSignedIn ? "/dashboard" : "/signup"} className="shrink-0">
                  <Button variant="dark" size="lg">
                    Start tracking free
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Charcoal footer */}
      <footer className="bg-charcoal text-charcoal-foreground">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <IconLogo size={20} tone="on-dark" />
                <span>SubTrack</span>
              </div>
              <p className="mt-3 max-w-xs text-sm text-charcoal-muted">
                Calm, accurate subscription tracking with automated renewal alerts
                and zero hidden fees.
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-xs font-medium uppercase tracking-[0.06em] text-charcoal-foreground">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-charcoal-muted">
                <li>
                  <a href="#features" className="hover:text-charcoal-foreground">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-charcoal-foreground">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-xs font-medium uppercase tracking-[0.06em] text-charcoal-foreground">
                Account
              </h4>
              <ul className="space-y-2 text-sm text-charcoal-muted">
                <li>
                  <Link href="/login" className="hover:text-charcoal-foreground">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-charcoal-foreground">
                    Sign up
                  </Link>
                </li>
                <li>
                  <Link href="/forgot-password" className="hover:text-charcoal-foreground">
                    Reset password
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-white/10 pt-6 text-xs text-charcoal-muted">
            © {new Date().getFullYear()} SubTrack. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
