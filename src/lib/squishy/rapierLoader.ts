"use client";

import type RapierNamespace from "@dimforge/rapier3d-compat";

let rapierModulePromise: Promise<typeof RapierNamespace> | null = null;

/**
 * Lazily loads and initializes the @dimforge/rapier3d-compat WASM physics engine once.
 */
export async function loadRapier(): Promise<typeof RapierNamespace> {
  if (!rapierModulePromise) {
    rapierModulePromise = import("@dimforge/rapier3d-compat").then(async (mod) => {
      const candidate = mod as unknown as {
        default?: typeof RapierNamespace & { init?: () => Promise<void> };
        init?: () => Promise<void>;
      };
      const rapier = (
        candidate.default && typeof candidate.default.init === "function"
          ? candidate.default
          : candidate
      ) as typeof RapierNamespace;
      await rapier.init();
      return rapier;
    });
  }
  return rapierModulePromise;
}
