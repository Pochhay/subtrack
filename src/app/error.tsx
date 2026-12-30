"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 bg-surface px-4 py-24 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
        Error
      </p>
      <h1 className="text-2xl font-normal tracking-tight text-foreground">
        Something went wrong
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {error.digest
          ? `Reference ID: ${error.digest}`
          : "An unexpected error occurred. Please try again."}
      </p>
      <Button variant="dark" onClick={reset} className="mt-2">
        Try again
      </Button>
    </main>
  );
}
