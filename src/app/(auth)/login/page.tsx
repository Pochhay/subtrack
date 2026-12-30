import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { GoogleButton } from "@/components/auth/google-button";
import { IconAlertCircle } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { getSafeRedirectPath } from "@/lib/url";

export const metadata: Metadata = { title: "Log in" };

const ERROR_MESSAGES: Record<string, string> = {
  auth: "We could not complete sign-in. Please try again.",
  oauth: "Google sign-in failed. Please try again or use email.",
};

export default async function LoginPage(props: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await props.searchParams;
  const safeNext = next ? getSafeRedirectPath(next) : undefined;
  const errorMessage = error ? (ERROR_MESSAGES[error] ?? "Sign-in failed. Please try again.") : null;

  return (
    <Card className="w-full max-w-sm p-6">
      <h1 className="text-xl font-normal tracking-tight text-foreground">
        Welcome back
      </h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">
        Log in to your SubTrack account.
      </p>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
        >
          <IconAlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <GoogleButton next={safeNext} />
      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border-soft" />
        or
        <div className="h-px flex-1 bg-border-soft" />
      </div>
      <AuthForm
        action={login}
        submitLabel="Log in"
        passwordAutoComplete="current-password"
        next={safeNext}
      />
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <Link href="/forgot-password" className="hover:text-foreground hover:underline">
          Forgot password?
        </Link>
        <span>
          No account?{" "}
          <Link href="/signup" className="font-medium text-foreground hover:underline">
            Sign up
          </Link>
        </span>
      </div>
    </Card>
  );
}
