"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import { useSiteTheme } from "../SiteThemeProvider";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
  cursorMode?: "view" | "open" | "copy" | "explore";
}

export function SpotlightCard({
  children,
  className,
  onClick,
  cursorMode,
}: SpotlightCardProps) {
  const { world, activeMaterial } = useSiteTheme();
  const [pressed, setPressed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const isSquishy = world === "squishy";

  const updateOrigin = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setOrigin({
      x: Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  if (!isSquishy) {
    return (
      <div
        onClick={onClick}
        data-cursor={cursorMode}
        className={cn(
          "neu-card relative overflow-hidden rounded-[26px] transition-[border-color,transform] duration-300",
          className
        )}
      >
        <div className="relative z-10 h-full">{children}</div>
      </div>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      onPointerDown={(e) => {
        updateOrigin(e);
        setPressed(true);
        void squishyAudio.unlock();
        squishyAudio.triggerUiSquish(activeMaterial, 0.52);
      }}
      onPointerMove={(e) => {
        if (pressed) updateOrigin(e);
      }}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      animate={
        pressed
          ? { scaleX: 1.018, scaleY: 0.974, y: 2 }
          : { scaleX: 1, scaleY: 1, y: 0 }
      }
      transition={{ type: "spring", stiffness: 380, damping: 18, mass: 0.7 }}
      style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
      data-cursor={cursorMode}
      className={cn(
        "neu-card relative overflow-hidden rounded-[32px] transition-[border-color] duration-300",
        className
      )}
    >
      {/* Glossy Iridescent Top Highlight Rim in Squishy Mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
