"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

import { useThemeStore } from "@/lib/stores/theme-store";

/**
 * The zustand store is the source of truth for the theme; this pushes it into the
 * next-themes provider (inside NeonAuthUIProvider), which applies the `dark` class on <html>.
 */
export function ThemeSync() {
  const { setTheme } = useTheme();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    void Promise.resolve(useThemeStore.persist.rehydrate()).then(() => {
      if (cancelled) return;
      // Apply once after loading the saved value - this also replaces a stale "system" value.
      setTheme(useThemeStore.getState().theme);
      unsubscribe = useThemeStore.subscribe((state, prev) => {
        if (state.theme !== prev.theme) setTheme(state.theme);
      });
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [setTheme]);

  return null;
}
