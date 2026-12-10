"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { useSiteTheme } from "./SiteThemeProvider";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { cn } from "@/lib/utils";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

const NAV_IDS = ["work", "skills", "about", "experience", "contact"] as const;
type NavId = (typeof NAV_IDS)[number];

export function Navbar({ locale, dict }: NavbarProps) {
  const { theme, toggleTheme, setCommandOpen } = useSiteTheme();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<NavId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: NavId; label: string; href: string }[] = [
    { id: "work", label: dict.nav.work, href: "#work" },
    { id: "skills", label: dict.nav.skills, href: "#skills" },
    { id: "about", label: dict.nav.about, href: "#about" },
    { id: "experience", label: dict.nav.experience, href: "#experience" },
    { id: "contact", label: dict.nav.contact, href: "#contact" },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 64;
      if (nearBottom) {
        setActiveSection("contact");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_IDS.map((id) => document.getElementById(id)).filter(
      Boolean
    ) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as NavId);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const targetLocaleHref = locale === "en" ? "/tr" : "/";

  const handleSelectNav = (id: NavId) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[var(--neu-btn-primary-bg)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--neu-btn-primary-ink)]"
      >
        {dict.nav.skipToContent}
      </a>

      <header
        data-sweep-above=""
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4"
      >
        <motion.nav
          aria-label={dict.nav.primaryNavLabel}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border px-3 py-1.5 backdrop-blur-xl transition-colors duration-200 sm:gap-3 sm:px-4",
            scrolled
              ? "border-[var(--border-strong)] bg-[var(--surface)]/92 shadow-[0_14px_38px_rgba(15,23,42,0.1)] dark:bg-[#0e121c]/92 dark:shadow-[0_18px_46px_rgba(0,0,0,0.55)]"
              : "border-[var(--border)] bg-[var(--surface)]/82 shadow-[0_6px_22px_rgba(15,23,42,0.06)] dark:bg-[#0e121c]/82"
          )}
        >
          {/* Wordmark */}
          <a
            href="#top"
            className="inline-flex min-h-[40px] shrink-0 items-center pl-2 text-sm font-bold tracking-[0.14em] text-[var(--foreground)] transition-opacity hover:opacity-80"
          >
            <span>MUHAMMET</span>
            <span className="text-[var(--neu-accent)]">.</span>
          </a>

          {/* Center Draggable Liquid Glass Navigation Lens (Desktop) */}
          <div className="hidden md:flex">
            <GlassTabs<NavId>
              size="md"
              aria-label={dict.nav.primaryNavLabel}
              value={activeSection}
              onValueChange={handleSelectNav}
              options={navItems.map((item) => ({
                value: item.id,
                label: item.label,
              }))}
            />
          </div>

          {/* Desktop Action Controls (8px gap, uniform 40px `md` row height) */}
          <div className="hidden items-center gap-2 md:flex">
            <GlassButton
              size="md"
              material="clear"
              onClick={() => setCommandOpen(true)}
              aria-label={
                locale === "tr" ? "Komut aramasını aç" : "Open command search"
              }
              icon={<Search className="h-3.5 w-3.5" />}
              className="font-mono text-xs"
            >
              Search
            </GlassButton>

            <GlassTabs<Locale>
              size="md"
              aria-label={dict.nav.switchLanguageLabel}
              value={locale}
              onValueChange={(nextLocale) => {
                if (nextLocale !== locale) {
                  router.push(nextLocale === "tr" ? "/tr" : "/");
                }
              }}
              options={[
                { value: "en", label: "EN" },
                { value: "tr", label: "TR" },
              ]}
            />

            <GlassButton
              size="md"
              material="clear"
              onClick={(e) => toggleTheme(e.currentTarget)}
              aria-label={
                locale === "tr"
                  ? theme === "light"
                    ? "Koyu Liquid Glass temaya geç"
                    : "Açık Liquid Glass temaya geç"
                  : theme === "light"
                    ? "Switch to Dark Liquid Glass"
                    : "Switch to Light Liquid Glass"
              }
              icon={
                theme === "light" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-400" />
                )
              }
            />
          </div>

          {/* Mobile Controls (Fits comfortably inside 390px viewport with 8px gaps) */}
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <GlassButton
              size="md"
              material="clear"
              asChild
              aria-label={dict.nav.switchLanguageLabel}
              className="px-3.5!"
            >
              <Link href={targetLocaleHref}>{locale === "en" ? "TR" : "EN"}</Link>
            </GlassButton>

            <GlassButton
              size="md"
              material="clear"
              onClick={(e) => toggleTheme(e.currentTarget)}
              aria-label={
                locale === "tr" ? "Tema değiştir" : "Toggle color theme"
              }
              className="px-3!"
              icon={
                theme === "light" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-400" />
                )
              }
            />

            <GlassButton
              size="md"
              material="clear"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={mobileOpen}
              className="px-3!"
              icon={
                mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )
              }
            />
          </div>
        </motion.nav>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileOpen && (
          <div className="neu-modal mx-auto mt-2.5 max-w-6xl rounded-[28px] p-4 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      setMobileOpen(false);
                      setActiveSection(item.id);
                    }}
                    className={cn(
                      "press flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[var(--neu-accent-soft)] font-semibold text-[var(--foreground)]"
                        : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]/60 hover:text-[var(--foreground)]"
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-60">
                      #{item.id}
                    </span>
                  </a>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCommandOpen(true);
                }}
                className="press mt-1 flex min-h-[46px] items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 px-4 text-sm font-medium text-[var(--foreground)]"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-[var(--neu-accent)]" />
                  <span>
                    {locale === "tr" ? "Komut Paleti & Ara" : "Command Search"}
                  </span>
                </span>
                <span className="font-mono text-[10px] opacity-60">⌘K</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
