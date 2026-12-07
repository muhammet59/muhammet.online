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
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-slate-950/45 backdrop-blur-md" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "neu-modal fixed z-[90] flex flex-col overflow-hidden focus:outline-none",
            // Native mobile bottom sheet on small screens, centered elevated card on sm+
            "inset-x-0 bottom-0 max-h-[88svh] rounded-t-[28px]",
            "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-4xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]"
          )}
        >
          {/* Mobile Sheet Grabber */}
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-[var(--neu-hairline)] sm:hidden" />

          {/* Clean Fixed Header */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--neu-hairline)] px-5 py-4 sm:px-7 sm:py-5">
            <div className="flex items-center gap-3.5">
              <div className="neu-chip relative h-12 w-12 shrink-0 overflow-hidden rounded-[13px]">
                <Image src={project.icon} alt={`${project.name[locale]} app icon`} fill sizes="48px" className="object-cover" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog.Title className="text-xl font-bold tracking-tight text-[var(--neu-ink)] sm:text-2xl">
                    {project.name[locale]}
                  </Dialog.Title>
                  <span
                    className="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      borderColor: `${project.accentHex}55`,
                      color: project.accentHex,
                      backgroundColor: `${project.accentHex}14`,
                    }}
                  >
                    v{project.version}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--neu-muted)] sm:text-sm">{project.subtitle[locale]}</p>
              </div>
            </div>

            <Dialog.Close
              aria-label={dict.work.modalClose}
              className="neu-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--neu-ink)]"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {/* Scrollable Body Kept Safely Inside Rounded Frame */}
          <div className="subtle-scroll overflow-y-auto overscroll-contain p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7">
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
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

                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label={dict.work.prevScreen}
                    className="neu-pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--neu-ink)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="neu-chip flex items-center gap-1.5 rounded-full px-3 py-1.5">
                    {project.screenshots.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`${dict.work.screenCounter} ${idx + 1}`}
                        className={cn(
                          "h-1.5 rounded-full transition-all duration-300",
                          idx === activeSlide ? "w-5 bg-[var(--neu-accent)]" : "w-1.5 bg-[var(--neu-subtle)]/40"
                        )}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={goNext}
                    aria-label={dict.work.nextScreen}
                    className="neu-pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--neu-ink)]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Right Specs */}
              <div className="flex flex-col justify-between gap-5 lg:col-span-7">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
                      {dict.work.modalOverview}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--neu-muted)]">
                      {project.longDescription[locale]}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
                      {dict.work.modalHighlights}
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      {project.highlights[locale].map((point) => (
                        <li key={point} className="flex items-start gap-2 text-[13px] leading-snug text-[var(--neu-ink)]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: project.accentHex }} />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
                      {dict.work.modalStack}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {project.stack[locale].map((tech) => (
                        <span key={tech} className="neu-chip rounded-full px-2.5 py-1 font-mono text-[11px] text-[var(--neu-muted)]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
                      {dict.work.modalSpecs}
                    </h3>
                    <dl className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <div className="neu-chip rounded-xl p-2.5">
                        <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.platformLabel}</dt>
                        <dd className="mt-0.5 text-xs font-semibold text-[var(--neu-ink)]">{project.platform}</dd>
                      </div>
                      <div className="neu-chip rounded-xl p-2.5">
                        <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.minOsLabel}</dt>
                        <dd className="mt-0.5 text-xs font-semibold text-[var(--neu-ink)]">{project.minOs}</dd>
                      </div>
                      <div className="neu-chip rounded-xl p-2.5">
                        <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.releaseLabel}</dt>
                        <dd className="mt-0.5 text-xs font-semibold text-[var(--neu-ink)]">{project.released[locale]}</dd>
                      </div>
                      <div className="neu-chip rounded-xl p-2.5">
                        <dt className="font-mono text-[10px] text-[var(--neu-subtle)] uppercase">{dict.work.languagesLabel}</dt>
                        <dd className="mt-0.5 text-xs font-semibold text-[var(--neu-ink)]">{project.languages.join(" · ")}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-[var(--neu-hairline)] pt-4">
                  <a
                    href={project.appStoreUrl[locale]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--neu-btn-primary-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--neu-btn-primary-ink)] shadow-sm transition-opacity hover:opacity-90 sm:text-sm"
                  >
                    <span>{dict.work.openAppStore}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>

                  {project.portalUrl && (
                    <a
                      href={project.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neu-pressable inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-[var(--neu-ink)] sm:text-sm"
                    >
                      <Globe className="h-4 w-4 text-[var(--neu-accent)]" />
                      <span>{dict.work.openLivePortal}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
