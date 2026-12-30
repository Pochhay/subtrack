"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

async function redirectTo(endpoint: string, setBusy: (b: boolean) => void) {
  setBusy(true);
  try {
    const res = await fetch(endpoint, { method: "POST" });
    const data = await res.json();
    if (!res.ok || !data.url) {
      throw new Error(data.error ?? "Something went wrong");
    }
    window.location.href = data.url;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Something went wrong");
    setBusy(false);
  }
}

export function UpgradeButton() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="primary"
      onClick={() => redirectTo("/api/stripe/checkout", setBusy)}
      disabled={busy}
    >
      {busy ? "Redirecting…" : "Upgrade to Pro"}
    </Button>
  );
}

export function ManageBillingButton() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="dark"
      onClick={() => redirectTo("/api/stripe/portal", setBusy)}
      disabled={busy}
    >
      {busy ? "Redirecting…" : "Manage billing"}
    </Button>
  );
}
