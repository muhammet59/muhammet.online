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
  "header nav",
].join(",");

/**
 * Global elastic DOM manipulator active in SQUISHY WORLD.
 * Turns buttons, links, chips, metrics, headings, and cards into visibly soft,
 * draggable, stretchable jelly/silicone cushions sitting atop the squishy backdrop.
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
    let maxDragDist = 0;
    let suppressNextClick = false;
    let lastSoundAt = 0;
    let origTransform = "";
    let origTransition = "";
    let origOrigin = "";

    const findSquishable = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      if (target.tagName === "CANVAS" || target.tagName === "INPUT") return null;
      const el = target.closest(SQUISHABLE_SELECTOR) as HTMLElement | null;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.height > 760 || rect.width > 1300) return null;
      return el;
    };

    const applyDeform = (el: HTMLElement, clientX: number, clientY: number, dx: number, dy: number) => {
      const rect = el.getBoundingClientRect();
      const relX = Math.max(8, Math.min(92, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
      const relY = Math.max(8, Math.min(92, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));

      const mat = MATERIAL_PRESETS[activeMaterialRef.current] ?? MATERIAL_PRESETS.silicone;
      const softness = Math.min(1.8, 1 / Math.max(0.45, mat.physics.naturalFrequency / 9));

      // Noticeable tactile stretch/squish scaled safely by element size
      const isLargeCard = rect.height > 200 || rect.width > 420;
      const moveScale = isLargeCard ? 0.18 : 0.42;
      const maxOffset = isLargeCard ? 12 : 30;

      const clampedDx = Math.max(-maxOffset, Math.min(maxOffset, dx * moveScale * softness));
      const clampedDy = Math.max(-maxOffset, Math.min(maxOffset, dy * moveScale * softness));

      const baseSquash = isLargeCard ? 0.025 : 0.11;
      const stretchX = 1 + Math.min(0.18, baseSquash * softness + Math.abs(clampedDx) * 0.0045);
      const compressY = 1 - Math.min(0.2, baseSquash * 1.15 * softness + Math.abs(clampedDy) * 0.0045);
      const skewX = Math.max(-8, Math.min(8, clampedDx * 0.3));

      el.style.transformOrigin = `${relX}% ${relY}%`;
      el.style.transition = "transform 55ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = `translate3d(${clampedDx}px, ${clampedDy}px, 0) scale(${stretchX.toFixed(3)}, ${compressY.toFixed(3)}) skewX(${skewX.toFixed(2)}deg)`;
    };

    const springBack = (el: HTMLElement, dx: number, dy: number) => {
      const mat = MATERIAL_PRESETS[activeMaterialRef.current] ?? MATERIAL_PRESETS.silicone;
      const isLargeCard = el.getBoundingClientRect().height > 200;
      const baseBounce = isLargeCard ? 0.03 : 0.12;
      const bounce =
        activeMaterialRef.current === "memory-foam"
          ? 0.025
          : Math.min(0.16, baseBounce + (1 - mat.physics.dampingRatio) * 0.06);
      const dur = activeMaterialRef.current === "memory-foam" ? 780 : 620;

      const currentTransform = el.style.transform || "scale(1.08, 0.88)";
      el.style.transform = origTransform;
      el.style.transition = origTransition;
      el.style.transformOrigin = origOrigin;

      if (typeof el.animate === "function") {
        const pullX = Math.max(-14, Math.min(14, -dx * 0.18));
        const pullY = Math.max(-12, Math.min(12, -dy * 0.18));
        el.animate(
          [
            { transform: currentTransform },
            {
              transform: `translate3d(${pullX}px, ${pullY}px, 0) scale(${(1 - bounce).toFixed(3)}, ${(1 + bounce * 1.2).toFixed(3)})`,
            },
            {
              transform: `scale(${(1 + bounce * 0.6).toFixed(3)}, ${(1 - bounce * 0.6).toFixed(3)})`,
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
      maxDragDist = 0;
      origTransform = el.style.transform;
      origTransition = el.style.transition;
      origOrigin = el.style.transformOrigin;

      applyDeform(el, e.clientX, e.clientY, 0, 5);
      void squishyAudio.unlock();
      squishyAudio.triggerUiSquish(activeMaterialRef.current, 0.68);
      lastSoundAt = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeEl) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      maxDragDist = Math.max(maxDragDist, Math.hypot(dx, dy));
      applyDeform(activeEl, e.clientX, e.clientY, dx, dy);

      const now = performance.now();
      if (now - lastSoundAt > 90 && Math.hypot(dx, dy) > 8) {
        lastSoundAt = now;
        squishyAudio.triggerUiSquish(activeMaterialRef.current, 0.42);
      }
    };

    const releaseActive = (e: PointerEvent) => {
      if (!activeEl) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (maxDragDist > 14) {
        suppressNextClick = true;
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 120);
      }
      const releasing = activeEl;
      activeEl = null;
      springBack(releasing, dx, dy);
      squishyAudio.triggerUiSquish(activeMaterialRef.current, 0.55);
    };

    // Allow dragging an anchor pill like a rubber toy without triggering navigation unless tapped cleanly
    const onClickCapture = (e: MouseEvent) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressNextClick = false;
      }
    };

    const onDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", releaseActive, { passive: true });
    window.addEventListener("pointercancel", releaseActive, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    document.addEventListener("dragstart", onDragStart);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", releaseActive);
      window.removeEventListener("pointercancel", releaseActive);
      document.removeEventListener("click", onClickCapture, true);
      document.removeEventListener("dragstart", onDragStart);
    };
  }, [world]);

  return null;
}
