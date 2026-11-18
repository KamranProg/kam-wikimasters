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
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { signInSchema, type SignInValues } from "@/lib/schemas/auth";

const defaultValues: SignInValues = { email: "", password: "", rememberMe: true };

export function SignInForm({ notice }: { notice?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues,
    validators: { onChange: signInSchema },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);
      try {
        const { error } = await authClient.signIn.email({
          email: value.email.trim(),
          password: value.password,
          rememberMe: value.rememberMe,
        });
        if (error) {
          setServerError(getAuthErrorMessage(error));
          formApi.resetField("password");
          return;
        }
        // Best-effort: never blocks sign-in (the article actions create it lazily too).
        await ensureProfile().catch(() => undefined);
        router.replace("/");
        router.refresh();
      } catch (e) {
        setServerError(getAuthErrorMessage(e as Error));
        formApi.resetField("password");
      }
    },
  });

  return (
    <AuthShell
      title="Sign In"
      description="Enter your email below to sign in to your account"
      footer={
        <span>
          Don&apos;t have an account?{" "}
          <Link href="/auth/sign-up" className="text-foreground underline underline-offset-4">
            Sign Up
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
        {notice && <FormAlert kind="success">{notice}</FormAlert>}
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
              <form.Field name="password">
                {(field) => (
                  <FormField
                    field={field}
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Your password"
                    submissionAttempts={attempts}
                    disabled={isSubmitting}
                    onValueChange={() => setServerError(null)}
                    hint={
                      <Link
                        href="/auth/forgot-password"
                        className="justify-self-end text-sm hover:underline"
                      >
                        Forgot your password?
                      </Link>
                    }
                  />
                )}
              </form.Field>
              <form.Field name="rememberMe">
                {(field) => (
                  <div className="flex items-center gap-2">
                    <input
                      id="remember-me"
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={field.state.value}
                      disabled={isSubmitting}
                      onChange={(e) => field.handleChange(e.target.checked)}
                    />
                    <Label htmlFor="remember-me">Remember me</Label>
                  </div>
                )}
              </form.Field>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Sign In"}
              </Button>
            </>
          )}
        </form.Subscribe>
      </form>
    </AuthShell>
  );
}
