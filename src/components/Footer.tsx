"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import {
  APP_STORE_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import { GlassButton } from "@/components/liquid-glass/glass-button";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="relative border-t border-[var(--border)] bg-[var(--surface)]/55 pt-10 pb-28 backdrop-blur-md md:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-[var(--foreground)]">
            <span>MUHAMMET AYDIN</span>
            <span className="text-[var(--neu-accent)]">·</span>
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--faint)] uppercase">
              {dict.nav.availableStatus}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
            {dict.footer.rights} — {dict.footer.builtWith}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassButton size="sm" material="clear" asChild>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </GlassButton>
          <GlassButton size="sm" material="clear" asChild>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </GlassButton>
          <GlassButton size="sm" material="clear" asChild>
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
              App Store
            </a>
          </GlassButton>
          <GlassButton size="sm" material="clear" asChild>
            <Link href={locale === "en" ? "/tr" : "/"}>
              {locale === "en" ? "TR" : "EN"}
            </Link>
          </GlassButton>

          <GlassButton
            size="sm"
            material="tinted"
            asChild
            icon={<ArrowUp className="h-3.5 w-3.5" />}
            iconPosition="end"
          >
            <a href="#top">{dict.footer.backToTop}</a>
          </GlassButton>
        </div>
      </div>
    </footer>
  );
}
