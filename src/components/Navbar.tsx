"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Menu, Moon, Search, Sun, Volume2, VolumeX, X } from "lucide-react";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import type { Dictionary, Locale } from "@/lib/i18n";
import { SquishyNavOrb } from "./squishy/SquishyNavOrb";
import { useSiteTheme } from "./SiteThemeProvider";
import { cn } from "@/lib/utils";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

const NAV_IDS = ["work", "skills", "about", "experience", "contact"] as const;

export function Navbar({ locale, dict }: NavbarProps) {
  const {
    theme,
    toggleTheme,
    world,
    exitSquishyWorld,
    audioSettings,
    updateAudioSettings,
    setCommandOpen,
  } = useSiteTheme();
  const isSquishy = world === "squishy";
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: "work", label: dict.nav.work, href: "#work" },
    { id: "skills", label: dict.nav.skills, href: "#skills" },
    { id: "about", label: dict.nav.about, href: "#about" },
    { id: "experience", label: dict.nav.experience, href: "#experience" },
    { id: "contact", label: dict.nav.contact, href: "#contact" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const targetLocaleHref = locale === "en" ? "/tr" : "/";

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[var(--neu-btn-primary-bg)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--neu-btn-primary-ink)]"
      >
        {dict.nav.skipToContent}
      </a>

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
        <motion.nav
          aria-label={dict.nav.primaryNavLabel}
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2 transition-all duration-300 sm:px-6",
            scrolled ? "neu-card" : "neu-pill"
          )}
        >
          {/* Wordmark */}
          <a
            href="#top"
            className="inline-flex min-h-[40px] items-center text-sm font-bold tracking-[0.14em] text-[var(--neu-ink)] transition-opacity hover:opacity-80"
          >
            <span>MUHAMMET</span>
            <span className="text-[var(--neu-accent)]">.</span>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-300",
                    isActive ? "text-[var(--neu-ink)] font-semibold" : "text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="neu-inset absolute inset-0 -z-10 rounded-full"
                    />
                  )}
                  {item.label}
                </a>
              );
            })}

            <span aria-hidden="true" className="mx-1.5 h-4 w-px bg-[var(--neu-hairline)]" />

            {/* Command Search */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label={locale === "tr" ? "Komut aramasını aç" : "Open command search"}
              className="neu-pressable inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
            >
              <Search className="h-3 w-3" />
              <span>⌘K</span>
            </button>

            {isSquishy ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const next = !audioSettings.enabled;
                    if (next) void squishyAudio.unlock();
                    updateAudioSettings({ enabled: next });
                  }}
                  aria-label={locale === "tr" ? "Sesi aç veya kapat" : "Toggle Squishy sound"}
                  className="neu-pressable inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--neu-ink)]"
                >
                  {audioSettings.enabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#7ef9e2]" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={exitSquishyWorld}
                  className="neu-pressable inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-semibold text-[#7ef9e2]"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>{locale === "tr" ? "Orijinal" : "Original"}</span>
                </button>
              </>
            ) : (
              <>
                <SquishyNavOrb locale={locale} sizeClass="h-9 w-9" />
                <button
                  type="button"
                  onClick={toggleTheme}
                aria-label={
                  locale === "tr"
                    ? theme === "clay"
                      ? "Obsidian Koyu temaya geç"
                      : "Soft Clay açık temaya geç"
                    : theme === "clay"
                      ? "Switch to Obsidian Dark"
                      : "Switch to Soft Clay"
                }
                className="neu-pressable inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--neu-ink)]"
              >
                {theme === "clay" ? (
                  <Moon className="h-3.5 w-3.5 text-[var(--neu-ink)]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                )}
              </button>
              </>
            )}

            {/* EN / TR Switcher */}
            <div
              role="group"
              aria-label={dict.nav.switchLanguageLabel}
              className="neu-inset inline-flex items-center rounded-full p-0.5 font-mono text-[11px]"
            >
              <Link
                href="/"
                hrefLang="en"
                className={cn(
                  "rounded-full px-2.5 py-1 transition-all duration-300",
                  locale === "en"
                    ? "bg-[var(--neu-btn-primary-bg)] font-semibold text-[var(--neu-btn-primary-ink)]"
                    : "text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
                )}
              >
                EN
              </Link>
              <Link
                href="/tr"
                hrefLang="tr"
                className={cn(
                  "rounded-full px-2.5 py-1 transition-all duration-300",
                  locale === "tr"
                    ? "bg-[var(--neu-btn-primary-bg)] font-semibold text-[var(--neu-btn-primary-ink)]"
                    : "text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
                )}
              >
                TR
              </Link>
            </div>
          </div>

          {/* Mobile Top Bar Controls (Minimum 44px touch targets!) */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label={locale === "tr" ? "Ara" : "Search"}
              className="neu-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--neu-ink)]"
            >
              <Search className="h-4 w-4" />
            </button>

            {isSquishy ? (
              <button
                type="button"
                onClick={exitSquishyWorld}
                aria-label={locale === "tr" ? "Orijinal temaya dön" : "Return to Original theme"}
                className="neu-pressable inline-flex h-10 items-center gap-1 rounded-full px-3 font-mono text-[11px] font-semibold text-[#7ef9e2]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{locale === "tr" ? "Çıkış" : "Exit"}</span>
              </button>
            ) : (
              <>
                <SquishyNavOrb locale={locale} sizeClass="h-9 w-9" />
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={locale === "tr" ? "Temayı değiştir" : "Toggle theme"}
                  className="neu-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--neu-ink)]"
                >
                  {theme === "clay" ? (
                    <Moon className="h-4 w-4 text-[var(--neu-ink)]" />
                  ) : (
                    <Sun className="h-4 w-4 text-amber-300" />
                  )}
                </button>
              </>
            )}

            <Link
              href={targetLocaleHref}
              hrefLang={locale === "en" ? "tr" : "en"}
              aria-label={dict.nav.switchLanguageLabel}
              className="neu-pressable inline-flex h-10 items-center justify-center rounded-full px-3 font-mono text-xs font-semibold text-[var(--neu-ink)]"
            >
              {locale === "en" ? "TR" : "EN"}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              className="neu-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--neu-ink)]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </motion.nav>
      </header>

      {/* Mobile Full-Screen Sculpted Sheet Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[var(--neu-bg)] px-6 pt-24 pb-24 md:hidden"
          >
            <nav aria-label={dict.nav.mobileNavLabel} className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="neu-pressable flex min-h-[54px] items-center justify-between rounded-2xl px-5 text-lg font-semibold text-[var(--neu-ink)]"
                >
                  <span>{item.label}</span>
                  <span className="text-[var(--neu-accent)]">→</span>
                </a>
              ))}
            </nav>

            <div className="neu-inset rounded-2xl p-4 text-center font-mono text-xs text-[var(--neu-muted)]">
              {dict.nav.availableStatus}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
