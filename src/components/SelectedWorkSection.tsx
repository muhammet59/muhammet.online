"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Eye, Globe, Layers, Play, RotateCcw, Terminal } from "lucide-react";
import { AppleGlyph, GitHubIcon } from "./ui/BrandIcons";
import type { Dictionary, Locale } from "@/lib/i18n";
import {
  engineeringProjects,
  iosProjects,
  type EngineeringProject,
  type IosProject,
} from "@/lib/projects";
import { IPhoneMockup } from "./IPhoneMockup";
import { MagneticButton } from "./ui/MagneticButton";
import { SpotlightCard } from "./ui/SpotlightCard";
import { SplitTextReveal } from "./ui/SplitTextReveal";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface SelectedWorkSectionProps {
  locale: Locale;
  dict: Dictionary;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
}

function IosShowcaseCard({
  project,
  index,
  locale,
  dict,
  onSelect,
}: {
  project: IosProject;
  index: number;
  locale: Locale;
  dict: Dictionary;
  onSelect: (project: IosProject, initialSlide?: number) => void;
}) {
  const [activeShot, setActiveShot] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const reversed = index % 2 === 1;
  const total = project.screenshots.length;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 36) return;
    if (dx < 0) setActiveShot((s) => (s + 1) % total);
    else setActiveShot((s) => (s - 1 + total) % total);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <SpotlightCard spotlightColor={project.accentGlow} className="p-5 sm:p-8 lg:p-11">
        <div
          className={cn(
            "grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12",
            reversed && "lg:[&>*:first-child]:order-2"
          )}
        >
          {/* Info Column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="neu-inset rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--neu-muted)]">
                  {project.index}
                </span>
                <span
                  className="rounded-full border px-3 py-1 font-mono text-[11px] font-semibold"
                  style={{
                    borderColor: `${project.accentHex}55`,
                    color: project.accentHex,
                    backgroundColor: `${project.accentHex}16`,
                  }}
                >
                  {project.category[locale]}
                </span>
                <span className="font-mono text-[11px] text-[var(--neu-subtle)]">v{project.version}</span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="neu-pill relative h-14 w-14 shrink-0 overflow-hidden rounded-[16px] sm:h-16 sm:w-16">
                  <Image src={project.icon} alt={`${project.name[locale]} icon`} fill sizes="64px" className="object-cover" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold tracking-[-0.025em] text-[var(--neu-ink)] sm:text-4xl">
                    {project.name[locale]}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-[var(--neu-muted)] sm:text-base">
                    {project.subtitle[locale]}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--neu-muted)] sm:text-base">
                {project.shortDescription[locale]}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[var(--neu-hairline)] py-4 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.roleLabel}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">{project.role[locale]}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.platformLabel}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">
                    {project.platform} · {project.minOs}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.languagesLabel}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">{project.languages.join(", ")}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-2">
                {project.stack[locale].map((tech) => (
                  <span key={tech} className="neu-inset rounded-full px-3 py-1 font-mono text-[11px] text-[var(--neu-muted)]">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticButton
                href={project.appStoreUrl[locale]}
                target="_blank"
                rel="noopener noreferrer"
                cursorMode="open"
                className="group bg-[var(--neu-btn-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--neu-btn-primary-ink)] shadow-md"
              >
                <AppleGlyph className="-mt-0.5 h-4 w-4" />
                <span>{dict.work.openAppStore}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              <MagneticButton
                onClick={() => onSelect(project, activeShot)}
                cursorMode="view"
                className="neu-pressable px-5 py-3 text-sm font-semibold text-[var(--neu-ink)]"
              >
                <Eye className="h-4 w-4 text-[var(--neu-accent)]" />
                <span>{dict.work.viewCaseStudy}</span>
              </MagneticButton>
            </div>
          </div>

          {/* Swipeable Neumorphic Device Stage */}
          <div className="relative lg:col-span-6">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="neu-inset device-parallax-stage relative flex flex-col items-center justify-center rounded-[30px] px-4 py-7 sm:px-8 sm:py-9"
            >
              <button
                type="button"
                onClick={() => onSelect(project, activeShot)}
                data-cursor="view"
                aria-label={`${project.name[locale]} — ${dict.work.viewCaseStudy}`}
                className="relative z-10 cursor-pointer focus:outline-none"
              >
                <IPhoneMockup
                  src={project.screenshots[activeShot]}
                  alt={`${project.name[locale]} ${dict.work.screenCounter} ${activeShot + 1}`}
                  accentHex={project.accentHex}
                  priority={index === 0}
                />
              </button>

              <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2">
                {project.screenshots.map((_, shotIdx) => {
                  const isActive = shotIdx === activeShot;
                  return (
                    <button
                      key={shotIdx}
                      type="button"
                      onClick={() => setActiveShot(shotIdx)}
                      aria-label={`${project.name[locale]} ${dict.work.screenCounter} ${shotIdx + 1}`}
                      className={cn(
                        "flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-all duration-300",
                        isActive ? "neu-pill text-[var(--neu-ink)]" : "text-[var(--neu-subtle)] hover:text-[var(--neu-ink)]"
                      )}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: isActive ? project.accentHex : "var(--neu-hairline)" }}
                      />
                      <span>0{shotIdx + 1}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 font-mono text-[10px] text-[var(--neu-subtle)] sm:hidden">
                {locale === "tr" ? "Ekranlar için sola/sağa kaydırın" : "Swipe left or right to switch screens"}
              </p>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </motion.article>
  );
}

