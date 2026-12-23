"use client";

import { ArrowDownRight, ArrowUpRight, Mail } from "lucide-react";
import { motion } from "motion/react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { IosProject } from "@/lib/projects";
import { HeroShowcaseStage } from "./HeroShowcaseStage";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";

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
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-1rem)] flex-col justify-center pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 flex flex-wrap items-center gap-2.5"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--foreground)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              iOS
            </span>
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--muted-foreground)] uppercase">
              {dict.hero.eyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-[2.3rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--foreground)] sm:text-6xl lg:text-[4.15rem]"
          >
            <span className="block">{dict.hero.headlineLine1}</span>
            <span className="mt-1.5 block">
              {dict.hero.headlineLine2Prefix && (
                <span>{dict.hero.headlineLine2Prefix} </span>
              )}
              <span className="font-serif italic font-normal text-luminous-gradient">
                {dict.hero.headlineAccent}
              </span>
              {dict.hero.headlineLine2Suffix && (
                <span> {dict.hero.headlineLine2Suffix}</span>
              )}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg"
          >
            {dict.hero.supporting}
          </motion.p>

          {/* Liquid Glass Primary CTAs (8px+ spacing, uniform `lg` 48px row height) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <GlassButton
              size="lg"
              material="tinted"
              asChild
              icon={<ArrowUpRight className="h-4 w-4" />}
              iconPosition="end"
              className="bg-[#007aff]! text-white!"
            >
              <a href="#work">{dict.hero.primaryCta}</a>
            </GlassButton>

            <GlassButton
              size="lg"
              material="clear"
              asChild
              icon={<Mail className="h-4 w-4" />}
            >
              <a href="#contact">{dict.hero.secondaryCta}</a>
            </GlassButton>

            <GlassButton
              size="lg"
              material="clear"
              asChild
              icon={<ArrowUpRight className="h-4 w-4" />}
            >
              <a href="/hudut/">{locale === "tr" ? "Hudut’u Oyna" : "Play Hudut"}</a>
            </GlassButton>
          </motion.div>

          {/* Refractive Glass Telemetry Panel (plain text inside GlassCard, zero nested GlassButtons) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="mt-9"
          >
            <GlassCard
              material="clear"
              tint={0.54}
              className="rounded-2xl border border-[var(--border)] p-4 sm:p-5"
            >
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.16em] text-[var(--faint)] uppercase">
                    {locale === "tr" ? "ROL" : "ROLE"}
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-[13px]">
                    {dict.hero.telemetryRole}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.16em] text-[var(--faint)] uppercase">
                    {locale === "tr" ? "ODAK" : "FOCUS"}
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-[13px]">
                    {dict.hero.telemetryFocus}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.16em] text-[var(--faint)] uppercase">
                    {locale === "tr" ? "TEKNOLOJİ" : "STACK"}
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-[13px]">
                    {dict.hero.telemetryPlatforms}
                  </dd>
                </div>
              </dl>
            </GlassCard>
          </motion.div>
        </div>

        {/* Right Interactive Liquid Glass Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <HeroShowcaseStage
            locale={locale}
            onSelectProject={onSelectProject}
          />
          <p className="mt-3 text-center font-mono text-[10px] tracking-[0.16em] text-[var(--faint)] uppercase">
            {dict.hero.interactiveHint}
          </p>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <div className="mx-auto mt-10 flex w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <GlassButton
          size="sm"
          material="clear"
          asChild
          icon={<ArrowDownRight className="h-3.5 w-3.5" />}
          iconPosition="end"
          className="font-mono text-[11px] uppercase tracking-[0.16em]"
        >
          <a href="#work">{dict.hero.scrollPrompt}</a>
        </GlassButton>
        <div className="hidden font-mono text-[11px] tracking-[0.16em] text-[var(--faint)] sm:block">
          ⌘K · COMMAND SEARCH
        </div>
      </div>
    </section>
  );
}
