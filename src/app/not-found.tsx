import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 bg-surface px-4 py-24 text-center">
      <p className="font-mono text-5xl font-normal text-foreground">404</p>
      <h1 className="text-xl font-normal tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href="/" className="mt-2">
        <Button variant="dark">Back home</Button>
      </Link>
    </main>
  );
}
