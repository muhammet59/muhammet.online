"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  ariaLabel?: string;
  target?: string;
  rel?: string;
  strength?: number;
  cursorText?: string;
}

export function MagneticButton({
  children,
  className,
  href,
  onClick,
  ariaLabel,
  target,
  rel,
  strength = 0.24,
  cursorText,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
      node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    },
    [strength]
  );

  const handlePointerLeave = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    node.style.transform = "translate3d(0, 0, 0)";
  }, []);

  const sharedClasses = cn(
    "press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full transition-transform duration-300",
    className
  );

  const content = href ? (
    <a
      href={href}
      target={target}
      rel={rel}
      aria-label={ariaLabel}
      data-cursor={cursorText}
      onClick={onClick}
      className={sharedClasses}
    >
      {children}
    </a>
  ) : (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      data-cursor={cursorText}
      className={sharedClasses}
    >
      {children}
    </button>
  );

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="inline-block will-change-transform transition-transform duration-300 ease-out"
    >
      {content}
    </div>
  );
}
