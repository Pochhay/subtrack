"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  createSubscription,
  updateSubscription,
  type ActionResult,
} from "@/actions/subscriptions";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/input";
import type { Category, Subscription } from "@/db/schema";
import { defaultNextRenewalDate } from "@/lib/dates";
import { normalizeCurrencyCode, SUPPORTED_CURRENCIES } from "@/lib/money";
import { SUBSCRIPTION_PRESETS, type SubscriptionPreset } from "@/lib/presets";

interface SubscriptionFormProps {
  categories: Category[];
  defaultCurrency?: string;
  subscription?: Subscription;
  onDone: () => void;
}

export function SubscriptionForm({
  categories,
  defaultCurrency = "USD",
  subscription,
  onDone,
}: SubscriptionFormProps) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const [name, setName] = useState(subscription?.name ?? "");
  const [cost, setCost] = useState(
    subscription ? String(Number(subscription.cost)) : "",
  );
  const [currency, setCurrency] = useState(
    normalizeCurrencyCode(subscription?.currency ?? defaultCurrency),
  );
  const [billingCycle, setBillingCycle] = useState<string>(
    subscription?.billingCycle ?? "monthly",
  );
  const [nextRenewal, setNextRenewal] = useState(
    subscription?.nextRenewal ?? defaultNextRenewalDate(),
  );
  const [categoryId, setCategoryId] = useState(
    subscription?.categoryId ? String(subscription.categoryId) : "",
  );
  const [notes, setNotes] = useState(subscription?.notes ?? "");
  const [isActive, setIsActive] = useState(subscription?.isActive ?? true);

  function applyPreset(preset: SubscriptionPreset) {
    setName(preset.name);
    setCost(String(preset.cost));
    setCurrency(preset.currency);
    setBillingCycle(preset.billingCycle);
    const matchedCat = categories.find(
      (c) => c.name.toLowerCase() === preset.categoryName.toLowerCase(),
    );
    if (matchedCat) {
      setCategoryId(String(matchedCat.id));
    }
    setResult(null);
  }

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const res = subscription
        ? await updateSubscription(subscription.id, formData)
        : await createSubscription(formData);
      setResult(res);
      if (res.ok) {
        toast.success(
          subscription ? "Subscription updated" : "Subscription added",
        );
        onDone();
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {!subscription && (
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            Quick presets
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUBSCRIPTION_PRESETS.slice(0, 8).map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset)}
                className="cursor-pointer rounded-[6px] border border-border bg-surface px-2.5 py-1 text-xs text-foreground transition-colors hover:border-border-strong hover:bg-surface-hover"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          required
          placeholder="Netflix"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <FieldError message={result?.fieldErrors?.name} />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor="cost">Cost</Label>
          <Input
            id="cost"
            name="cost"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="15.99"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
          <FieldError message={result?.fieldErrors?.cost} />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Select
            id="currency"
            name="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </Select>
          <FieldError message={result?.fieldErrors?.currency} />
        </div>
        <div>
          <Label htmlFor="billingCycle">Cycle</Label>
          <Select
            id="billingCycle"
            name="billingCycle"
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value)}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="nextRenewal">Next renewal</Label>
          <Input
            id="nextRenewal"
            name="nextRenewal"
            type="date"
            required
            value={nextRenewal}
            onChange={(e) => setNextRenewal(e.target.value)}
          />
          <FieldError message={result?.fieldErrors?.nextRenewal} />
        </div>
        <div>
          <Label htmlFor="categoryId">Category</Label>
          <Select
            id="categoryId"
            name="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Shared plan, renewal card, cancel reminder…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <FieldError message={result?.fieldErrors?.notes} />
      </div>

      {subscription && (
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="hidden" name="isActive" value="false" />
          <input
            type="checkbox"
            name="isActive"
            value="true"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-4 accent-charcoal dark:accent-primary"
          />
          Active subscription
        </label>
      )}

      {result?.error && !result.limitReached && (
        <p role="alert" className="text-sm text-destructive">
          {result.error}
        </p>
      )}
      {result?.limitReached && (
        <div className="rounded-[8px] border border-primary bg-surface p-3 text-sm text-foreground">
          {result.error}{" "}
          <Link
            href="/settings"
            className="font-medium underline underline-offset-4 hover:text-muted-foreground"
          >
            Upgrade to Pro →
          </Link>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving…" : subscription ? "Save changes" : "Add subscription"}
        </Button>
      </div>
    </form>
  );
}
