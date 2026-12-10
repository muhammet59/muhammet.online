"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { IosProject } from "@/lib/projects";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { ManifestoMarquee } from "./ManifestoMarquee";
import { SelectedWorkSection } from "./SelectedWorkSection";
import { SkillsSection } from "./SkillsSection";
import { AboutSection } from "./AboutSection";
import { ExperienceSection } from "./ExperienceSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { ProjectDetailModal } from "./ProjectDetailModal";
import { CommandPalette } from "./CommandPalette";
import { MobileDock } from "./MobileDock";
import { ScrollProgress } from "./ui/ScrollProgress";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

interface PortfolioShellProps {
  locale: Locale;
  dict: Dictionary;
}

export function PortfolioShell({ locale, dict }: PortfolioShellProps) {
  const [selectedModal, setSelectedModal] = useState<{
    project: IosProject;
    initialSlide: number;
  } | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem("muhammet-locale", locale);
    } catch {
      // ignore
    }
  }, [locale]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
        {/*
          Clean Apple-inspired ambient backdrop: soft atmospheric washes without any grid/Jarvis patterns
          so Liquid Glass refracts natural tonal depth while keeping the canvas minimalist.
        */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div
            className="absolute -left-32 -top-28 h-[520px] w-[520px] rounded-full opacity-35 dark:opacity-25"
            style={{
              background:
                "radial-gradient(circle at 40% 40%, rgba(56, 189, 248, 0.24), transparent 70%)",
            }}
          />
          <div
            className="absolute -right-24 top-20 h-[460px] w-[460px] rounded-full opacity-30 dark:opacity-20"
            style={{
              background:
                "radial-gradient(circle at 60% 42%, rgba(99, 102, 241, 0.2), transparent 70%)",
            }}
          />
          <div
            className="absolute bottom-[-140px] left-1/3 h-[420px] w-[520px] rounded-full opacity-25 dark:opacity-18"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(14, 165, 233, 0.16), transparent 72%)",
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="bg-grain pointer-events-none fixed inset-0 z-[70] opacity-[0.025] mix-blend-overlay"
        />

        <ScrollProgress />
        <Navbar locale={locale} dict={dict} />

        <CommandPalette
          locale={locale}
          dict={dict}
          onSelectProject={(project, initialSlide = 0) =>
            setSelectedModal({ project, initialSlide })
          }
        />

        <main id="main-content" className="relative z-10">
          <HeroSection
            locale={locale}
            dict={dict}
            onSelectProject={(project, initialSlide = 0) =>
              setSelectedModal({ project, initialSlide })
            }
          />
          <ManifestoMarquee items={dict.marquee} />
          <SelectedWorkSection
            locale={locale}
            dict={dict}
            onSelectProject={(project, initialSlide = 0) =>
              setSelectedModal({ project, initialSlide })
            }
          />
          <SkillsSection locale={locale} dict={dict} />
          <AboutSection locale={locale} dict={dict} />
          <ExperienceSection locale={locale} dict={dict} />
          <ContactSection locale={locale} dict={dict} />
        </main>

        <Footer locale={locale} dict={dict} />
        <MobileDock dict={dict} />
        <GlassToaster side="bottom" align="end" offset={20} />

        <ProjectDetailModal
          key={
            selectedModal
              ? `${selectedModal.project.id}-${selectedModal.initialSlide}`
              : "closed"
          }
          project={selectedModal?.project ?? null}
          initialSlide={selectedModal?.initialSlide ?? 0}
          onClose={() => setSelectedModal(null)}
          locale={locale}
          dict={dict}
        />
      </div>
    </MotionConfig>
  );
}
