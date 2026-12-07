"use client";

import React, { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";

export type SiteTheme = "clay" | "obsidian";

interface SiteThemeContextValue {
  theme: SiteTheme;
  setTheme: (t: SiteTheme) => void;
  toggleTheme: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const THEME_KEY = "muhammet-site-theme-v1";
const SiteThemeContext = createContext<SiteThemeContextValue | null>(null);
const listeners = new Set<() => void>();

function readStoredTheme(): SiteTheme {
  if (typeof window === "undefined") return "clay";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "clay" || saved === "obsidian") return saved;
  } catch {
    // ignore storage errors
  }
  return "clay";
}

function subscribeTheme(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeStoredTheme(next: SiteTheme) {
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore storage errors
  }
  listeners.forEach((cb) => cb());
}

export function SiteThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<SiteTheme>(
    subscribeTheme,
    readStoredTheme,
    () => "clay"
  );
  const [commandOpen, setCommandOpen] = useState(false);

  const setTheme = useCallback((next: SiteTheme) => {
    writeStoredTheme(next);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === "obsidian") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
      if (e.key === "Escape") {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "clay" ? "obsidian" : "clay");
  }, [setTheme, theme]);

  return (
    <SiteThemeContext.Provider value={{ theme, setTheme, toggleTheme, commandOpen, setCommandOpen }}>
      {children}
    </SiteThemeContext.Provider>
  );
}

export function useSiteTheme() {
  const ctx = useContext(SiteThemeContext);
  if (!ctx) throw new Error("useSiteTheme must be used inside SiteThemeProvider");
  return ctx;
}
