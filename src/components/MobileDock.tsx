"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Briefcase, Cpu, Layers, Mail, User } from "lucide-react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import type { Dictionary } from "@/lib/i18n";
import { useSiteTheme } from "./SiteThemeProvider";
import { cn } from "@/lib/utils";

interface MobileDockProps {
  dict: Dictionary;
}

const DOCK_IDS = ["work", "skills", "about", "experience", "contact"] as const;

export function MobileDock({ dict }: MobileDockProps) {
  const { world, activeMaterial } = useSiteTheme();
  const [active, setActive] = useState<string>("work");

  useEffect(() => {
    const sections = DOCK_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (top?.target.id) setActive(top.target.id);
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: [0.1, 0.35] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const items = [
    { id: "work", label: dict.nav.work, icon: Layers },
    { id: "skills", label: dict.nav.skills, icon: Cpu },
    { id: "about", label: dict.nav.about, icon: User },
    { id: "experience", label: dict.nav.experience, icon: Briefcase },
    { id: "contact", label: dict.nav.contact, icon: Mail },
  ];

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <nav
        aria-label={dict.nav.mobileNavLabel}
        className="neu-card pointer-events-auto flex w-full max-w-md items-center justify-around rounded-full px-2 py-1.5 backdrop-blur-md"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => {
                setActive(item.id);
                if (world === "squishy") {
                  void squishyAudio.unlock();
                  squishyAudio.triggerUiSquish(activeMaterial, 0.35);
                }
              }}
              className={cn(
                "relative flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-semibold transition-transform active:scale-95",
                isActive ? "text-[var(--neu-ink)]" : "text-[var(--neu-muted)]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-dock-inset"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="neu-inset absolute inset-0 -z-10 rounded-full"
                />
              )}
              <Icon className={cn("h-4 w-4", isActive && "text-[var(--neu-accent)]")} />
              <span className="truncate max-w-[56px]">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
