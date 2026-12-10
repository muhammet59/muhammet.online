"use client";

import { motion } from "motion/react";
import { Award, Briefcase, GraduationCap } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { SpotlightCard } from "./ui/SpotlightCard";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";

interface ExperienceSectionProps {
  locale?: Locale;
  dict: Dictionary;
}

export function ExperienceSection({
  locale = "en",
  dict,
}: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="relative border-t border-[var(--border)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[var(--neu-accent)] uppercase">
            <Briefcase className="h-3.5 w-3.5" />
            <span>{dict.experience.eyebrow}</span>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl">
            {dict.experience.heading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            {dict.experience.subheading}
          </p>
        </div>

        {/* Career Timeline (Standalone Refractive GlassCards) */}
        <div className="space-y-6">
          {dict.experience.entries.map((entry, idx) => (
            <motion.div
              key={`${entry.organization}-${entry.period}`}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: idx * 0.05 }}
            >
              <SpotlightCard
                glass
                tint={0.56}
                spotlightColor="rgba(56, 189, 248, 0.12)"
                className="p-6 sm:p-8"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-5 md:flex-row md:items-center">
                  <div>
                    <div className="font-mono text-xs font-medium text-[var(--neu-accent)]">
                      {entry.period} · {entry.location}
                    </div>
                    <h3 className="mt-1.5 text-xl font-semibold text-[var(--foreground)] sm:text-2xl">
                      {entry.role}
                    </h3>
                    <div className="mt-0.5 text-sm font-medium text-[var(--muted-foreground)]">
                      {entry.organization}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="neu-chip rounded-full px-3 py-1 font-mono text-[11px] text-[var(--muted-foreground)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                  {entry.summary}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {entry.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--foreground)] sm:text-sm"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--neu-accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Interactive Pill Accordion Quick Index */}
        <div className="mt-10">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-[var(--faint)]">
            {locale === "tr"
              ? "Rol Odak Kartları (Cam Kapsül Görünümü)"
              : "Role Focus Pills (Interactive Glass Capsules)"}
          </p>
          <GlassAccordion variant="pills" className="w-full">
            {dict.experience.entries.map((entry, idx) => (
              <GlassAccordionItem
                key={`pill-${entry.organization}-${idx}`}
                value={`role-${idx}`}
              >
                <GlassAccordionTrigger>
                  <span className="font-medium">
                    {entry.organization} · {entry.period}
                  </span>
                </GlassAccordionTrigger>
                <GlassAccordionContent>
                  <p className="text-sm font-medium">{entry.role}</p>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                    {entry.summary}
                  </p>
                </GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordion>
        </div>

        {/* Education & Certifications */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SpotlightCard
            glass
            tint={0.56}
            spotlightColor="rgba(16, 185, 129, 0.12)"
            className="p-6 sm:p-8"
          >
            <div className="mb-5 flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[var(--neu-accent)] uppercase">
              <GraduationCap className="h-4 w-4" />
              <span>{dict.experience.educationHeading}</span>
            </div>

            <div className="space-y-4">
              {dict.experience.education.map((edu) => (
                <div
                  key={`${edu.institution}-${edu.period}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 p-4"
                >
                  <div className="font-mono text-[11px] text-[var(--faint)]">
                    {edu.period}
                  </div>
                  <div className="mt-1 text-base font-semibold text-[var(--foreground)]">
                    {edu.institution}
                  </div>
                  <div className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                    {edu.degree} — {edu.field}
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard
            glass
            tint={0.56}
            spotlightColor="rgba(56, 189, 248, 0.12)"
            className="p-6 sm:p-8"
          >
            <div className="mb-5 flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[var(--neu-accent)] uppercase">
              <Award className="h-4 w-4" />
              <span>{dict.experience.certificationsHeading}</span>
            </div>

            <div className="space-y-3">
              {dict.experience.certifications.map((cert) => (
                <div
                  key={cert.title}
                  className="flex flex-col justify-between gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--foreground)]">
                      {cert.title}
                    </div>
                    <div className="text-xs text-[var(--muted-foreground)]">
                      {cert.issuer}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--neu-accent)]">
                    {cert.date}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