function EngineeringRunnerCard({
  repo,
  locale,
  dict,
  idx,
}: {
  repo: EngineeringProject;
  locale: Locale;
  dict: Dictionary;
  idx: number;
}) {
  const [visibleLines, setVisibleLines] = useState(repo.terminalLines.length);
  const [running, setRunning] = useState(false);

  const runSuite = () => {
    if (running) return;
    setRunning(true);
    setVisibleLines(1);
    repo.terminalLines.forEach((_, i) => {
      if (i === 0) return;
      window.setTimeout(() => {
        setVisibleLines(i + 1);
        if (i === repo.terminalLines.length - 1) setRunning(false);
      }, i * 320);
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: idx * 0.08 }}
      className="h-full"
    >
      <SpotlightCard spotlightColor={`${repo.accentHex}24`} className="flex h-full flex-col p-6">
        <div className="flex h-full flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-[0.12em] text-[var(--neu-muted)] uppercase">
                {repo.category[locale]}
              </span>
              <span className="neu-inset rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--neu-ink)]">
                {repo.year}
              </span>
            </div>

            <h4 className="mt-3 break-words font-mono text-lg font-bold tracking-tight text-[var(--neu-ink)]">
              {repo.name}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--neu-muted)]">{repo.shortDescription[locale]}</p>

            {/* Playable Terminal */}
            <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d13] text-white shadow-inner">
              <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400/70" />
                  <span className="h-2 w-2 rounded-full bg-amber-400/70" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                  <span className="ml-2 font-mono text-[10px] text-white/45">{repo.platform}</span>
                </div>
                <button
                  type="button"
                  onClick={runSuite}
                  disabled={running}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
                >
                  {running ? <RotateCcw className="h-2.5 w-2.5 animate-spin" /> : <Play className="h-2.5 w-2.5" />}
                  <span>{locale === "tr" ? (running ? "Çalışıyor" : "Simüle Et") : running ? "Running" : "Run Demo"}</span>
                </button>
              </div>
              <div className="space-y-1 p-3.5 font-mono text-[11px] leading-relaxed">
                {repo.terminalLines.slice(0, visibleLines).map((line, lineIdx) => (
                  <div
                    key={lineIdx}
                    className={cn(
                      "whitespace-pre-wrap break-words",
                      line.startsWith("$")
                        ? "text-white"
                        : line.includes("✓") || line.includes("SUCCESS") || line.includes("PASS")
                          ? "text-emerald-400"
                          : "text-white/60"
                    )}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap gap-1.5">
              {repo.stack[locale].map((tech) => (
                <span key={tech} className="neu-inset rounded-full px-2.5 py-0.5 font-mono text-[10px] text-[var(--neu-muted)]">
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--neu-hairline)] pt-4">
              <a
                href={repo.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="neu-pressable inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[var(--neu-ink)]"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>{dict.work.openGithub}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {repo.liveUrl && (
                <a
                  href={repo.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-accent)] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{dict.work.openLivePortal}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </motion.article>
  );
}

export function SelectedWorkSection({ locale, dict, onSelectProject }: SelectedWorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<"all" | "ios" | "qa">("all");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || window.innerWidth < 1024 || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      const stages = gsap.utils.toArray<HTMLElement>(".device-parallax-stage");
      stages.forEach((stage) => {
        gsap.fromTo(
          stage,
          { y: 14 },
          {
            y: -14,
            ease: "none",
            scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: 1.1 },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [filter]);

  const filterTabs = [
    { id: "all" as const, label: locale === "tr" ? "Tümü (6)" : "All (6)" },
    { id: "ios" as const, label: "iOS (4)" },
    { id: "qa" as const, label: locale === "tr" ? "Otomasyon (2)" : "QA & Auto (2)" },
  ];

  return (
    <section id="work" ref={sectionRef} className="relative mx-auto max-w-7xl px-5 py-20 sm:px-10 sm:py-28">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[var(--neu-accent)] uppercase">
            {dict.work.eyebrow}
          </span>
          <h2 className="mt-3 text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--neu-ink)] sm:text-5xl">
            <SplitTextReveal as="span" text={dict.work.heading} inView />
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--neu-muted)] sm:text-lg">{dict.work.subheading}</p>
        </div>

        {/* Sculpted Filter Pills */}
        <div className="neu-inset inline-flex shrink-0 flex-nowrap items-center gap-1 self-start rounded-2xl p-1.5 sm:rounded-full">
          {filterTabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={cn(
                  "relative min-h-[38px] whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors sm:rounded-full sm:px-4",
                  active ? "text-[var(--neu-ink)]" : "text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="work-filter-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="neu-pill absolute inset-0 -z-10 rounded-full"
                  />
                )}
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {filter !== "qa" && (
        <>
          <div className="mt-12 mb-7 flex flex-col justify-between gap-2 border-b border-[var(--neu-hairline)] pb-4 sm:flex-row sm:items-end">
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-[var(--neu-accent)]" />
              <h3 className="text-lg font-semibold tracking-tight text-[var(--neu-ink)]">{dict.work.iosHeading}</h3>
            </div>
            <p className="font-mono text-xs text-[var(--neu-subtle)]">{dict.work.iosNote}</p>
          </div>
          <div className="space-y-10 sm:space-y-14">
            {iosProjects.map((project, index) => (
              <IosShowcaseCard
                key={project.id}
                project={project}
                index={index}
                locale={locale}
                dict={dict}
                onSelect={onSelectProject}
              />
            ))}
          </div>
        </>
      )}

      {filter !== "ios" && (
        <>
          <div className="mt-20 mb-7 flex flex-col justify-between gap-2 border-b border-[var(--neu-hairline)] pb-4 sm:flex-row sm:items-end">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-4 w-4 text-[var(--neu-accent)]" />
              <h3 className="text-lg font-semibold tracking-tight text-[var(--neu-ink)]">
                {dict.work.engineeringHeading}
              </h3>
            </div>
            <p className="font-mono text-xs text-[var(--neu-subtle)]">{dict.work.engineeringNote}</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {engineeringProjects.map((repo, idx) => (
              <EngineeringRunnerCard key={repo.id} repo={repo} locale={locale} dict={dict} idx={idx} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
