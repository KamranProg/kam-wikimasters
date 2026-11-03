"use client";

import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@neondatabase/auth/react/ui";

import { NavigationMenuItem } from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";

export function NavAuth() {
  return (
    <>
      <SignedOut>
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
      </SignedOut>
      <SignedIn>
        <NavigationMenuItem>
          <UserButton size="icon" />
        </NavigationMenuItem>
      </SignedIn>
    </>
  );
}
