"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  GitBranch,
  Globe,
  Play,
  Smartphone,
  Terminal,
} from "lucide-react";
import { motion } from "motion/react";
import type { Dictionary, Locale } from "@/lib/i18n";
import {
  engineeringProjects,
  iosProjects,
  type EngineeringProject,
  type IosProject,
} from "@/lib/projects";
import { SpotlightCard } from "./ui/SpotlightCard";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import {
  GlassSearch,
  type GlassSearchLayer,
} from "@/components/liquid-glass/glass-search";
import { toast } from "@/components/liquid-glass/glass-toast";
import { cn } from "@/lib/utils";

interface SelectedWorkSectionProps {
  locale: Locale;
  dict: Dictionary;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
}

type WorkFilter = "all" | "ios" | "engineering";

function IosProjectCard({
  project,
  locale,
  dict,
  onSelectProject,
  reversed,
}: {
  project: IosProject;
  locale: Locale;
  dict: Dictionary;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
  reversed: boolean;
}) {
  const [activeScreenshot, setActiveScreenshot] = useState(0);

  return (
    <motion.article
      id={`project-${project.id}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="w-full"
    >
      {/* Structural SpotlightCard (`glass={false}`) so GlassButtons inside refract cleanly without double-glass-layering */}
      <SpotlightCard
        spotlightColor={project.accentGlow}
        className="p-5 sm:p-8 lg:p-11"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full opacity-45"
          style={{
            background: `radial-gradient(circle, ${project.accentGlow}, transparent 72%)`,
          }}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Info Column */}
          <div
            className={cn(
              "lg:col-span-6",
              reversed ? "lg:order-2" : "lg:order-1"
            )}
          >
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-semibold text-[var(--neu-accent)]">
                {project.index}
              </span>
              <span className="text-[var(--faint)]">/</span>
              <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--muted-foreground)] uppercase">
                {project.category[locale]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--foreground)] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[16px] border border-[var(--border-strong)] shadow-sm sm:h-16 sm:w-16">
                <Image
                  src={project.icon}
                  alt={project.name[locale]}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
                  {project.name[locale]}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[var(--muted-foreground)]">
                  {project.subtitle[locale]}
                </p>
              </div>
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[var(--muted-foreground)] sm:text-base">
              {project.shortDescription[locale]}
            </p>

            {/* Key Verified Features */}
            <ul className="mt-6 space-y-2.5">
              {project.highlights[locale].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-[var(--foreground)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--neu-accent)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Stack Tags */}
            <div className="mt-6 flex flex-wrap gap-2">
              {project.stack[locale].map((tech) => (
                <span
                  key={tech}
                  className="neu-chip rounded-full px-3 py-1 font-mono text-[11px] text-[var(--muted-foreground)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Metadata Strip */}
            <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--faint)] uppercase">
                  {dict.work.roleLabel}
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)]">
                  {project.role[locale].split("&")[0]}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--faint)] uppercase">
                  {dict.work.platformLabel}
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)]">
                  {project.platform}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--faint)] uppercase">
                  {dict.work.versionLabel}
                </dt>
                <dd className="mt-1 font-mono text-xs font-medium text-[var(--foreground)]">
                  v{project.version}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--faint)] uppercase">
                  {dict.work.releaseLabel}
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)]">
                  {project.released[locale]}
                </dd>
              </div>
            </dl>

            {/* Liquid Glass Action Controls (8px+ spacing, uniform `md` height) */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <GlassButton
                size="md"
                material="tinted"
                onClick={() => onSelectProject(project, activeScreenshot)}
                icon={<ArrowUpRight className="h-4 w-4" />}
                iconPosition="end"
                className="bg-[#007aff]! text-white!"
              >
                {dict.work.viewCaseStudy}
              </GlassButton>

              <GlassButton
                size="md"
                material="clear"
                asChild
                icon={<ExternalLink className="h-3.5 w-3.5" />}
                iconPosition="end"
              >
                <a
                  href={project.appStoreUrl[locale]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {dict.work.openAppStore}
                </a>
              </GlassButton>

              {project.portalUrl && (
                <GlassButton
                  size="md"
                  material="clear"
                  asChild
                  icon={<Globe className="h-3.5 w-3.5" />}
                  iconPosition="end"
                >
                  <a
                    href={project.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {dict.work.openLivePortal}
                  </a>
                </GlassButton>
              )}
            </div>
          </div>

          {/* Showcase Column */}
          <div
            className={cn(
              "flex flex-col items-center lg:col-span-6",
              reversed ? "lg:order-1" : "lg:order-2"
            )}
          >
            <div className="neu-inset relative flex w-full flex-col items-center justify-center rounded-[28px] px-5 py-7 sm:px-8 sm:py-9">
              <div className="relative flex w-full items-center justify-center gap-4 sm:gap-5">
                {/* Main Interactive Device */}
                <button
                  type="button"
                  onClick={() => onSelectProject(project, activeScreenshot)}
                  data-cursor="view"
                  aria-label={`${project.name[locale]} — ${dict.work.viewCaseStudy}`}
                  className="group relative w-[186px] cursor-pointer text-left focus:outline-none sm:w-[218px]"
                >
                  <div className="relative rounded-[36px] border border-white/20 bg-gradient-to-b from-[#2A2C34] via-[#13141A] to-[#20222A] p-[5px] shadow-[0_24px_48px_rgba(0,0,0,0.34)] transition-transform duration-500 group-hover:-translate-y-1.5">
                    <div className="relative aspect-[600/1300] w-full overflow-hidden rounded-[31px] bg-[#08090C]">
                      <Image
                        src={project.screenshots[activeScreenshot]}
                        alt={`${project.name[locale]} screen ${activeScreenshot + 1}`}
                        fill
                        sizes="(max-width: 640px) 186px, 218px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </button>

                {/* Secondary Depth Preview (Tablet & Desktop) */}
                {project.screenshots.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveScreenshot(
                        (activeScreenshot + 1) % project.screenshots.length
                      )
                    }
                    aria-label={dict.work.nextScreen}
                    className="hidden w-[138px] translate-y-4 cursor-pointer opacity-70 transition-all duration-500 hover:translate-y-2 hover:opacity-100 sm:block"
                  >
                    <div className="relative rounded-[26px] border border-white/15 bg-gradient-to-b from-[#262830] to-[#111218] p-[4px] shadow-[0_18px_36px_rgba(0,0,0,0.3)]">
                      <div className="relative aspect-[600/1300] w-full overflow-hidden rounded-[22px] bg-[#08090C]">
                        <Image
                          src={
                            project.screenshots[
                              (activeScreenshot + 1) %
                                project.screenshots.length
                            ]
                          }
                          alt={`${project.name[locale]} alternate screen`}
                          fill
                          sizes="138px"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </button>
                )}
              </div>

              {/* Thumbnail Strip */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {project.screenshots.map((shot, sIdx) => {
                  const isActive = sIdx === activeScreenshot;
                  return (
                    <button
                      key={shot}
                      type="button"
                      onClick={() => setActiveScreenshot(sIdx)}
                      aria-label={`${project.name[locale]} screen ${sIdx + 1}`}
                      className={cn(
                        "relative h-12 w-7 cursor-pointer overflow-hidden rounded-lg border transition-all duration-300",
                        isActive
                          ? "scale-110 border-[var(--neu-accent)] ring-2 ring-[var(--neu-accent)]/40"
                          : "border-[var(--border)] opacity-55 hover:opacity-95"
                      )}
                    >
                      <Image
                        src={shot}
                        alt=""
                        fill
                        sizes="28px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </motion.article>
  );
}

function EngineeringProjectCard({
  repo,
  locale,
  dict,
}: {
  repo: EngineeringProject;
  locale: Locale;
  dict: Dictionary;
}) {
  const [completedLines, setCompletedLines] = useState<number>(
    repo.terminalLines.length
  );

  const runLiveSuite = async () => {
    setCompletedLines(1);
    for (let step = 2; step <= repo.terminalLines.length; step++) {
      await new Promise((resolve) => window.setTimeout(resolve, 140));
      setCompletedLines(step);
    }
    toast.success(
      locale === "tr"
        ? `${repo.name} testleri başarıyla doğrulandı`
        : `${repo.name} suite passed with 0 failures`
    );
  };

  return (
    <motion.article
      id={`repo-${repo.id}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
    >
      <SpotlightCard
        spotlightColor={`${repo.accentHex}24`}
        className="flex h-full flex-col p-6 sm:p-7"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[var(--neu-accent)]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--muted-foreground)] uppercase">
              {repo.category[locale]}
            </span>
          </div>
          <span className="neu-chip rounded-full px-2.5 py-0.5 font-mono text-[11px] text-[var(--faint)]">
            {repo.year}
          </span>
        </div>

        <h3 className="text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
          {repo.name}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          {repo.shortDescription[locale]}
        </p>

        {/* Simulated CLI Output Panel */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017] p-4 font-mono text-[11px] leading-relaxed text-zinc-300 shadow-inner">
          {repo.terminalLines.slice(0, completedLines).map((line, i) => {
            const isSuccess =
              line.includes("SUCCESS") ||
              line.includes("PASS") ||
              line.startsWith("  ✓");
            const isCommand = line.startsWith("$");
            return (
              <div
                key={`${repo.id}-line-${i}`}
                className={cn(
                  "truncate",
                  isCommand && "font-semibold text-white",
                  isSuccess && "text-emerald-400"
                )}
              >
                {line}
              </div>
            );
          })}
        </div>

        <ul className="mt-5 space-y-2">
          {repo.highlights[locale].map((h) => (
            <li
              key={h}
              className="flex items-start gap-2 text-xs text-[var(--muted-foreground)]"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--neu-accent)]" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {repo.stack[locale].map((tech) => (
            <span
              key={tech}
              className="neu-chip rounded-full px-2.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Liquid Glass Action Controls (`gap-2.5`, uniform `md` height) */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <GlassActionButton
              size="md"
              material="clear"
              aria-label={
                locale === "tr"
                  ? `${repo.name} testlerini çalıştır`
                  : `Run ${repo.name} suite`
              }
              onAction={runLiveSuite}
              pendingLabel={locale === "tr" ? "Çalışıyor..." : "Running..."}
              successLabel={locale === "tr" ? "Başarılı" : "Passed"}
              resetAfter={2200}
              icon={<Play className="h-3.5 w-3.5" />}
            >
              {locale === "tr" ? "Testi Çalıştır" : "Run Suite"}
            </GlassActionButton>

            <GlassButton
              size="md"
              material="clear"
              asChild
              icon={<GitBranch className="h-3.5 w-3.5" />}
            >
              <a
                href={repo.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {dict.work.openGithub}
              </a>
            </GlassButton>
          </div>
          <span className="font-mono text-[11px] text-[var(--faint)]">
            {repo.platform}
          </span>
        </div>
      </SpotlightCard>
    </motion.article>
  );
}

export function SelectedWorkSection({
  locale,
  dict,
  onSelectProject,
}: SelectedWorkSectionProps) {
  const [filter, setFilter] = useState<WorkFilter>("all");

  const searchLayers: GlassSearchLayer[] = [
    {
      value: "ios",
      label: locale === "tr" ? "iOS Uygulamalar" : "iOS Apps",
      icon: <Smartphone className="h-4 w-4" />,
      items: iosProjects.map((app) => ({
        value: app.id,
        label: app.name[locale],
        description: app.subtitle[locale],
        keywords: [...app.stack[locale], app.category[locale]],
      })),
    },
    {
      value: "qa",
      label: locale === "tr" ? "QA & Otomasyon" : "Engineering & QA",
      icon: <Code2 className="h-4 w-4" />,
      items: engineeringProjects.map((repo) => ({
        value: repo.id,
        label: repo.name,
        description: repo.category[locale],
        keywords: repo.stack[locale],
      })),
    },
  ];

  const showIos = filter === "all" || filter === "ios";
  const showEngineering = filter === "all" || filter === "engineering";

  return (
    <section id="work" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-3xl"
        >
          <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[var(--neu-accent)] uppercase">
            <Cpu className="h-3.5 w-3.5" />
            <span>{dict.work.eyebrow}</span>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl">
            {dict.work.heading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            {dict.work.subheading}
          </p>
        </motion.div>

        {/* Interactive Liquid Glass Filter & Multi-Layer Bud Search */}
        <div className="mb-12 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <GlassTabs<WorkFilter>
            size="md"
            aria-label={
              locale === "tr" ? "Proje kategorisi filtrele" : "Filter projects"
            }
            value={filter}
            onValueChange={setFilter}
            options={[
              {
                value: "all",
                label: locale === "tr" ? "Tümü" : "All",
              },
              {
                value: "ios",
                label: locale === "tr" ? "iOS (4)" : "iOS (4)",
              },
              {
                value: "engineering",
                label: locale === "tr" ? "QA & Otomasyon (2)" : "QA & JVM (2)",
              },
            ]}
          />

          <div className="relative z-30 w-full sm:w-80">
            <GlassSearch
              tempo="quick"
              layers={searchLayers}
              label={
                locale === "tr"
                  ? "Projeler arasında ara"
                  : "Search portfolio work"
              }
              placeholder={
                locale === "tr" ? "TRIVELO, Fovex..." : "Search TRIVELO, Fovex..."
              }
              empty={
                locale === "tr" ? "Sonuç bulunamadı." : "No matching project."
              }
              onAction={(item, layer) => {
                if (layer.value === "ios") {
                  const found = iosProjects.find((p) => p.id === item.value);
                  if (found) onSelectProject(found, 0);
                } else {
                  setFilter("all");
                  const el = document.getElementById(`repo-${item.value}`);
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                }
              }}
            />
          </div>
        </div>

        {/* App Store Flagship Releases */}
        {showIos && (
          <>
            <div className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                {dict.work.iosHeading}
              </h3>
              <p className="text-xs text-[var(--muted-foreground)]">
                {dict.work.iosNote}
              </p>
            </div>

            <div className="space-y-8 sm:space-y-10">
              {iosProjects.map((project, index) => (
                <IosProjectCard
                  key={project.id}
                  project={project}
                  locale={locale}
                  dict={dict}
                  onSelectProject={onSelectProject}
                  reversed={index % 2 === 1}
                />
              ))}
            </div>
          </>
        )}

        {/* Engineering & QA Systems */}
        {showEngineering && (
          <div className={cn(showIos ? "mt-20 sm:mt-24" : "mt-4")}>
            <div className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                {dict.work.engineeringHeading}
              </h3>
              <p className="text-xs text-[var(--muted-foreground)]">
                {dict.work.engineeringNote}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {engineeringProjects.map((repo) => (
                <EngineeringProjectCard
                  key={repo.id}
                  repo={repo}
                  locale={locale}
                  dict={dict}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
