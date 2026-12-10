"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  X,
} from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { IosProject } from "@/lib/projects";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { cn } from "@/lib/utils";

interface ProjectDetailModalProps {
  project: IosProject | null;
  initialSlide?: number;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
}

export function ProjectDetailModal({
  project,
  initialSlide = 0,
  onClose,
  locale,
  dict,
}: ProjectDetailModalProps) {
  const [slide, setSlide] = useState(initialSlide);

  const totalSlides = project?.screenshots.length ?? 0;

  const goPrev = useCallback(() => {
    if (!totalSlides) return;
    setSlide((s) => (s - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(() => {
    if (!totalSlides) return;
    setSlide((s) => (s + 1) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, goPrev, goNext]);

  return (
    <GlassDialog
      open={Boolean(project)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <GlassDialogContent className="flex! max-h-[calc(100dvh-9.5rem)]! w-[min(56rem,calc(100vw-1.5rem))]! max-w-none! flex-col! gap-0! p-0!">
        {project && (
          <>
            {/* Fixed Glass Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3.5">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[var(--border-strong)]">
                  <Image
                    src={project.icon}
                    alt={project.name[locale]}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <GlassDialogTitle className="text-lg! leading-tight! font-semibold! sm:text-xl!">
                      {project.name[locale]}
                    </GlassDialogTitle>
                    <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--neu-accent)]">
                      v{project.version}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    {project.subtitle[locale]}
                  </p>
                </div>
              </div>

              <GlassDialogClose
                variant="quiet"
                aria-label={dict.work.modalClose}
                className="h-10! w-10! px-0! shrink-0!"
              >
                <X className="h-4 w-4" />
              </GlassDialogClose>
            </div>

            {/* Inner Scroll Container (keeps rounded GlassDialog outer edge spotless) */}
            <div className="subtle-scroll min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                {/* Left Gallery Column */}
                <div className="flex flex-col items-center md:col-span-5">
                  <div className="relative w-full max-w-[238px]">
                    <div className="relative rounded-[38px] border border-white/20 bg-gradient-to-b from-[#2A2C34] via-[#13141A] to-[#20222A] p-[5px] shadow-[0_24px_48px_rgba(0,0,0,0.38)]">
                      <div className="relative aspect-[600/1300] w-full overflow-hidden rounded-[33px] bg-[#08090C]">
                        <Image
                          src={project.screenshots[slide]}
                          alt={`${project.name[locale]} screen ${slide + 1}`}
                          fill
                          sizes="238px"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Screen Switch Controls */}
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      data-glass-pick=""
                      onClick={goPrev}
                      aria-label={dict.work.prevScreen}
                      className="press flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/70"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="font-mono text-xs text-[var(--muted-foreground)]">
                      {dict.work.screenCounter} {slide + 1} /{" "}
                      {project.screenshots.length}
                    </span>
                    <button
                      type="button"
                      data-glass-pick=""
                      onClick={goNext}
                      aria-label={dict.work.nextScreen}
                      className="press flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/70"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {project.screenshots.map((shot, idx) => (
                      <button
                        key={shot}
                        type="button"
                        onClick={() => setSlide(idx)}
                        aria-label={`${project.name[locale]} screen ${idx + 1}`}
                        className={cn(
                          "relative h-12 w-7 cursor-pointer overflow-hidden rounded-lg border transition-all",
                          idx === slide
                            ? "scale-110 border-[var(--neu-accent)] ring-2 ring-[var(--neu-accent)]/40"
                            : "border-[var(--border)] opacity-55 hover:opacity-100"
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
                    ))}
                  </div>
                </div>

                {/* Right Editorial Specs Column */}
                <div className="space-y-6 md:col-span-7">
                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--faint)]">
                      {dict.work.modalOverview}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)] sm:text-[15px]">
                      {project.longDescription[locale]}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--faint)]">
                      {dict.work.modalHighlights}
                    </h3>
                    <ul className="mt-3 space-y-2">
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
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--faint)]">
                      {dict.work.modalStack}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.stack[locale].map((tech) => (
                        <span
                          key={tech}
                          className="neu-chip rounded-full px-3 py-1 font-mono text-[11px] text-[var(--muted-foreground)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--faint)]">
                      {dict.work.modalSpecs}
                    </h3>
                    <dl className="mt-3 grid grid-cols-2 gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 p-4 text-xs sm:grid-cols-3">
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-[var(--faint)]">
                          {dict.work.roleLabel}
                        </dt>
                        <dd className="mt-1 font-medium text-[var(--foreground)]">
                          {project.role[locale]}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-[var(--faint)]">
                          {dict.work.platformLabel}
                        </dt>
                        <dd className="mt-1 font-medium text-[var(--foreground)]">
                          {project.platform}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-[var(--faint)]">
                          {dict.work.minOsLabel}
                        </dt>
                        <dd className="mt-1 font-mono font-medium text-[var(--foreground)]">
                          {project.minOs}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-[var(--faint)]">
                          {dict.work.releaseLabel}
                        </dt>
                        <dd className="mt-1 font-medium text-[var(--foreground)]">
                          {project.released[locale]}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-[var(--faint)]">
                          {dict.work.languagesLabel}
                        </dt>
                        <dd className="mt-1 font-mono font-medium text-[var(--foreground)]">
                          {project.languages.join(", ")}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* External Action Buttons (`data-glass-pick=""` lights dialog glass where tapped) */}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={project.appStoreUrl[locale]}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-glass-pick=""
                      className="press inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#007aff] px-6 text-sm font-semibold text-white shadow-sm"
                    >
                      <span>{dict.work.openAppStore}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    {project.portalUrl && (
                      <a
                        href={project.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-glass-pick=""
                        className="press inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/70 px-6 text-sm font-semibold text-[var(--foreground)]"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>{dict.work.openLivePortal}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </GlassDialogContent>
    </GlassDialog>
  );
}
