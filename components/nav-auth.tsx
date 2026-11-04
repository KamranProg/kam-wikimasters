import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { UserButton } from "@neondatabase/auth/react/ui";

import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { NavigationMenuItem } from "@/components/ui/navigation-menu";

/**
 * Resolve the session on the server (it reads the session cookie, so it must
 * stream behind <Suspense> with Cache Components) and render the correct
 * buttons in the HTML itself - no client-side session fetch, no pop-in.
 */
async function NavAuthContent() {
  // Opt into request-time rendering so the prerender skips this (no cookie access at build).
  await connection();
  const { data: session } = await auth.getSession();

  if (session?.user) {
    return (
      <NavigationMenuItem>
        <UserButton size="icon" />
      </NavigationMenuItem>
    );
  }

  return (
    <>
      <NavigationMenuItem>
        <Button asChild variant="outline">
          <Link href="/auth/sign-in">Sign In</Link>
        </Button>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <Button asChild>
          <Link href="/auth/sign-up">Sign Up</Link>
        </Button>
      </NavigationMenuItem>
    </>
  );
}

/** Reserves the exact space of the buttons so nothing shifts when they stream in. */
function NavAuthSkeleton() {
  return (
    <>
      <div className="h-9 w-[78px] animate-pulse rounded-md bg-muted" aria-hidden />
      <div className="h-9 w-[78px] animate-pulse rounded-md bg-muted" aria-hidden />
    </>
  );
}

export function NavAuth() {
  return (
    <Suspense fallback={<NavAuthSkeleton />}>
      <NavAuthContent />
    </Suspense>
  );
}
