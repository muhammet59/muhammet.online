"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Globe,
  Moon,
  Search,
  Smartphone,
  Sun,
} from "lucide-react";
import { CONTACT_EMAIL, type Dictionary, type Locale } from "@/lib/i18n";
import { iosProjects, type IosProject } from "@/lib/projects";
import { useSiteTheme } from "./SiteThemeProvider";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { toast } from "@/components/liquid-glass/glass-toast";

interface CommandPaletteProps {
  locale: Locale;
  dict: Dictionary;
  onSelectProject: (project: IosProject, initialSlide?: number) => void;
}

export function CommandPalette({
  locale,
  dict,
  onSelectProject,
}: CommandPaletteProps) {
  const { theme, toggleTheme, commandOpen, setCommandOpen } = useSiteTheme();
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const router = useRouter();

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
      p.stack[locale].some((st) => st.toLowerCase().includes(q))
  );

  const jumpSection = (id: string) => {
    setCommandOpen(false);
    setQuery("");
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      toast.success(
        locale === "tr" ? "E-posta kopyalandı" : "Email copied to clipboard"
      );
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <GlassDialog
      open={commandOpen}
      onOpenChange={(open) => {
        setCommandOpen(open);
        if (!open) setQuery("");
      }}
    >
      <GlassDialogContent className="max-w-xl! p-0!">
        <GlassDialogTitle className="sr-only">
          {locale === "tr" ? "Komut Paleti" : "Command Palette"}
        </GlassDialogTitle>

        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "tr"
                ? "Uygulama, teknoloji veya bölüm ara..."
                : "Search apps, stack, or sections..."
            }
            className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--faint)] focus:outline-none"
          />
          <kbd className="rounded-lg border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
            ESC
          </kbd>
        </div>

        {/* Scrollable Content Box */}
        <div className="subtle-scroll min-h-0 max-h-[60vh] space-y-4 overflow-y-auto p-4">
          {apps.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--faint)]">
                {locale === "tr" ? "iOS Uygulamaları" : "iOS Applications"}
              </div>
              <div className="space-y-1.5">
                {apps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    data-glass-pick=""
                    onClick={() => {
                      setCommandOpen(false);
                      setQuery("");
                      onSelectProject(app, 0);
                    }}
                    className="press flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 px-3.5 py-2 text-left transition-colors hover:bg-[var(--surface)]/85"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-8 w-8 overflow-hidden rounded-lg">
                        <Image
                          src={app.icon}
                          alt={app.name[locale]}
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--foreground)]">
                          {app.name[locale]}
                        </div>
                        <div className="text-[11px] text-[var(--muted-foreground)]">
                          {app.subtitle[locale]}
                        </div>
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
              <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--faint)]">
                {locale === "tr" ? "Bölümler" : "Sections"}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-glass-pick=""
                    onClick={() => jumpSection(s.id)}
                    className="press flex min-h-[44px] items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 px-3.5 py-2 text-left text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface)]/85"
                  >
                    <span>{s.label}</span>
                    <ArrowRight className="h-3 w-3 text-[var(--muted-foreground)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--faint)]">
              {locale === "tr" ? "Hızlı Eylemler" : "Quick Actions"}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                data-glass-pick=""
                onClick={(e) => {
                  const target = e.currentTarget;
                  setCommandOpen(false);
                  window.setTimeout(() => toggleTheme(target), 80);
                }}
                className="press flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 px-3 py-2 text-xs font-medium hover:bg-[var(--surface)]/85"
              >
                {theme === "light" ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>
                  {theme === "light"
                    ? locale === "tr"
                      ? "Koyu Tema"
                      : "Dark Glass"
                    : locale === "tr"
                      ? "Açık Tema"
                      : "Light Glass"}
                </span>
              </button>

              <button
                type="button"
                data-glass-pick=""
                onClick={() => {
                  setCommandOpen(false);
                  router.push(locale === "en" ? "/tr" : "/");
                }}
                className="press flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 px-3 py-2 text-xs font-medium hover:bg-[var(--surface)]/85"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{locale === "en" ? "Türkçe" : "English"}</span>
              </button>

              <button
                type="button"
                data-glass-pick=""
                onClick={handleCopyEmail}
                className="press flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 px-3 py-2 text-xs font-medium hover:bg-[var(--surface)]/85"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copied ? dict.contact.copiedEmail : dict.contact.copyEmail}
                </span>
              </button>
            </div>
          </div>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  );
}
