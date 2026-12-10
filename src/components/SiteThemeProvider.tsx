"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type SiteTheme = "light" | "dark";

interface SiteThemeContextValue {
  theme: SiteTheme;
  setTheme: (theme: SiteTheme) => void;
  toggleTheme: (control?: Element | null) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const STORAGE_KEY = "muhammet-theme";

const SiteThemeContext = createContext<SiteThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
  commandOpen: false,
  setCommandOpen: () => {},
});

const listeners = new Set<() => void>();

function readStoredTheme(): SiteTheme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage access errors
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function writeStoredTheme(next: SiteTheme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage access errors
  }
}

function subscribeTheme(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function applyThemeToDom(theme: SiteTheme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

const SWEEP_PALETTES: Record<SiteTheme, readonly string[]> = {
  light: ["#1d4ed8", "#38bdf8", "#a5f3fc", "#f8fafc"],
  dark: ["#0f172a", "#1e3a8a", "#0284c7", "#7dd3fc"],
};

export function SiteThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<SiteTheme>(
    subscribeTheme,
    readStoredTheme,
    () => "light"
  );
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const commitTheme = useCallback((next: SiteTheme) => {
    writeStoredTheme(next);
    applyThemeToDom(next);
    listeners.forEach((cb) => cb());
    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
  }, []);

  const setTheme = useCallback(
    (next: SiteTheme) => {
      commitTheme(next);
    },
    [commitTheme]
  );

  const toggleTheme = useCallback(
    (control?: Element | null) => {
      const next: SiteTheme = theme === "light" ? "dark" : "light";
      if (!control || typeof window === "undefined") {
        commitTheme(next);
        return;
      }

      void import("@/components/liquid-glass/glass-sweep")
        .then(({ sweepFrom, sweepPage }) => {
          const swept = sweepPage({
            ...sweepFrom(control, "top"),
            colors: SWEEP_PALETTES[next],
            tune: { gather: 260, edge: 80, wake: 420 },
            work: Promise.resolve(),
            change: () => {
              flushSync(() => {
                commitTheme(next);
              });
            },
          });
          if (!swept) {
            commitTheme(next);
          }
        })
        .catch(() => {
          commitTheme(next);
        });
    },
    [theme, commitTheme]
  );

  return (
    <SiteThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        commandOpen,
        setCommandOpen,
      }}
    >
      {children}
    </SiteThemeContext.Provider>
  );
}

export function useSiteTheme() {
  return useContext(SiteThemeContext);
}
