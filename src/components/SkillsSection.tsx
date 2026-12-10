"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Layers3 } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { SpotlightCard } from "./ui/SpotlightCard";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";

interface SkillsSectionProps {
  locale?: Locale;
  dict: Dictionary;
}

export function SkillsSection({ locale = "en", dict }: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const visibleCategories =
    selectedCategory === "all"
      ? dict.skills.categories
      : dict.skills.categories.filter((c) => c.id === selectedCategory);

  return (
    <section
      id="skills"
      className="relative border-t border-[var(--border)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[var(--neu-accent)] uppercase">
              <Layers3 className="h-3.5 w-3.5" />
              <span>{dict.skills.eyebrow}</span>
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl">
              {dict.skills.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              {dict.skills.subheading}
            </p>
          </div>

          {/* Liquid Glass Draggable Category Tabs */}
          <div className="max-w-full overflow-x-auto pb-1">
            <GlassTabs<string>
              size="md"
              aria-label={dict.skills.eyebrow}
              value={selectedCategory}
              onValueChange={setSelectedCategory}
              options={[
                { value: "all", label: dict.skills.allLabel },
                ...dict.skills.categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name.split(" ")[0],
                })),
              ]}
            />
          </div>
        </div>

        {/* Refractive Liquid Glass Capability Grid (pure typography inside GlassCard, zero nested GlassButtons) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleCategories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
            >
              <SpotlightCard
                glass
                tint={0.56}
                spotlightColor="rgba(56, 189, 248, 0.14)"
                className="flex h-full flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-xs text-[var(--neu-accent)]">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {cat.summary}
                  </p>

                  <div className="mt-6 space-y-3">
                    {cat.items.map((item) => (
                      <div
                        key={item.name}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--foreground)]">
                            {item.name}
                          </span>
                          <span className="neu-chip rounded-full px-2.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
                            {item.context}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Liquid Glass Spring Accordion Deep-Dive */}
        <div className="mt-12">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-[var(--faint)]">
            {locale === "tr"
              ? "Detaylı Mimari İlkeler (Açılır Cam Kartlar)"
              : "Architectural Methodology (Interactive Glass Tiles)"}
          </p>
          <GlassAccordion
            variant="tiles"
            defaultValue={[dict.skills.categories[0]?.id ?? "mobile"]}
            className="w-full"
          >
            {dict.skills.categories.map((cat) => (
              <GlassAccordionItem key={`acc-${cat.id}`} value={cat.id}>
                <GlassAccordionTrigger>
                  <span className="font-semibold">{cat.name}</span>
                </GlassAccordionTrigger>
                <GlassAccordionContent>
                  <p className="text-sm leading-relaxed opacity-85">
                    {cat.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {cat.items.map((it) => (
                      <span
                        key={it.name}
                        className="rounded-full border border-current/15 px-3 py-1 font-mono text-[11px] opacity-80"
                      >
                        {it.name} · {it.context}
                      </span>
                    ))}
                  </div>
                </GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordion>
        </div>
      </div>
    </section>
  );
}
