import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AuthView } from "@neondatabase/auth/react/ui";
import { authViewPaths } from "@neondatabase/auth/react/ui/server";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { SignInForm } from "@/components/auth/sign-in-form";
import { SignUpForm } from "@/components/auth/sign-up-form";

const paths: string[] = Object.values(authViewPaths);

export function generateStaticParams() {
  return paths.map((path) => ({ path }));
}

const titles: Record<string, string> = {
  [authViewPaths.SIGN_IN]: "Sign In",
  [authViewPaths.SIGN_UP]: "Sign Up",
  [authViewPaths.FORGOT_PASSWORD]: "Forgot password",
  [authViewPaths.RESET_PASSWORD]: "Reset password",
};

type Params = Promise<{ path: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { path } = await params;
  return { title: titles[path] ?? "Account access" };
}
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// The page shell renders instantly; only the part that reads URL params streams in.
export default function AuthPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
      <Suspense>
        <AuthViewForPath params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function AuthViewForPath({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ path }, query] = await Promise.all([params, searchParams]);

  // Only the views AuthView knows about (sign-in, sign-up, forgot-password, ...) are valid.
  if (!paths.includes(path)) {
    notFound();
  }

  switch (path) {
    case authViewPaths.SIGN_IN:
      return (
        <SignInForm
          notice={
            first(query.reset) === "success"
              ? "Your password was reset. Sign in with your new password."
              : undefined
          }
        />
      );
    case authViewPaths.SIGN_UP:
      return <SignUpForm />;
    case authViewPaths.FORGOT_PASSWORD:
      return <ForgotPasswordForm />;
    case authViewPaths.RESET_PASSWORD: {
      // Neon Auth redirects here with ?token=... (or ?error=INVALID_TOKEN for a bad/expired link).
      const token = first(query.token);
      return <ResetPasswordForm token={token && token !== "INVALID_TOKEN" ? token : undefined} />;
    }
    default:
      return <AuthView path={path} />;
  }
}
