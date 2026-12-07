"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUp, Sparkles } from "lucide-react";
import { useSiteTheme } from "./SiteThemeProvider";
import {
  APP_STORE_URL,
  CONTACT_EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import { AppStoreIcon } from "./ui/BrandIcons";
import { cn } from "@/lib/utils";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

const emptySubscribe = () => () => {};

export function Footer({ locale, dict }: FooterProps) {
  const { world, enterSquishyWorld, exitSquishyWorld } = useSiteTheme();
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026
  );

  return (
    <footer className="border-t border-[var(--neu-hairline)] bg-[var(--neu-bg)] pb-24 md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-10">
        <div>
          <div className="text-sm font-bold tracking-[0.12em] text-[var(--neu-ink)]">
            MUHAMMET AYDIN<span className="text-[var(--neu-accent)]">.</span>
          </div>
          <p className="mt-1.5 text-xs text-[var(--neu-muted)]">
            &copy; {year} Muhammet Aydın. {dict.footer.rights}{" "}
            <span className="hidden sm:inline">· {dict.footer.builtWith}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <a
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[var(--neu-muted)] transition-colors hover:text-[var(--neu-ink)]"
          >
            <AppStoreIcon className="h-5 w-5" />
            <span>App Store</span>
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-[var(--neu-muted)] hover:text-[var(--neu-ink)]">
            GitHub
          </a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-[var(--neu-muted)] hover:text-[var(--neu-ink)]">
            LinkedIn
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--neu-muted)] hover:text-[var(--neu-ink)]">
            {CONTACT_EMAIL}
          </a>

          <div className="neu-inset inline-flex items-center rounded-full p-0.5 font-mono text-[11px]">
            <Link
              href="/"
              hrefLang="en"
              className={cn(
                "rounded-full px-2.5 py-0.5 transition-colors",
                locale === "en" ? "bg-[var(--neu-btn-primary-bg)] font-semibold text-[var(--neu-btn-primary-ink)]" : "text-[var(--neu-muted)]"
              )}
            >
              EN
            </Link>
            <Link
              href="/tr"
              hrefLang="tr"
              className={cn(
                "rounded-full px-2.5 py-0.5 transition-colors",
                locale === "tr" ? "bg-[var(--neu-btn-primary-bg)] font-semibold text-[var(--neu-btn-primary-ink)]" : "text-[var(--neu-muted)]"
              )}
            >
              TR
            </Link>
          </div>

          <button
            type="button"
            onClick={() => (world === "squishy" ? exitSquishyWorld() : enterSquishyWorld())}
            className="neu-pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--neu-accent)]"
          >
            <Sparkles className="h-3 w-3" />
            <span>
              {world === "squishy"
                ? locale === "tr"
                  ? "Orijinal Mod"
                  : "Original Mode"
                : "Squishy World"}
            </span>
          </button>

          <a
            href="#top"
            aria-label={dict.footer.backToTop}
            className="neu-pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--neu-ink)]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
