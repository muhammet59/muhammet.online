"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import { useSiteTheme } from "./SiteThemeProvider";

interface ManifestoMarqueeProps {
  items: string[];
}

export function ManifestoMarquee({ items }: ManifestoMarqueeProps) {
  const { world, activeMaterial } = useSiteTheme();
  const [squished, setSquished] = useState(false);
  const track = [...items, ...items, ...items];
  const isSquishy = world === "squishy";

  return (
    <motion.div
      aria-hidden="true"
      onPointerDown={() => {
        if (!isSquishy) return;
        setSquished(true);
        void squishyAudio.unlock();
        squishyAudio.triggerUiSquish(activeMaterial, 0.4);
      }}
      onPointerUp={() => setSquished(false)}
      onPointerLeave={() => setSquished(false)}
      animate={squished ? { scaleY: 0.86, scaleX: 1.01 } : { scaleY: 1, scaleX: 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className="relative overflow-hidden border-y border-[var(--neu-hairline)] bg-[var(--neu-surface)] py-3.5 backdrop-blur-md"
    >
      <div className="animate-marquee flex w-max items-center gap-8">
        {track.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
            <span className="font-mono text-xs font-medium tracking-[0.2em] text-[var(--neu-muted)] uppercase">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--neu-accent)]" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
