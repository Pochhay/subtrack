"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updatePreferences } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { FieldError, Label, Select } from "@/components/ui/input";
import { normalizeCurrencyCode, SUPPORTED_CURRENCIES } from "@/lib/money";

interface PreferencesFormProps {
  defaultCurrency: string;
  remindersEnabled: boolean;
  reminderDays: number;
}

const LEAD_TIME_OPTIONS = [1, 3, 5, 7, 14] as const;

export function PreferencesForm({
  defaultCurrency,
  remindersEnabled: initialEnabled,
  reminderDays: initialDays,
}: PreferencesFormProps) {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [currency, setCurrency] = useState(normalizeCurrencyCode(defaultCurrency));
  const [enabled, setEnabled] = useState(initialEnabled);
  const [days, setDays] = useState(String(initialDays));

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await updatePreferences(formData);
      if (res.ok) {
        setErrors({});
        toast.success("Preferences saved");
      } else {
        setErrors(res.fieldErrors ?? {});
        if (res.error) toast.error(res.error);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="defaultCurrency">Default currency</Label>
          <Select
            id="defaultCurrency"
            name="defaultCurrency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </Select>
          <FieldError message={errors.defaultCurrency} />
        </div>

        <div>
          <Label htmlFor="reminderDays">Alert lead time</Label>
          <Select
            id="reminderDays"
            name="reminderDays"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          >
            {LEAD_TIME_OPTIONS.map((d) => (
              <option key={d} value={String(d)}>
                {d === 1 ? "1 day before renewal" : `${d} days before renewal`}
              </option>
            ))}
          </Select>
          <FieldError message={errors.reminderDays} />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-[8px] border border-border bg-surface p-3.5">
        <input type="hidden" name="remindersEnabled" value="false" />
        <input
          type="checkbox"
          name="remindersEnabled"
          value="true"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="mt-0.5 size-4 accent-charcoal dark:accent-primary"
        />
        <span className="text-sm">
          <span className="block font-medium text-foreground">
            Email renewal reminders
          </span>
          <span className="block text-xs text-muted-foreground">
            Receive one email per renewal cycle before a charge occurs.
          </span>
        </span>
      </label>

      <div className="flex justify-end">
        <Button type="submit" variant="dark" disabled={pending}>
          {pending ? "Saving…" : "Save preferences"}
        </Button>
      </div>
    </form>
  );
}
