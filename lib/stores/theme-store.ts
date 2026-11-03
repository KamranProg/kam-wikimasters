"use client";

import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";

export type Theme = "light" | "dark";

type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

// next-themes (used inside NeonAuthUIProvider) reads the raw string in localStorage["theme"]
// from a blocking script before first paint. Persisting the store to that same key, in that
// same raw format, keeps both in agreement and avoids a flash of the wrong theme.
const THEME_KEY = "theme";

const rawThemeStorage: PersistStorage<Pick<ThemeState, "theme">> = {
  getItem: (name) => {
    try {
      const value = localStorage.getItem(name);
      return value === "light" || value === "dark" ? { state: { theme: value } } : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value.state.theme);
    } catch {
      // Storage unavailable (private mode, blocked site data) - theme just won't persist.
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {}
  },
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === "dark" ? "light" : "dark" }),
    }),
    {
      name: THEME_KEY,
      storage: rawThemeStorage,
      partialize: ({ theme }) => ({ theme }),
      // Rehydrated on mount by <ThemeSync>, so server and first client render agree.
      skipHydration: true,
    },
  ),
);
