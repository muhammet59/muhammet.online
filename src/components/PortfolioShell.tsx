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
import { SquishyBackdropSurface } from "./squishy/SquishyBackdropSurface";
import { SquishyDomPhysics } from "./squishy/SquishyDomPhysics";
import { SquishyTransitionOverlay } from "./squishy/SquishyTransitionOverlay";
import { useSiteTheme } from "./SiteThemeProvider";

interface PortfolioShellProps {
  locale: Locale;
  dict: Dictionary;
}

export function PortfolioShell({ locale, dict }: PortfolioShellProps) {
  const { world } = useSiteTheme();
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
      <div className="relative min-h-screen bg-[var(--neu-bg)] text-[var(--neu-ink)] transition-colors duration-500">
        <div
          aria-hidden="true"
          className="bg-grain pointer-events-none fixed inset-0 z-[70] opacity-[0.025] mix-blend-overlay"
        />

        {/* Atmospheric Liquid Silicone Backdrop in Squishy World */}
        {world === "squishy" && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          >
            <div
              className="absolute -top-40 -left-24 h-[520px] w-[520px] rounded-full opacity-35 blur-[120px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(255, 79, 139, 0.55), rgba(168, 85, 247, 0.25) 60%, transparent)",
              }}
            />
            <div
              className="absolute top-1/3 -right-24 h-[560px] w-[560px] rounded-full opacity-30 blur-[130px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(45, 212, 191, 0.45), rgba(56, 189, 248, 0.2) 60%, transparent)",
              }}
            />
            <div
              className="absolute bottom-0 left-1/3 h-[440px] w-[440px] rounded-full opacity-25 blur-[120px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(168, 85, 247, 0.5), rgba(244, 114, 182, 0.2) 60%, transparent)",
              }}
            />
          </div>
        )}

        <SquishyBackdropSurface />
        <SquishyDomPhysics />
        <SquishyTransitionOverlay />
        <ScrollProgress />
        <Navbar locale={locale} dict={dict} />

        <CommandPalette
          locale={locale}
          dict={dict}
          onSelectProject={(project, initialSlide = 0) => setSelectedModal({ project, initialSlide })}
        />

        <main className="relative z-10">
          <HeroSection
            locale={locale}
            dict={dict}
            onSelectProject={(project, initialSlide = 0) => setSelectedModal({ project, initialSlide })}
          />
          <ManifestoMarquee items={dict.marquee} />
          <SelectedWorkSection
            locale={locale}
            dict={dict}
            onSelectProject={(project, initialSlide = 0) => setSelectedModal({ project, initialSlide })}
          />
          <SkillsSection dict={dict} />
          <AboutSection dict={dict} />
          <ExperienceSection dict={dict} />
          <ContactSection dict={dict} />
        </main>

        <Footer locale={locale} dict={dict} />
        <MobileDock dict={dict} />

        <ProjectDetailModal
          key={selectedModal ? `${selectedModal.project.id}-${selectedModal.initialSlide}` : "closed"}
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
