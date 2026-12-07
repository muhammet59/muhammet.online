"use client";

import { useEffect, useRef } from "react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import { MATERIAL_PRESETS } from "@/lib/squishy/materials";
import { useSiteTheme } from "../SiteThemeProvider";

const SQUISHABLE_SELECTOR = [
  "button",
  "a",
  ".neu-card",
  ".neu-pill",
  ".neu-chip",
  ".neu-pressable",
  ".sq-pressable",
  ".sq-chip",
  "h1",
  "h2",
  "h3",
  "blockquote",
  "dl > div",
  "input",
  "header nav",
].join(",");

/**
 * Global elastic DOM manipulator active only in SQUISHY WORLD.
 * Makes practically every element on the website physically deformable:
 * pressing indents/squashes toward the contact point, dragging stretches it like
 * elastic jelly/silicone, and releasing plays an oscillatory jiggle + organic wet sound.
 */
export function SquishyDomPhysics() {
  const { world, activeMaterial } = useSiteTheme();
  const activeMaterialRef = useRef(activeMaterial);

  useEffect(() => {
    activeMaterialRef.current = activeMaterial;
  }, [activeMaterial]);

  useEffect(() => {
    if (world !== "squishy") return;
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let activeEl: HTMLElement | null = null;
    let startX = 0;
    let startY = 0;
    let lastSoundAt = 0;
    let origTransform = "";
    let origTransition = "";
    let origOrigin = "";

    const findSquishable = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      // Do not hijack 3D WebGL canvas or range slider dragging natively
      if (target.tagName === "CANVAS" || target.tagName === "INPUT") return null;
      const el = target.closest(SQUISHABLE_SELECTOR) as HTMLElement | null;
      if (!el) return null;
      // Avoid squishing giant section/page wrappers > 680px tall cleanly except targeted inner elements
      const rect = el.getBoundingClientRect();
      if (rect.height > 760 || rect.width > 1300) return null;
      return el;
    };

    const applyDeform = (el: HTMLElement, clientX: number, clientY: number, dx: number, dy: number) => {
      const rect = el.getBoundingClientRect();
      const relX = Math.max(10, Math.min(90, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
      const relY = Math.max(10, Math.min(90, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));

      const mat = MATERIAL_PRESETS[activeMaterialRef.current] ?? MATERIAL_PRESETS.silicone;
      const softness = 1 / Math.max(0.4, mat.physics.naturalFrequency / 8);

      const clampedDx = Math.max(-22, Math.min(22, dx * 0.28 * softness));
      const clampedDy = Math.max(-18, Math.min(18, dy * 0.28 * softness));
      const stretchX = 1 + Math.min(0.12, 0.045 * softness + Math.abs(clampedDx) * 0.004);
      const compressY = 1 - Math.min(0.14, 0.055 * softness + Math.abs(clampedDy) * 0.004);
      const skewX = Math.max(-6, Math.min(6, clampedDx * 0.24));

      el.style.transformOrigin = `${relX}% ${relY}%`;
      el.style.transition = "transform 70ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = `translate3d(${clampedDx}px, ${clampedDy}px, 0) scale(${stretchX.toFixed(3)}, ${compressY.toFixed(3)}) skewX(${skewX.toFixed(2)}deg)`;
    };

    const springBack = (el: HTMLElement, dx: number, dy: number) => {
      const mat = MATERIAL_PRESETS[activeMaterialRef.current] ?? MATERIAL_PRESETS.silicone;
      const bounce =
        activeMaterialRef.current === "memory-foam"
          ? 0.02
          : Math.min(0.11, 0.04 + (1 - mat.physics.dampingRatio) * 0.08);
      const dur = activeMaterialRef.current === "memory-foam" ? 760 : 580;

      const currentTransform = el.style.transform || "scale(1.04, 0.94)";
      el.style.transform = origTransform;
      el.style.transition = origTransition;
      el.style.transformOrigin = origOrigin;

      if (typeof el.animate === "function") {
        const pullX = Math.max(-12, Math.min(12, -dx * 0.14));
        const pullY = Math.max(-10, Math.min(10, -dy * 0.14));
        el.animate(
          [
            { transform: currentTransform },
            {
              transform: `translate3d(${pullX}px, ${pullY}px, 0) scale(${(1 - bounce).toFixed(3)}, ${(1 + bounce * 1.15).toFixed(3)})`,
            },
            {
              transform: `scale(${(1 + bounce * 0.55).toFixed(3)}, ${(1 - bounce * 0.55).toFixed(3)})`,
            },
            {
              transform: `scale(${(1 - bounce * 0.25).toFixed(3)}, ${(1 + bounce * 0.25).toFixed(3)})`,
            },
            { transform: "translate3d(0, 0, 0) scale(1, 1)" },
          ],
          { duration: dur, easing: "ease-out" }
        );
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const el = findSquishable(e.target);
      if (!el) return;

      activeEl = el;
      startX = e.clientX;
      startY = e.clientY;
      origTransform = el.style.transform;
      origTransition = el.style.transition;
      origOrigin = el.style.transformOrigin;

      applyDeform(el, e.clientX, e.clientY, 0, 4);
      void squishyAudio.unlock();
      squishyAudio.triggerUiSquish(activeMaterialRef.current, 0.65);
      lastSoundAt = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeEl) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      applyDeform(activeEl, e.clientX, e.clientY, dx, dy);

      const now = performance.now();
      if (now - lastSoundAt > 95 && Math.hypot(dx, dy) > 8) {
        lastSoundAt = now;
        squishyAudio.triggerUiSquish(activeMaterialRef.current, 0.35);
      }
    };

    const releaseActive = (e: PointerEvent) => {
      if (!activeEl) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const releasing = activeEl;
      activeEl = null;
      springBack(releasing, dx, dy);
      squishyAudio.triggerUiSquish(activeMaterialRef.current, 0.48);
    };

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", releaseActive, { passive: true });
    window.addEventListener("pointercancel", releaseActive, { passive: true });

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", releaseActive);
      window.removeEventListener("pointercancel", releaseActive);
    };
  }, [world]);

  return null;
}
