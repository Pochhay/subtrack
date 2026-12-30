"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export function UpgradedToast({ isPro }: { isPro: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (isPro) {
      toast.success("Welcome to Pro! Unlimited subscriptions unlocked.");
      return;
    }

    toast.message("Checkout complete — syncing your Pro status…");
    const timer = window.setTimeout(() => {
      router.refresh();
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [isPro, router]);

  return null;
}
