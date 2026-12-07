"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Copy, Globe, Moon, Search, Smartphone, Sparkles, Sun, X } from "lucide-react";
import { CONTACT_EMAIL, type Dictionary, type Locale } from "@/lib/i18n";
import { iosProjects, type IosProject } from "@/lib/projects";
import { useSiteTheme } from "./SiteThemeProvider";

interface CommandPaletteProps {
  locale: Locale;
  dict: Dictionary;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
}

export function CommandPalette({ locale, dict, onSelectProject }: CommandPaletteProps) {
  const {
    theme,
    toggleTheme,
    world,
    enterSquishyWorld,
    exitSquishyWorld,
    commandOpen,
    setCommandOpen,
  } = useSiteTheme();
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  if (!commandOpen) return null;

  const q = query.trim().toLowerCase();

  const sections = [
    { id: "work", label: dict.nav.work },
    { id: "skills", label: dict.nav.skills },
    { id: "about", label: dict.nav.about },
    { id: "experience", label: dict.nav.experience },
    { id: "contact", label: dict.nav.contact },
  ].filter((s) => !q || s.label.toLowerCase().includes(q) || s.id.includes(q));

  const apps = iosProjects.filter(
    (p) =>
      !q ||
      p.name[locale].toLowerCase().includes(q) ||
      p.subtitle[locale].toLowerCase().includes(q) ||
      p.category[locale].toLowerCase().includes(q)
  );

  const jumpSection = (id: string) => {
    setCommandOpen(false);
    setQuery("");
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/45 px-4 pt-20 backdrop-blur-md"
      onClick={() => setCommandOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="neu-modal w-full max-w-lg overflow-hidden rounded-[24px]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--neu-hairline)] px-5 py-4">
          <Search className="h-4 w-4 text-[var(--neu-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "tr"
                ? "Bölüm, iOS uygulaması veya hızlı eylem ara..."
                : "Jump to section, iOS app, or quick action..."
            }
            className="w-full bg-transparent text-sm text-[var(--neu-ink)] outline-none placeholder:text-[var(--neu-subtle)]"
          />
          <button
            type="button"
            aria-label={dict.nav.closeMenu}
            onClick={() => setCommandOpen(false)}
            className="neu-pressable flex h-8 w-8 items-center justify-center rounded-full text-[var(--neu-muted)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="subtle-scroll max-h-80 space-y-4 overflow-y-auto p-4 text-sm">
          {apps.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
                App Store
              </div>
              <div className="space-y-1.5">
                {apps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      setQuery("");
                      onSelectProject(app, 0);
                    }}
                    className="neu-pressable flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-8 w-8 overflow-hidden rounded-lg">
                        <Image src={app.icon} alt={app.name[locale]} fill sizes="32px" className="object-cover" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--neu-ink)]">{app.name[locale]}</div>
                        <div className="text-[11px] text-[var(--neu-muted)]">{app.subtitle[locale]}</div>
                      </div>
                    </div>
                    <Smartphone className="h-3.5 w-3.5 text-[var(--neu-accent)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {sections.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
                {locale === "tr" ? "Bölümler" : "Sections"}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpSection(s.id)}
                    className="neu-pressable flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium text-[var(--neu-ink)]"
                  >
                    <span>{s.label}</span>
                    <ArrowRight className="h-3 w-3 text-[var(--neu-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="px-2 pb-1.5 font-mono text-[10px] tracking-[0.16em] text-[var(--neu-subtle)] uppercase">
              {locale === "tr" ? "Hızlı Eylemler" : "Quick Actions"}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  setCommandOpen(false);
                  if (world === "squishy") exitSquishyWorld();
                  else enterSquishyWorld();
                }}
                className="neu-pressable flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-medium text-[var(--neu-accent)] sm:col-span-3"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {world === "squishy"
                    ? locale === "tr"
                      ? "Orijinal Portfolyoya Dön"
                      : "Return to Original Mode"
                    : locale === "tr"
                      ? "Squishy World'e Gir"
                      : "Enter Squishy World"}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="neu-pressable flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-medium"
              >
                {theme === "clay" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-[var(--neu-accent)]" />}
                <span>{theme === "clay" ? "Obsidian" : "Soft Clay"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCommandOpen(false);
                  router.push(locale === "en" ? "/tr" : "/");
                }}
                className="neu-pressable flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-medium"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{locale === "en" ? "Türkçe" : "English"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="neu-pressable flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-medium"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? dict.contact.copiedEmail : dict.contact.copyEmail}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
