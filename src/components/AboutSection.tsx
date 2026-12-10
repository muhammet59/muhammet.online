"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Compass, Quote, Sparkles } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { useSiteTheme } from "./SiteThemeProvider";
import { SpotlightCard } from "./ui/SpotlightCard";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";

interface AboutSectionProps {
  locale?: Locale;
  dict: Dictionary;
}

function getOrpSplit(word: string) {
  const len = word.length;
  const idx = len <= 1 ? 0 : len <= 5 ? 1 : len <= 9 ? 2 : 3;
  return {
    before: word.slice(0, idx),
    focus: word[idx] ?? "",
    after: word.slice(idx + 1),
  };
}

export function AboutSection({ locale = "en", dict }: AboutSectionProps) {
  const { theme } = useSiteTheme();
  const [wpm, setWpm] = useState(360);
  const [isPlaying, setIsPlaying] = useState(true);
  const [highlightOrp, setHighlightOrp] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [monthlyReservePct, setMonthlyReservePct] = useState(32);
  const [monthlyIncome, setMonthlyIncome] = useState(85000);

  const words = dict.about.interactiveCard.sampleWords;

  useEffect(() => {
    if (!isPlaying) return;
    const msPerWord = Math.round(60000 / wpm);
    const id = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, msPerWord);
    return () => window.clearInterval(id);
  }, [isPlaying, wpm, words.length]);

  const activeWord = words[wordIndex] ?? "Fovex";
  const orp = getOrpSplit(activeWord);

  const projectedAnnualSavings = Math.round(
    ((monthlyIncome * monthlyReservePct) / 100) * 12
  );

  return (
    <section
      id="about"
      className="relative border-t border-[var(--border)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[var(--neu-accent)] uppercase">
            <Compass className="h-3.5 w-3.5" />
            <span>{dict.about.eyebrow}</span>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl">
            {dict.about.heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Editorial Biography & Craft Pillars */}
          <div className="space-y-6 lg:col-span-7">
            <p className="text-xl leading-relaxed font-medium text-[var(--foreground)] sm:text-2xl">
              {dict.about.lead}
            </p>

            <div className="space-y-4 text-base leading-relaxed text-[var(--muted-foreground)]">
              {dict.about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <blockquote className="neu-inset rounded-[24px] p-6">
              <Quote className="mb-3 h-5 w-5 text-[var(--neu-accent)]" />
              <p className="font-serif text-lg italic leading-relaxed text-[var(--foreground)] sm:text-xl">
                {dict.about.quote}
              </p>
              <footer className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                — {dict.about.quoteAuthor}
              </footer>
            </blockquote>

            {/* Four Craft Pillars */}
            <div className="pt-2">
              <h3 className="mb-4 font-mono text-xs tracking-[0.16em] text-[var(--faint)] uppercase">
                {dict.about.pillarsTitle}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {dict.about.pillars.map((pillar, i) => (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: i * 0.04 }}
                  >
                    <GlassCard
                      material="clear"
                      tint={0.56}
                      className="h-full rounded-[22px] border border-[var(--border)] p-5"
                    >
                      <div className="mb-1.5 font-mono text-[11px] font-semibold text-[var(--neu-accent)]">
                        0{i + 1}
                      </div>
                      <h4 className="text-sm font-semibold text-[var(--foreground)]">
                        {pillar.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                        {pillar.description}
                      </p>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Optical Control Labs (Structural panels hosting canvas Glass Switch / Slider / Checkbox) */}
          <div className="space-y-6 lg:col-span-5">
            {/* Fovex Live RSVP Optical Demo */}
            <SpotlightCard
              spotlightColor="rgba(229, 169, 59, 0.16)"
              className="p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[var(--neu-accent)] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{dict.about.interactiveCard.badge}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--foreground)] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  RSVP
                </span>
              </div>

              <h3 className="mt-3 text-lg font-semibold text-[var(--foreground)]">
                {dict.about.interactiveCard.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {dict.about.interactiveCard.subtitle}
              </p>

              {/* Optical Focal Word Display */}
              <div className="relative mt-5 flex h-28 items-center justify-center rounded-2xl border border-white/15 bg-[#090b10] px-4 shadow-inner">
                <div className="pointer-events-none absolute top-2 bottom-2 left-1/2 w-px -translate-x-1/2 bg-white/10" />
                <div className="font-mono text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  <span>{orp.before}</span>
                  <span
                    className={
                      highlightOrp ? "text-amber-400" : "text-white"
                    }
                  >
                    {orp.focus}
                  </span>
                  <span>{orp.after}</span>
                </div>
              </div>

              {/* Liquid Glass Interactive Canvas Controls */}
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <Switch
                    size="md"
                    theme={theme}
                    checked={isPlaying}
                    onChange={setIsPlaying}
                    label={
                      isPlaying
                        ? dict.about.interactiveCard.pauseLabel
                        : dict.about.interactiveCard.playLabel
                    }
                  />
                  <Checkbox
                    size="md"
                    theme={theme}
                    checked={highlightOrp}
                    onChange={setHighlightOrp}
                    label={locale === "tr" ? "ORP Odak" : "ORP Pivot"}
                  />
                </div>

                <div>
                  <RangeSlider
                    size="md"
                    theme={theme}
                    min={180}
                    max={900}
                    step={30}
                    value={wpm}
                    onChange={setWpm}
                    label={`${dict.about.interactiveCard.speedLabel}: ${wpm} WPM`}
                  />
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-[var(--faint)]">
                {dict.about.interactiveCard.caption}
              </p>
            </SpotlightCard>

            {/* Bütçem Interactive Runway Simulator */}
            <SpotlightCard
              spotlightColor="rgba(16, 185, 129, 0.14)"
              className="p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-500">
                  {locale === "tr" ? "FİNANSAL MİMARİ" : "FINANCIAL SIMULATOR"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--foreground)] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>

              <h3 className="mt-3 text-lg font-semibold text-[var(--foreground)]">
                {locale === "tr"
                  ? "Bütçem Birikim Simülatörü"
                  : "Bütçem Allocation Sandbox"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {locale === "tr"
                  ? "Gelir ve aylık tasarruf oranını kaydırarak yıllık net rezerv etkisini anlık ölçün."
                  : "Drag the glass lenses to simulate monthly allocation discipline and annual net reserve."}
              </p>

              <div className="mt-5 space-y-4">
                <RangeSlider
                  size="md"
                  theme={theme}
                  min={20000}
                  max={250000}
                  step={5000}
                  value={monthlyIncome}
                  onChange={setMonthlyIncome}
                  label={
                    locale === "tr"
                      ? `Aylık Gelir: ₺${monthlyIncome.toLocaleString("tr-TR")}`
                      : `Monthly Income: $${Math.round(monthlyIncome / 30).toLocaleString("en-US")}`
                  }
                />

                <RangeSlider
                  size="md"
                  theme={theme}
                  min={5}
                  max={65}
                  step={1}
                  value={monthlyReservePct}
                  onChange={setMonthlyReservePct}
                  color="#10b981"
                  label={
                    locale === "tr"
                      ? `Tasarruf Oranı: %${monthlyReservePct}`
                      : `Savings Ratio: ${monthlyReservePct}%`
                  }
                />
              </div>

              <div className="neu-inset mt-5 flex items-center justify-between rounded-2xl px-4 py-3">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {locale === "tr" ? "12 Aylık Net Rezerv" : "12-Month Net Reserve"}
                </span>
                <span className="font-mono text-base font-bold text-emerald-500">
                  {locale === "tr"
                    ? `₺${projectedAnnualSavings.toLocaleString("tr-TR")}`
                    : `$${Math.round(projectedAnnualSavings / 30).toLocaleString("en-US")}`}
                </span>
              </div>
            </SpotlightCard>

            {/* Studio Snapshot KPI Grid (standalone GlassCards without nested interactive GlassButtons) */}
            <div className="grid grid-cols-2 gap-3.5">
              {dict.about.metrics.map((metric) => (
                <GlassCard
                  key={metric.label}
                  material="clear"
                  tint={0.58}
                  className="rounded-[22px] border border-[var(--border)] p-4 sm:p-5"
                >
                  <div className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
                    {metric.value}
                  </div>
                  <div className="mt-1 text-xs leading-snug text-[var(--muted-foreground)]">
                    {metric.label}
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
