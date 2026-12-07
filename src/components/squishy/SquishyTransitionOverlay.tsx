"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSiteTheme } from "../SiteThemeProvider";

export function SquishyTransitionOverlay() {
  const { transitionPhase } = useSiteTheme();
  const active = transitionPhase !== "idle";

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center overflow-hidden"
        >
          <motion.div
            initial={{ scale: 0.15, borderRadius: "9999px", opacity: 0.92 }}
            animate={
              transitionPhase === "compressing"
                ? { scale: 0.28, opacity: 0.95 }
                : transitionPhase === "exiting"
                  ? { scale: 0.12, opacity: 0 }
                  : { scale: 3.4, borderRadius: "36%", opacity: 0 }
            }
            transition={{
              duration: transitionPhase === "compressing" ? 0.22 : 0.72,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="h-[75vmax] w-[75vmax]"
            style={{
              background:
                "radial-gradient(circle at 38% 35%, rgba(255, 79, 139, 0.85), rgba(168, 85, 247, 0.82) 45%, rgba(45, 212, 191, 0.72) 80%, transparent 100%)",
              filter: "blur(24px)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
