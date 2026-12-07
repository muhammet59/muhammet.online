"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Pause, Play, Wallet } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { SpotlightCard } from "./ui/SpotlightCard";
import { SplitTextReveal } from "./ui/SplitTextReveal";
import { cn } from "@/lib/utils";

interface AboutSectionProps {
  dict: Dictionary;
}

function getOrpIndex(word: string): number {
  const len = word.length;
  if (len <= 1) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  return 3;
}

function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function AboutSection({ dict }: AboutSectionProps) {
  const words = dict.about.interactiveCard.sampleWords;
  const [wordIndex, setWordIndex] = useState(0);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [wpm, setWpm] = useState<number>(300);

  // Bütçem-inspired live savings simulation state
  const [monthlySave, setMonthlySave] = useState(450);
  const [months, setMonths] = useState(12);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const isPlaying = userPlaying ?? !prefersReducedMotion;

  useEffect(() => {
    if (!isPlaying) return;
    const msPerWord = Math.round(60000 / wpm);
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, msPerWord);
    return () => window.clearInterval(timer);
  }, [isPlaying, wpm, words.length]);

  const currentWord = words[wordIndex % words.length] ?? "";
  const orpIdx = getOrpIndex(currentWord);
  const prefix = currentWord.slice(0, orpIdx);
  const focalChar = currentWord.charAt(orpIdx);
  const suffix = currentWord.slice(orpIdx + 1);
  const isTr = dict.meta.localeCode === "tr_TR";

  return (
    <section
      id="about"
      className="relative mx-auto max-w-7xl border-t border-[var(--neu-hairline)] px-5 py-20 sm:px-10 sm:py-28"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7">
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[var(--neu-accent)] uppercase">
            {dict.about.eyebrow}
          </span>
          <h2 className="mt-3 text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--neu-ink)] sm:text-5xl">
            <SplitTextReveal as="span" text={dict.about.heading} inView />
          </h2>

          <p className="mt-6 text-lg leading-relaxed font-medium text-[var(--neu-ink)] sm:text-xl">
            {dict.about.lead}
          </p>

          <div className="mt-5 space-y-4 text-base leading-relaxed text-[var(--neu-muted)]">
            {dict.about.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <blockquote className="mt-8 border-l-2 border-[var(--neu-accent)] pl-5">
            <p className="font-serif text-2xl italic tracking-tight text-[var(--neu-ink)] sm:text-3xl">
              &ldquo;{dict.about.quote}&rdquo;
            </p>
            <footer className="mt-1.5 font-mono text-xs tracking-[0.14em] text-[var(--neu-subtle)] uppercase">
              — {dict.about.quoteAuthor}
            </footer>
          </blockquote>

          {/* Sculpted Metrics Strip */}
          <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {dict.about.metrics.map((metric) => (
              <div key={metric.label} className="neu-card rounded-2xl p-4">
                <dt className="text-2xl font-bold tracking-tight text-[var(--neu-ink)] sm:text-3xl">
                  {metric.value}
                </dt>
                <dd className="mt-1 text-xs leading-snug text-[var(--neu-muted)]">{metric.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right Interactive Product Toys + Pillars */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* 1. Fovex RSVP Optical Focus Reader */}
          <SpotlightCard spotlightColor="rgba(199, 123, 22, 0.14)" className="p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--neu-accent)] uppercase">
                {dict.about.interactiveCard.badge}
              </span>
              <span className="font-mono text-[11px] text-[var(--neu-muted)]">
                {wpm} {dict.about.interactiveCard.speedLabel}
              </span>
            </div>

            <h3 className="mt-2.5 text-base font-bold text-[var(--neu-ink)]">{dict.about.interactiveCard.title}</h3>
            <p className="mt-1 text-xs text-[var(--neu-muted)]">{dict.about.interactiveCard.subtitle}</p>

            {/* Inset AMOLED Optical Display */}
            <div className="relative mt-4 flex h-24 flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#090b10] px-4 shadow-inner">
              <span aria-hidden="true" className="absolute top-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-[#E5A93B]/80" />
              <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-[#E5A93B]/80" />

              <div
                aria-live="off"
                className="grid w-full grid-cols-[minmax(0,0.75fr)_auto_minmax(0,1.25fr)] items-baseline font-mono text-xl font-semibold tracking-tight sm:text-2xl"
              >
                <span className="text-right text-white/90">{prefix}</span>
                <span className="text-[#E5A93B]">{focalChar}</span>
                <span className="text-left text-white/90">{suffix}</span>
              </div>

              <span className="absolute right-3 bottom-2 font-mono text-[9px] text-white/35">
                {String(wordIndex + 1).padStart(2, "0")}/{String(words.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setUserPlaying(!isPlaying)}
                className="neu-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-semibold text-[var(--neu-ink)]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>{dict.about.interactiveCard.pauseLabel}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span>{dict.about.interactiveCard.playLabel}</span>
                  </>
                )}
              </button>

              <div className="neu-inset flex items-center gap-1 rounded-full p-1 font-mono text-[10px]">
                {[240, 300, 450, 600].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => setWpm(speed)}
                    className={cn(
                      "rounded-full px-2.5 py-1 transition-all",
                      wpm === speed
                        ? "bg-[var(--neu-btn-primary-bg)] font-bold text-[var(--neu-btn-primary-ink)]"
                        : "text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
                    )}
                  >
                    {speed}
                  </button>
                ))}
              </div>
            </div>
          </SpotlightCard>

          {/* 2. Bütçem-Inspired Savings Simulator */}
          <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.14)" className="p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-emerald-600 dark:text-emerald-400 uppercase">
                <Wallet className="h-3.5 w-3.5" />
                {isTr ? "BÜTÇEM · BİRİKİM SİMÜLATÖRÜ" : "BÜTÇEM · SAVINGS SIMULATOR"}
              </span>
              <span className="font-mono text-xs font-bold text-[var(--neu-ink)]">
                {isTr
                  ? `₺${(monthlySave * months * 30).toLocaleString("tr-TR")}`
                  : `$${(monthlySave * months).toLocaleString("en-US")}`}
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-[var(--neu-muted)]">
                  <span>{isTr ? "Aylık Birikim" : "Monthly Contribution"}</span>
                  <span className="font-mono font-semibold text-[var(--neu-ink)]">
                    {isTr ? `₺${(monthlySave * 30).toLocaleString("tr-TR")}` : `$${monthlySave}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={2000}
                  step={50}
                  value={monthlySave}
                  onChange={(e) => setMonthlySave(Number(e.target.value))}
                  aria-label={isTr ? "Aylık birikim tutarı" : "Monthly contribution"}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[var(--neu-muted)]">
                  <span>{isTr ? "Süre" : "Horizon"}</span>
                  <span className="font-mono font-semibold text-[var(--neu-ink)]">
                    {months} {isTr ? "ay" : "mo"}
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={36}
                  step={3}
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  aria-label={isTr ? "Birikim süresi" : "Savings duration"}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* Engineering Pillars */}
          <div className="space-y-3">
            {dict.about.pillars.map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.07 }}
                className="neu-card rounded-2xl p-5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-bold text-[var(--neu-accent)]">0{idx + 1}</span>
                  <h3 className="text-sm font-bold text-[var(--neu-ink)]">{pillar.title}</h3>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--neu-muted)]">{pillar.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
