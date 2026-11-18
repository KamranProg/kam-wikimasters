"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";

import { ensureProfile } from "@/app/actions/profile";
import { AuthShell, FormAlert } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { signUpSchema, type SignUpValues } from "@/lib/schemas/auth";

const defaultValues: SignUpValues = { name: "", email: "", password: "", confirmPassword: "" };

export function SignUpForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);

  const form = useForm({
    defaultValues,
    validators: { onChange: signUpSchema },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);
      try {
        const { data, error } = await authClient.signUp.email({
          name: value.name.trim(),
          email: value.email.trim(),
          password: value.password,
        });
        if (error) {
          setServerError(getAuthErrorMessage(error));
          formApi.resetField("password");
          formApi.resetField("confirmPassword");
          return;
        }
        // A token means a session was created; otherwise the email must be verified first.
        if (data && "token" in data && data.token) {
          // Best-effort: never blocks sign-up (the article actions create it lazily too).
          await ensureProfile().catch(() => undefined);
          router.replace("/");
          router.refresh();
        } else {
          setVerifyEmail(value.email.trim());
        }
      } catch (e) {
        setServerError(getAuthErrorMessage(e as Error));
      }
    },
  });

  if (verifyEmail) {
    return (
      <AuthShell
        title="Check your email"
        description={`We sent a verification link to ${verifyEmail}.`}
        footer={
          <Link href="/auth/sign-in" className="text-foreground underline underline-offset-4">
            Back to Sign In
          </Link>
        }
      >
        <FormAlert kind="success">
          Click the link in the email to activate your account, then sign in.
        </FormAlert>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Sign Up"
      description="Enter your information to create an account"
      footer={
        <span>
          Already have an account?{" "}
          <Link href="/auth/sign-in" className="text-foreground underline underline-offset-4">
            Sign In
          </Link>
        </span>
      }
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
              <form.Field name="name">
                {(field) => (
                  <FormField
                    field={field}
                    label="Name"
                    autoComplete="name"
                    placeholder="Your name"
                    submissionAttempts={attempts}
                    disabled={isSubmitting}
                    onValueChange={() => setServerError(null)}
                  />
                )}
              </form.Field>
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
              <form.Field name="password">
                {(field) => (
                  <FormField
                    field={field}
                    label="Password"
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
                    label="Confirm password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    submissionAttempts={attempts}
                    disabled={isSubmitting}
                  />
                )}
              </form.Field>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Create Account"}
              </Button>
            </>
          )}
        </form.Subscribe>
      </form>
    </AuthShell>
  );
}
