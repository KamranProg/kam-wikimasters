"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/lib/stores/theme-store";

export function ThemeToggle() {
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  // Icons switch via the `dark` class (set before paint), so there's no hydration mismatch.
  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
      <Sun className="size-5 dark:hidden" />
      <Moon className="hidden size-5 dark:block" />
    </Button>
  );
}
