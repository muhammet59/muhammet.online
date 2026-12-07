"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import type {
  MaterialPresetId,
  SquishyAudioSettings,
  SquishyShapeKind,
  SquishyTransitionPhase,
  WorldIdentity,
} from "@/lib/squishy/types";

export type SiteTheme = "clay" | "obsidian";

interface SiteThemeContextValue {
  theme: SiteTheme;
  setTheme: (t: SiteTheme) => void;
  toggleTheme: () => void;
  world: WorldIdentity;
  transitionPhase: SquishyTransitionPhase;
  enterSquishyWorld: () => void;
  exitSquishyWorld: () => void;
  activeMaterial: MaterialPresetId;
  setActiveMaterial: (mat: MaterialPresetId) => void;
  activeShape: SquishyShapeKind;
  setActiveShape: (shape: SquishyShapeKind) => void;
  audioSettings: SquishyAudioSettings;
  updateAudioSettings: (partial: Partial<SquishyAudioSettings>) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const THEME_KEY = "muhammet-site-theme-v1";
const WORLD_KEY = "muhammet-site-world-v1";

const SiteThemeContext = createContext<SiteThemeContextValue | null>(null);
const themeListeners = new Set<() => void>();
const worldListeners = new Set<() => void>();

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

function readStoredWorld(): WorldIdentity {
  if (typeof window === "undefined") return "original";
  try {
    const saved = window.localStorage.getItem(WORLD_KEY);
    if (saved === "original" || saved === "squishy") return saved;
  } catch {
    // ignore storage errors
  }
  return "original";
}

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function subscribeWorld(callback: () => void) {
  worldListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === WORLD_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    worldListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeStoredTheme(next: SiteTheme) {
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore
  }
  themeListeners.forEach((cb) => cb());
}

function writeStoredWorld(next: WorldIdentity) {
  try {
    window.localStorage.setItem(WORLD_KEY, next);
  } catch {
    // ignore
  }
  worldListeners.forEach((cb) => cb());
}

export function SiteThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<SiteTheme>(
    subscribeTheme,
    readStoredTheme,
    () => "clay"
  );
  const world = useSyncExternalStore<WorldIdentity>(
    subscribeWorld,
    readStoredWorld,
    () => "original"
  );

  const [transitionPhase, setTransitionPhase] = useState<SquishyTransitionPhase>("idle");
  const [activeMaterial, setActiveMaterial] = useState<MaterialPresetId>("silicone");
  const [activeShape, setActiveShape] = useState<SquishyShapeKind>("sphere");
  const [audioSettings, setAudioSettings] = useState<SquishyAudioSettings>(() =>
    squishyAudio.getSettings()
  );
  const [commandOpen, setCommandOpen] = useState(false);

  const setTheme = useCallback((next: SiteTheme) => {
    writeStoredTheme(next);
  }, []);

  const updateAudioSettings = useCallback((partial: Partial<SquishyAudioSettings>) => {
    squishyAudio.updateSettings(partial);
    setAudioSettings(squishyAudio.getSettings());
  }, []);

  const enterSquishyWorld = useCallback(() => {
    if (world === "squishy") return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    void squishyAudio.unlock().then((ok) => {
      if (ok) squishyAudio.triggerWorldTransition("enter");
    });

    if (reduced) {
      writeStoredWorld("squishy");
      setTransitionPhase("idle");
      return;
    }

    setTransitionPhase("compressing");
    window.setTimeout(() => {
      setTransitionPhase("morphing");
      writeStoredWorld("squishy");
    }, 220);
    window.setTimeout(() => {
      setTransitionPhase("settling");
    }, 640);
    window.setTimeout(() => {
      setTransitionPhase("idle");
    }, 1050);
  }, [world]);

  const exitSquishyWorld = useCallback(() => {
    if (world === "original") return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    squishyAudio.triggerWorldTransition("exit");

    if (reduced) {
      writeStoredWorld("original");
      setTransitionPhase("idle");
      return;
    }

    setTransitionPhase("exiting");
    window.setTimeout(() => {
      writeStoredWorld("original");
    }, 220);
    window.setTimeout(() => {
      setTransitionPhase("idle");
    }, 620);
  }, [world]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.world = world;
    if (world === "squishy") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else if (theme === "obsidian") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }, [theme, world]);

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
    <SiteThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        world,
        transitionPhase,
        enterSquishyWorld,
        exitSquishyWorld,
        activeMaterial,
        setActiveMaterial,
        activeShape,
        setActiveShape,
        audioSettings,
        updateAudioSettings,
        commandOpen,
        setCommandOpen,
      }}
    >
      {children}
    </SiteThemeContext.Provider>
  );
}

export function useSiteTheme() {
  const ctx = useContext(SiteThemeContext);
  if (!ctx) throw new Error("useSiteTheme must be used inside SiteThemeProvider");
  return ctx;
}
