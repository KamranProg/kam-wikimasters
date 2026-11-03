"use client";

import { NeonAuthUIProvider } from "@neondatabase/auth/react/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ThemeSync } from "@/components/providers/theme-sync";
import { authClient } from "@/lib/auth-client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <NeonAuthUIProvider
      authClient={authClient}
      navigate={(href) => router.push(href)}
      replace={(href) => router.replace(href)}
      // Re-render server components so they pick up the new session cookie.
      onSessionChange={() => router.refresh()}
      Link={Link}
      defaultTheme="light"
    >
      <ThemeSync />
      {children}
    </NeonAuthUIProvider>
  );
}
