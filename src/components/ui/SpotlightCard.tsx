"use client";

import type { ReactNode } from "react";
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
