"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";

import { AuthShell, FormAlert } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/schemas/auth";

const defaultValues: ResetPasswordValues = { password: "", confirmPassword: "" };

export function ResetPasswordForm({ token }: { token?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues,
    validators: { onChange: resetPasswordSchema },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);
      try {
        const { error } = await authClient.resetPassword({
          newPassword: value.password,
          token: token!,
        });
        if (error) {
          setServerError(getAuthErrorMessage(error));
          formApi.reset();
          return;
        }
        router.replace("/auth/sign-in?reset=success");
      } catch (e) {
        setServerError(getAuthErrorMessage(e as Error));
      }
    },
  });

  if (!token) {
    return (
      <AuthShell
        title="Reset Password"
        footer={
          <Link
            href="/auth/forgot-password"
            className="text-foreground underline underline-offset-4"
          >
            Request a new link
          </Link>
        }
      >
        <FormAlert kind="error">This reset link is invalid or has expired.</FormAlert>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Reset Password" description="Choose a new password for your account">
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
      >
        {serverError && (
          <FormAlert kind="error">
            {serverError}{" "}
            <Link href="/auth/forgot-password" className="underline underline-offset-4">
              Request a new link
            </Link>
          </FormAlert>
        )}
        <form.Subscribe selector={(s) => [s.isSubmitting, s.submissionAttempts] as const}>
          {([isSubmitting, attempts]) => (
            <>
              <form.Field name="password">
                {(field) => (
                  <FormField
                    field={field}
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    submissionAttempts={attempts}
                    disabled={isSubmitting}
                  />
                )}
              </form.Field>
              <form.Field name="confirmPassword">
                {(field) => (
                  <FormField
                    field={field}
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    submissionAttempts={attempts}
                    disabled={isSubmitting}
                  />
                )}
              </form.Field>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Reset Password"}
              </Button>
            </>
          )}
        </form.Subscribe>
      </form>
    </AuthShell>
  );
}
