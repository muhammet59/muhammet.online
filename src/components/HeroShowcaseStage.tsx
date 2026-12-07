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
import { AppStoreIcon } from "./ui/BrandIcons";
import { cn } from "@/lib/utils";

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

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const badgeTranslateX = useTransform(smoothX, [-0.5, 0.5], [12, -12]);
  const badgeTranslateY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  useEffect(() => {
    if (isPaused) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % iosProjects.length);
    }, 4800);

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
      {/* Sculpted Neumorphic Stage Pedestal */}
      <div className="neu-card relative flex flex-col items-center rounded-[40px] px-7 py-7 sm:px-10 sm:py-9">
        <div className="relative flex items-center justify-center [perspective:1400px]">
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative"
          >
            {/* Floating App Info Pill */}
            <motion.button
              type="button"
              onClick={() => onSelectProject(activeApp, 0)}
              data-cursor="view"
              style={{ x: badgeTranslateX, y: badgeTranslateY }}
              className="neu-card absolute -right-10 top-10 z-30 hidden items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-transform hover:scale-105 xl:flex"
            >
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[10px]">
                <Image src={activeApp.icon} alt={`${activeApp.name[locale]} icon`} fill sizes="36px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-ink)]">
                  <span>{activeApp.name[locale]}</span>
                  <ArrowUpRight className="h-3 w-3 text-[var(--neu-accent)]" />
                </div>
                <div className="font-mono text-[10px] text-[var(--neu-muted)]">
                  v{activeApp.version} · {activeApp.platform}
                </div>
              </div>
            </motion.button>

            {/* Floating App Store Badge */}
            <motion.a
              href={activeApp.appStoreUrl[locale]}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              style={{
                x: useTransform(badgeTranslateX, (v) => -v * 0.8),
                y: useTransform(badgeTranslateY, (v) => -v * 0.8),
              }}
              className="neu-card absolute bottom-12 -left-12 z-30 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 transition-transform hover:scale-105 xl:flex"
            >
              <AppStoreIcon className="h-8 w-8 shrink-0" />
              <div>
                <div className="text-[11px] font-semibold leading-tight text-[var(--neu-ink)]">App Store</div>
                <div className="text-[10px] leading-tight text-[var(--neu-muted)]">{activeApp.category[locale]}</div>
              </div>
            </motion.a>

            {/* Sculpted iPhone Frame */}
            <button
              type="button"
              onClick={() => onSelectProject(activeApp, 0)}
              data-cursor="view"
              aria-label={`${activeApp.name[locale]} — ${activeApp.subtitle[locale]}`}
              className="group relative block w-[214px] cursor-pointer text-left focus:outline-none sm:w-[238px] lg:w-[250px]"
            >
              <div className="relative rounded-[42px] border border-white/20 bg-gradient-to-b from-[#2A2C34] via-[#13141A] to-[#20222A] p-[6px] shadow-[0_24px_50px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-[1.01]">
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
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="relative h-full w-full"
                      >
                        <Image
                          src={activeApp.screenshots[0]}
                          alt={`${activeApp.name[locale]} — ${activeApp.subtitle[locale]}`}
                          fill
                          priority
                          sizes="(max-width: 640px) 214px, 250px"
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

        {/* Interactive Sculpted App Switcher Dock (Works cleanly on mobile & desktop!) */}
        <div className="neu-inset mt-6 flex items-center gap-2.5 rounded-2xl p-2">
          {iosProjects.map((app, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  setIsPaused(true);
                  setActiveIndex(idx);
                }}
                aria-label={app.name[locale]}
                className={cn(
                  "relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300",
                  isActive ? "neu-pill scale-105 ring-2 ring-[var(--neu-accent)]" : "opacity-65 hover:opacity-100"
                )}
              >
                <div className="relative h-8 w-8 overflow-hidden rounded-lg">
                  <Image src={app.icon} alt={app.name[locale]} fill sizes="32px" className="object-cover" />
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSelectProject(activeApp, 0)}
          className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-ink)] transition-opacity hover:opacity-75"
        >
          <span>{activeApp.name[locale]}</span>
          <span className="text-[var(--neu-muted)]">· {activeApp.subtitle[locale]}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--neu-accent)]" />
        </button>
      </div>
    </div>
  );
}
