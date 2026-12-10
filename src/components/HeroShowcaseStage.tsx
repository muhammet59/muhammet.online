"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { iosProjects, type IosProject } from "@/lib/projects";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassButton } from "@/components/liquid-glass/glass-button";

interface HeroShowcaseStageProps {
  locale: Locale;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
}

export function HeroShowcaseStage({
  locale,
  onSelectProject,
}: HeroShowcaseStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 150, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 150, damping: 24, mass: 0.6 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  useEffect(() => {
    if (isPaused) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % iosProjects.length);
    }, 5200);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  const activeApp = iosProjects[activeIndex];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsPaused(false);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex w-full max-w-[440px] flex-col items-center justify-center py-2 lg:max-w-none"
    >
      {/* Clean Structural Pedestal (No nested GlassLayer so GlassTabs + GlassButton refract clearly) */}
      <div className="relative flex w-full max-w-[380px] flex-col items-center overflow-hidden rounded-[34px] border border-[var(--border-strong)] bg-[var(--surface)]/92 px-5 py-6 shadow-[var(--neu-shadow-out)] sm:px-7 sm:py-7">
        {/* Real DOM Accent Glow behind phone & controls for WebGL2 Refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full opacity-55"
          style={{
            background: `radial-gradient(circle, ${activeApp.accentGlow}, transparent 72%)`,
          }}
        />

        {/* Single-Word Live App Store Status Pill */}
        <div className="relative z-10 mb-4 flex w-full items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
            v{activeApp.version}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--background)]/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--foreground)] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-center [perspective:1200px]">
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative"
          >
            {/* Clean iPhone Frame */}
            <button
              type="button"
              onClick={() => onSelectProject(activeApp, 0)}
              data-cursor="view"
              aria-label={`${activeApp.name[locale]} — ${activeApp.subtitle[locale]}`}
              className="group relative block w-[210px] cursor-pointer text-left focus:outline-none sm:w-[232px] lg:w-[244px]"
            >
              <div className="relative rounded-[42px] border border-white/20 bg-gradient-to-b from-[#2A2C34] via-[#13141A] to-[#20222A] p-[6px] shadow-[0_24px_50px_rgba(0,0,0,0.42)] transition-transform duration-500 group-hover:scale-[1.01]">
                <div className="relative overflow-hidden rounded-[36px] bg-black ring-1 ring-white/[0.08]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-1/2 z-20 flex h-[18px] w-[68px] -translate-x-1/2 items-center justify-end rounded-full bg-black/95 px-2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#131826] ring-1 ring-sky-400/25" />
                  </div>

                  <div className="relative aspect-[600/1300] w-full overflow-hidden bg-[#08090C]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeApp.id}
                        initial={{ opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.985 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="relative h-full w-full"
                      >
                        <Image
                          src={activeApp.screenshots[0]}
                          alt={`${activeApp.name[locale]} — ${activeApp.subtitle[locale]}`}
                          fill
                          priority
                          sizes="(max-width: 640px) 210px, 244px"
                          className="object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 h-1 w-20 -translate-x-1/2 rounded-full bg-white/45"
                  />
                </div>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Liquid Glass Lens Switcher across iOS Apps */}
        <div className="relative z-10 mt-5 flex w-full justify-center">
          <GlassTabs<string>
            size="md"
            aria-label={
              locale === "tr"
                ? "Uygulama önizlemesi seç"
                : "Select iOS app showcase"
            }
            value={activeApp.id}
            onValueChange={(id) => {
              const nextIdx = iosProjects.findIndex((p) => p.id === id);
              if (nextIdx >= 0) {
                setIsPaused(true);
                setActiveIndex(nextIdx);
              }
            }}
            options={iosProjects.map((app) => ({
              value: app.id,
              label: app.name[locale],
              "aria-label": `${app.name[locale]} — ${app.subtitle[locale]}`,
            }))}
          />
        </div>

        {/* Liquid Glass Inspect Trigger */}
        <div className="relative z-10 mt-3.5 flex w-full justify-center">
          <GlassButton
            size="md"
            material="clear"
            onClick={() => onSelectProject(activeApp, 0)}
            aria-label={`${activeApp.name[locale]} — ${activeApp.subtitle[locale]}`}
            icon={<ArrowUpRight className="h-3.5 w-3.5" />}
            iconPosition="end"
          >
            {activeApp.name[locale]}
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
