"use client";

import { motion } from "motion/react";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { IosProject } from "@/lib/projects";
import { HeroShowcaseStage } from "./HeroShowcaseStage";
import { SquishyWorldLab } from "./squishy/SquishyWorldLab";
import { useSiteTheme } from "./SiteThemeProvider";
import { MagneticButton } from "./ui/MagneticButton";
import { SplitTextReveal } from "./ui/SplitTextReveal";

interface HeroSectionProps {
  locale: Locale;
  dict: Dictionary;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
}

export function HeroSection({
  locale,
  dict,
  onSelectProject,
}: HeroSectionProps) {
  const { world } = useSiteTheme();
  const isSquishy = world === "squishy";
  const isTr = locale === "tr";

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip pt-24 pb-24 sm:pt-28 md:pb-8 lg:pt-32"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Typography Column */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="neu-pill mb-6 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[var(--neu-muted)] uppercase"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              {isSquishy
                ? isTr
                  ? "SQUISHY WORLD · GERÇEK ZAMANLI YUMUŞAK FİZİK & SES"
                  : "SQUISHY WORLD · REAL-TIME SOFT-BODY PHYSICS & AUDIO"
                : dict.hero.eyebrow}
            </span>
          </motion.div>

          <h1 className="text-[clamp(2.2rem,4.5vw,4.2rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-[var(--neu-ink)]">
            <SplitTextReveal
              as="span"
              text={dict.hero.headlineLine1}
              delay={0.05}
              stagger={0.04}
              className="block"
            />
            <span className="mt-0.5 block">
              {dict.hero.headlineLine2Prefix && (
                <SplitTextReveal
                  as="span"
                  text={dict.hero.headlineLine2Prefix.trim()}
                  delay={0.18}
                  stagger={0.04}
                />
              )}
              {dict.hero.headlineLine2Prefix ? " " : ""}
              <motion.span
                initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="text-luminous-gradient -mx-1.5 inline-block px-1.5 pb-1 font-serif text-[1.14em] font-normal italic tracking-[-0.01em]"
              >
                {dict.hero.headlineAccent}
              </motion.span>{" "}
              <SplitTextReveal
                as="span"
                text={dict.hero.headlineLine2Suffix.trim()}
                delay={0.3}
                stagger={0.04}
              />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-lg text-base leading-relaxed text-[var(--neu-muted)] sm:text-lg"
          >
            {dict.hero.supporting}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              href="#work"
              cursorMode="explore"
              className="group bg-[var(--neu-btn-primary-bg)] px-7 py-3.5 text-sm font-semibold text-[var(--neu-btn-primary-ink)] shadow-lg"
            >
              <span>{dict.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticButton>

            <MagneticButton
              href="#contact"
              cursorMode="open"
              className="neu-pressable px-7 py-3.5 text-sm font-semibold text-[var(--neu-ink)]"
            >
              <span>{dict.hero.secondaryCta}</span>
              <ArrowDownRight className="h-4 w-4 text-[var(--neu-accent)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </MagneticButton>
          </motion.div>
        </div>

        {/* Right Interactive Stage: Original App Showcase vs Squishy Material Lab */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          {isSquishy ? (
            <SquishyWorldLab locale={locale} />
          ) : (
            <HeroShowcaseStage locale={locale} onSelectProject={onSelectProject} />
          )}
        </motion.div>
      </div>

      {/* Tactile Bottom Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="relative z-10 mx-auto mt-8 w-full max-w-7xl px-5 sm:px-10"
      >
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--neu-hairline)] pt-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--neu-muted)]">
            <span className="font-medium text-[var(--neu-ink)]">{dict.hero.telemetryPlatforms}</span>
            <span aria-hidden="true" className="hidden opacity-40 sm:inline">/</span>
            <span className="hidden sm:inline">{dict.hero.telemetryFocus}</span>
          </div>

          <a
            href="#work"
            className="hidden items-center gap-2.5 text-xs font-medium tracking-[0.06em] text-[var(--neu-muted)] transition-colors hover:text-[var(--neu-ink)] sm:inline-flex"
          >
            <span>{dict.hero.scrollPrompt}</span>
            <span className="neu-inset relative flex h-6 w-4 items-start justify-center rounded-full p-1">
              <motion.span
                animate={{ y: [0, 7, 0], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
                className="h-1.5 w-1 rounded-full bg-[var(--neu-accent)]"
              />
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
