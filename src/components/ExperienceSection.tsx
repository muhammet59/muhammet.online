"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Award, GraduationCap } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { SpotlightCard } from "./ui/SpotlightCard";
import { SplitTextReveal } from "./ui/SplitTextReveal";

interface ExperienceSectionProps {
  dict: Dictionary;
}

export function ExperienceSection({ dict }: ExperienceSectionProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });

  const spineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  return (
    <section
      id="experience"
      className="relative mx-auto max-w-7xl border-t border-[var(--neu-hairline)] px-5 py-20 sm:px-10 sm:py-28"
    >
      <div className="max-w-3xl">
        <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[var(--neu-accent)] uppercase">
          {dict.experience.eyebrow}
        </span>
        <h2 className="mt-3 text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--neu-ink)] sm:text-5xl">
          <SplitTextReveal as="span" text={dict.experience.heading} inView />
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[var(--neu-muted)] sm:text-lg">
          {dict.experience.subheading}
        </p>
      </div>

      {/* Tactile Vertical Timeline */}
      <div ref={timelineRef} className="relative mt-12 pl-7 sm:pl-12">
        <div
          aria-hidden="true"
          className="neu-inset absolute top-2 bottom-2 left-[7px] w-1 rounded-full sm:left-[15px]"
        />
        <motion.div
          aria-hidden="true"
          style={{ scaleY: spineScale }}
          className="absolute top-2 bottom-2 left-[7px] w-1 origin-top rounded-full bg-gradient-to-b from-[var(--neu-accent)] via-sky-500 to-emerald-500 sm:left-[15px]"
        />

        <div className="space-y-8">
          {dict.experience.entries.map((entry, idx) => (
            <motion.article
              key={`${entry.period}-${entry.role}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="neu-pill absolute top-7 -left-7 flex h-4 w-4 items-center justify-center rounded-full sm:-left-12 sm:ml-[8px]"
              >
                <span className="h-2 w-2 rounded-full bg-[var(--neu-accent)]" />
              </span>

              <SpotlightCard spotlightColor="rgba(199, 123, 22, 0.1)" className="p-6 sm:p-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <span className="neu-inset inline-block rounded-full px-3 py-1 font-mono text-xs font-semibold text-[var(--neu-accent)]">
                      {entry.period}
                    </span>
                    <h3 className="mt-4 text-xl font-bold tracking-tight text-[var(--neu-ink)]">
                      {entry.role}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[var(--neu-muted)]">{entry.organization}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--neu-subtle)] uppercase">
                      {entry.location}
                    </p>
                  </div>

                  <div className="lg:col-span-8">
                    <p className="text-base leading-relaxed text-[var(--neu-ink)]">{entry.summary}</p>
                    <ul className="mt-4 space-y-2">
                      {entry.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--neu-muted)]">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--neu-accent)]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {entry.tags.map((tag) => (
                        <span key={tag} className="neu-inset rounded-full px-3 py-1 font-mono text-[11px] text-[var(--neu-muted)]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Education & Certifications */}
      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SpotlightCard spotlightColor="rgba(199, 123, 22, 0.1)" className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5 border-b border-[var(--neu-hairline)] pb-4">
            <GraduationCap className="h-4 w-4 text-[var(--neu-accent)]" />
            <h3 className="font-mono text-xs font-bold tracking-[0.18em] text-[var(--neu-ink)] uppercase">
              {dict.experience.educationHeading}
            </h3>
          </div>
          <div className="mt-5 space-y-5">
            {dict.experience.education.map((edu) => (
              <div key={`${edu.institution}-${edu.field}`} className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <div>
                  <h4 className="text-base font-bold text-[var(--neu-ink)]">{edu.institution}</h4>
                  <p className="mt-0.5 text-sm text-[var(--neu-muted)]">
                    {edu.field} · <span>{edu.degree}</span>
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--neu-accent)]">
                  {edu.period}
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(56, 189, 248, 0.1)" className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5 border-b border-[var(--neu-hairline)] pb-4">
            <Award className="h-4 w-4 text-sky-500" />
            <h3 className="font-mono text-xs font-bold tracking-[0.18em] text-[var(--neu-ink)] uppercase">
              {dict.experience.certificationsHeading}
            </h3>
          </div>
          <div className="mt-5 space-y-5">
            {dict.experience.certifications.map((cert) => (
              <div key={cert.title} className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <div>
                  <h4 className="text-base font-bold text-[var(--neu-ink)]">{cert.title}</h4>
                  <p className="mt-0.5 text-sm text-[var(--neu-muted)]">{cert.issuer}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-sky-500">{cert.date}</span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
