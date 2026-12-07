"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { Dictionary } from "@/lib/i18n";
import { SpotlightCard } from "./ui/SpotlightCard";
import { SplitTextReveal } from "./ui/SplitTextReveal";
import { cn } from "@/lib/utils";

interface SkillsSectionProps {
  dict: Dictionary;
}

export function SkillsSection({ dict }: SkillsSectionProps) {
  const [selectedCat, setSelectedCat] = useState<string>("all");

  const categories = dict.skills.categories;
  const visibleCategories =
    selectedCat === "all" ? categories : categories.filter((c) => c.id === selectedCat);

  return (
    <section
      id="skills"
      className="relative mx-auto max-w-7xl border-t border-[var(--neu-hairline)] px-5 py-20 sm:px-10 sm:py-28"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[var(--neu-accent)] uppercase">
            {dict.skills.eyebrow}
          </span>
          <h2 className="mt-3 text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--neu-ink)] sm:text-5xl">
            <SplitTextReveal as="span" text={dict.skills.heading} inView />
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--neu-muted)] sm:text-lg">
            {dict.skills.subheading}
          </p>
        </div>
      </div>

      {/* Sculpted Category Filter Pills (horizontally scrollable on small mobile!) */}
      <div className="mt-10 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={cn(
            "shrink-0 min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all",
            selectedCat === "all" ? "neu-inset text-[var(--neu-accent)]" : "neu-pressable text-[var(--neu-muted)]"
          )}
        >
          {dict.skills.allLabel}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={cn(
              "shrink-0 min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all",
              selectedCat === cat.id ? "neu-inset text-[var(--neu-accent)]" : "neu-pressable text-[var(--neu-muted)]"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Embossed Capability Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
          >
            <SpotlightCard className="flex h-full flex-col justify-between p-6">
              <div>
                <h3 className="text-base font-bold text-[var(--neu-ink)]">{cat.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--neu-muted)]">{cat.summary}</p>

                <div className="mt-5 space-y-2.5">
                  {cat.items.map((item) => (
                    <div key={item.name} className="neu-inset rounded-2xl p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--neu-ink)]">{item.name}</span>
                        <span className="font-mono text-[10px] font-medium text-[var(--neu-accent)]">
                          {item.context}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[var(--neu-muted)]">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
