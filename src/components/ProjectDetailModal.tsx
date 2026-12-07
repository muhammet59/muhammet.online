"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, Globe, X } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { IosProject } from "@/lib/projects";
import { IPhoneMockup } from "./IPhoneMockup";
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
  const [activeSlide, setActiveSlide] = useState(initialSlide);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = project?.screenshots.length ?? 0;
  const goPrev = () => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  const goNext = () => setActiveSlide((prev) => (prev + 1) % totalSlides);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
      if (e.key === "ArrowRight") setActiveSlide((prev) => (prev + 1) % totalSlides);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, totalSlides]);

  if (!project) return null;

  return (
    <Dialog.Root open={Boolean(project)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-lg" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "neu-card fixed z-[90] overflow-y-auto focus:outline-none",
            // Native mobile bottom sheet on small screens, centered sculpted card on sm+
            "inset-x-0 bottom-0 max-h-[90svh] rounded-t-[32px] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]",
            "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-5xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[32px] sm:p-8 lg:p-10"
          )}
        >
          {/* Mobile Sheet Grabber */}
          <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[var(--neu-hairline)] sm:hidden" />

          <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[var(--neu-hairline)] pb-5">
            <div className="flex items-center gap-4">
              <div className="neu-pill relative h-14 w-14 shrink-0 overflow-hidden rounded-[15px]">
                <Image src={project.icon} alt={`${project.name[locale]} app icon`} fill sizes="56px" className="object-cover" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog.Title className="text-2xl font-bold tracking-tight text-[var(--neu-ink)] sm:text-3xl">
                    {project.name[locale]}
                  </Dialog.Title>
                  <span
                    className="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      borderColor: `${project.accentHex}55`,
                      color: project.accentHex,
                      backgroundColor: `${project.accentHex}16`,
                    }}
                  >
                    v{project.version}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-[var(--neu-muted)]">{project.subtitle[locale]}</p>
              </div>
            </div>

            <Dialog.Close
              aria-label={dict.work.modalClose}
              className="neu-pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--neu-ink)]"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="relative z-10 mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Swipeable Left Device Gallery */}
            <div
              onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(dx) < 36) return;
                if (dx < 0) goNext();
                else goPrev();
              }}
              className="flex flex-col items-center lg:col-span-5"
            >
              <IPhoneMockup
                src={project.screenshots[activeSlide]}
                alt={`${project.name[locale]} ${dict.work.screenCounter} ${activeSlide + 1}`}
                accentHex={project.accentHex}
                interactiveTilt={false}
              />

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={dict.work.prevScreen}
                  className="neu-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--neu-ink)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="neu-inset flex items-center gap-1.5 rounded-full px-3 py-2">
                  {project.screenshots.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`${dict.work.screenCounter} ${idx + 1}`}
                      className={cn(
                        "h-2 rounded-full transition-all duration-300",
                        idx === activeSlide ? "w-6 bg-[var(--neu-accent)]" : "w-2 bg-[var(--neu-subtle)]/40"
                      )}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label={dict.work.nextScreen}
                  className="neu-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--neu-ink)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Specs */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-7">
              <div className="space-y-5">
                <div>
                  <h3 className="font-mono text-[11px] tracking-[0.18em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.modalOverview}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--neu-muted)] sm:text-base">
                    {project.longDescription[locale]}
                  </p>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] tracking-[0.18em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.modalHighlights}
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {project.highlights[locale].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--neu-ink)]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: project.accentHex }} />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] tracking-[0.18em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.modalStack}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {project.stack[locale].map((tech) => (
                      <span key={tech} className="neu-inset rounded-full px-3 py-1 font-mono text-xs text-[var(--neu-muted)]">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] tracking-[0.18em] text-[var(--neu-subtle)] uppercase">
                    {dict.work.modalSpecs}
                  </h3>
                  <dl className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="neu-inset rounded-2xl p-3">
                      <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.platformLabel}</dt>
                      <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">{project.platform}</dd>
                    </div>
                    <div className="neu-inset rounded-2xl p-3">
                      <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.minOsLabel}</dt>
                      <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">{project.minOs}</dd>
                    </div>
                    <div className="neu-inset rounded-2xl p-3">
                      <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.releaseLabel}</dt>
                      <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">{project.released[locale]}</dd>
                    </div>
                    <div className="neu-inset rounded-2xl p-3">
                      <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.languagesLabel}</dt>
                      <dd className="mt-1 text-xs font-semibold text-[var(--neu-ink)]">{project.languages.join(" · ")}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[var(--neu-hairline)] pt-5">
                <a
                  href={project.appStoreUrl[locale]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--neu-btn-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--neu-btn-primary-ink)] shadow-md"
                >
                  <span>{dict.work.openAppStore}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                {project.portalUrl && (
                  <a
                    href={project.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neu-pressable inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[var(--neu-ink)]"
                  >
                    <Globe className="h-4 w-4 text-[var(--neu-accent)]" />
                    <span>{dict.work.openLivePortal}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
