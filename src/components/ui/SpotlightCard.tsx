"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  /** Render via real WebGL2 GlassCard (only when children do NOT contain nested GlassButtons/Sliders). */
  glass?: boolean;
  tint?: number;
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(56, 189, 248, 0.14)",
  glass = false,
  tint = 0.56,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    el.style.setProperty("--spot-opacity", "1");
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
  }, []);

  if (glass) {
    return (
      <GlassCard
        material="clear"
        tint={tint}
        className={cn(
          "relative rounded-[28px] transition-transform duration-300",
          className
        )}
      >
        <div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative h-full w-full"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 opacity-[var(--spot-opacity,0)] transition-opacity duration-300"
            style={{
              background: `radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), ${spotlightColor}, transparent 68%)`,
            }}
          />
          <div className="relative z-10 h-full">{children}</div>
        </div>
      </GlassCard>
    );
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "neu-card group relative overflow-hidden rounded-[28px] transition-all duration-300",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[var(--spot-opacity,0)] transition-opacity duration-300"
        style={{
          background: `radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
