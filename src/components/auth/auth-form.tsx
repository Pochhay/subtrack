"use client";

import { useActionState } from "react";
import type { AuthState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

interface AuthFormProps {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  submitLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  passwordHint?: string;
  next?: string;
}

export function AuthForm({
  action,
  submitLabel,
  passwordAutoComplete,
  passwordHint,
  next,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={passwordAutoComplete === "new-password" ? 8 : undefined}
          autoComplete={passwordAutoComplete}
          placeholder="••••••••"
        />
        {passwordHint && (
          <p className="mt-1.5 text-xs text-muted-foreground">{passwordHint}</p>
        )}
      </div>
      {state.error && (
        <p role="alert" className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-[6px] border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
          {state.message}
        </p>
      )}
      <Button type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "Please wait…" : submitLabel}
      </Button>
    </form>
  );
}
