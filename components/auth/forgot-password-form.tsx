"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";

import { AuthShell, FormAlert } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/schemas/auth";

const defaultValues: ForgotPasswordValues = { email: "" };

export function ForgotPasswordForm({ error: initialError }: { error?: string }) {
  const [serverError, setServerError] = useState<string | null>(initialError ?? null);
  const [sent, setSent] = useState(false);

  const form = useForm({
    defaultValues,
    validators: { onChange: forgotPasswordSchema },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const { error } = await authClient.requestPasswordReset({
          email: value.email.trim(),
          redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        if (error) {
          setServerError(getAuthErrorMessage(error));
          return;
        }
        setSent(true);
      } catch (e) {
        setServerError(getAuthErrorMessage(e as Error));
      }
    },
  });

  const backLink = (
    <Link href="/auth/sign-in" className="text-foreground underline underline-offset-4">
      Back to Sign In
    </Link>
  );

  if (sent) {
    return (
      <AuthShell title="Check your email" footer={backLink}>
        <FormAlert kind="success">
          If an account exists for {form.state.values.email.trim()}, we sent a link to reset your
          password.
        </FormAlert>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot Password"
      description="Enter your email and we'll send you a link to reset your password"
      footer={backLink}
    >
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
      >
        {serverError && <FormAlert kind="error">{serverError}</FormAlert>}
        <form.Subscribe selector={(s) => [s.isSubmitting, s.submissionAttempts] as const}>
          {([isSubmitting, attempts]) => (
            <>
              <form.Field name="email">
                {(field) => (
                  <FormField
                    field={field}
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="m@example.com"
                    submissionAttempts={attempts}
                    disabled={isSubmitting}
                    onValueChange={() => setServerError(null)}
                  />
                )}
              </form.Field>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Send Reset Link"}
              </Button>
            </>
          )}
        </form.Subscribe>
      </form>
    </AuthShell>
  );
}
