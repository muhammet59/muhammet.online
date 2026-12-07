"use client";

import { useEffect, useRef } from "react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import { MATERIAL_PRESETS } from "@/lib/squishy/materials";
import { useSiteTheme } from "../SiteThemeProvider";

interface WaveNode {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  phase: number;
  vx: number;
  vy: number;
  active: boolean;
}

/**
 * Interactive Full-Screen Deformable Silicone/Gel Substrate rendered behind the entire site
 * in SQUISHY WORLD. Clicking, pressing, or dragging ANYWHERE (on buttons, cards, text, or empty space)
 * creates physical compression craters, lateral gel ripples, and wet specular light refraction
 * so every element visibly rests ON TOP OF a continuous soft body.
 */
export function SquishyBackdropSurface() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { world, activeMaterial } = useSiteTheme();
  const matRef = useRef(activeMaterial);

  useEffect(() => {
    matRef.current = activeMaterial;
  }, [activeMaterial]);

  useEffect(() => {
    if (world !== "squishy") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ripples: WaveNode[] = [];
    let heldPoint: { x: number; y: number; pressure: number; lastSound: number } | null = null;
    let rafId = 0;

    // Gentle deformable surface grid points for tactile depth cue
    const cols = width < 768 ? 10 : 16;
    const rows = width < 768 ? 14 : 11;

    const spawnRipple = (x: number, y: number, strength: number, vx = 0, vy = 0) => {
      if (ripples.length > 14) ripples.shift();
      ripples.push({
        x,
        y,
        radius: 14,
        maxRadius: Math.min(width, height) * (0.45 + strength * 0.35),
        strength,
        phase: 0,
        vx,
        vy,
        active: true,
      });
    };

    const onDown = (e: PointerEvent) => {
      if (e.target instanceof HTMLCanvasElement && e.target !== canvas) return;
      heldPoint = { x: e.clientX, y: e.clientY, pressure: 0.4, lastSound: performance.now() };
      spawnRipple(e.clientX, e.clientY, 0.85);
      // Also trigger wet squish if pressing bare background outside DOM controls
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("button,a,.neu-card,.neu-chip,dl>div,input")) {
        void squishyAudio.unlock();
        squishyAudio.triggerUiSquish(matRef.current, 0.55);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!heldPoint) return;
      const dx = e.clientX - heldPoint.x;
      const dy = e.clientY - heldPoint.y;
      const speed = Math.hypot(dx, dy);
      heldPoint.x = e.clientX;
      heldPoint.y = e.clientY;
      heldPoint.pressure = Math.min(1, heldPoint.pressure + 0.04);

      if (speed > 18) {
        spawnRipple(e.clientX, e.clientY, 0.45 + Math.min(0.4, speed / 90), dx * 0.15, dy * 0.15);
        const now = performance.now();
        if (now - heldPoint.lastSound > 110) {
          heldPoint.lastSound = now;
          squishyAudio.triggerUiSquish(matRef.current, 0.32);
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!heldPoint) return;
      spawnRipple(e.clientX, e.clientY, 1.0);
      heldPoint = null;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });

    const render = (time: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      const preset = MATERIAL_PRESETS[matRef.current] ?? MATERIAL_PRESETS.silicone;
      const accentHex = preset.optics.colorHex;
      const sheenHex = preset.optics.sheenColorHex;

      ctx.clearRect(0, 0, width, height);

      // Subtle living iridescent gel contour mesh across the whole screen
      if (!reduced) {
        ctx.lineWidth = 1;
        for (let r = 0; r <= rows; r++) {
          ctx.beginPath();
          const baseY = (r / rows) * height;
          for (let c = 0; c <= cols; c++) {
            const baseX = (c / cols) * width;
            let dispX = Math.sin(time * 0.0012 + r * 0.6 + c * 0.4) * 5;
            let dispY = Math.cos(time * 0.0011 + c * 0.5) * 5;

            if (heldPoint) {
              const hx = baseX - heldPoint.x;
              const hy = baseY - heldPoint.y;
              const dist = Math.hypot(hx, hy);
              if (dist < 240 && dist > 1) {
                const pull = (1 - dist / 240) ** 2 * 26 * heldPoint.pressure;
                dispX -= (hx / dist) * pull;
                dispY -= (hy / dist) * pull;
              }
            }

            for (let w = 0; w < ripples.length; w++) {
              const rp = ripples[w];
              const rx = baseX - rp.x;
              const ry = baseY - rp.y;
              const dist = Math.hypot(rx, ry);
              const waveDist = Math.abs(dist - rp.radius);
              if (waveDist < 110 && dist > 1) {
                const ringForce = Math.cos((waveDist / 110) * Math.PI * 0.5) * rp.strength * 14;
                dispX += (rx / dist) * ringForce;
                dispY += (ry / dist) * ringForce;
              }
            }

            const px = baseX + dispX;
            const py = baseY + dispY;
            if (c === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = "rgba(180, 165, 255, 0.055)";
          ctx.stroke();
        }
      }

      // Draw active held crater indent glow under touch point
      if (heldPoint) {
        heldPoint.pressure = Math.min(1, heldPoint.pressure + 0.03);
        const r = 90 + heldPoint.pressure * 75;
        const grad = ctx.createRadialGradient(
          heldPoint.x - 10,
          heldPoint.y - 10,
          6,
          heldPoint.x,
          heldPoint.y,
          r
        );
        grad.addColorStop(0, "rgba(4, 2, 12, 0.52)");
        grad.addColorStop(0.55, `${accentHex}33`);
        grad.addColorStop(0.82, `${sheenHex}22`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(heldPoint.x, heldPoint.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Advance & draw elastic compression ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.x += rp.vx;
        rp.y += rp.vy;
        rp.vx *= 0.92;
        rp.vy *= 0.92;
        rp.radius += 7.5 + rp.strength * 5;
        rp.strength *= 0.955;

        if (rp.strength < 0.025 || rp.radius > rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        const ringGrad = ctx.createRadialGradient(
          rp.x,
          rp.y,
          Math.max(1, rp.radius - 28),
          rp.x,
          rp.y,
          rp.radius + 14
        );
        ringGrad.addColorStop(0, "transparent");
        ringGrad.addColorStop(0.55, `${accentHex}${Math.round(rp.strength * 50).toString(16).padStart(2, "0")}`);
        ringGrad.addColorStop(0.85, `${sheenHex}${Math.round(rp.strength * 42).toString(16).padStart(2, "0")}`);
        ringGrad.addColorStop(1, "transparent");

        ctx.fillStyle = ringGrad;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius + 14, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [world]);

  if (world !== "squishy") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
