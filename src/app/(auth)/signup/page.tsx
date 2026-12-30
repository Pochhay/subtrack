import type { Metadata } from "next";
import Link from "next/link";
import { signup } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { GoogleButton } from "@/components/auth/google-button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <Card className="w-full max-w-sm p-6">
      <h1 className="text-xl font-normal tracking-tight text-foreground">
        Create your account
      </h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">
        Free for up to 5 subscriptions. No credit card required.
      </p>
      <GoogleButton />
      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border-soft" />
        or
        <div className="h-px flex-1 bg-border-soft" />
      </div>
      <AuthForm
        action={signup}
        submitLabel="Create account"
        passwordAutoComplete="new-password"
        passwordHint="Minimum 8 characters."
      />
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Log in
        </Link>
      </p>
    </Card>
  );
}
