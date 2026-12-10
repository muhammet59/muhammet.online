"use client";

import { useEffect, useState } from "react";
import { Briefcase, Cpu, Layers, Mail, User } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "@/components/liquid-glass/glass-button-group";
import { cn } from "@/lib/utils";

interface MobileDockProps {
  dict: Dictionary;
}

const DOCK_IDS = ["work", "skills", "about", "experience", "contact"] as const;

export function MobileDock({ dict }: MobileDockProps) {
  const [active, setActive] = useState<string>("work");

  useEffect(() => {
    const sections = DOCK_IDS.map((id) => document.getElementById(id)).filter(
      Boolean
    ) as HTMLElement[];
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

  const jump = (id: string) => {
    setActive(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="pointer-events-auto">
        <GlassButtonGroup
          size="lg"
          material="clear"
          aria-label={dict.nav.mobileNavLabel}
          className="max-w-[calc(100vw-24px)]"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <GlassButtonGroupItem
                key={item.id}
                reveal={item.label}
                aria-label={item.label}
                onClick={() => jump(item.id)}
                className={cn(
                  isActive ? "[--glass-open:1] text-[var(--neu-accent)]" : ""
                )}
              >
                <Icon className="h-4 w-4" />
              </GlassButtonGroupItem>
            );
          })}
        </GlassButtonGroup>
      </div>
    </div>
  );
}
