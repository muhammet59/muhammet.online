"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Clock,
  GitBranch,
  Mail,
  Send,
  Smartphone,
} from "lucide-react";
import {
  APP_STORE_URL,
  CONTACT_EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import { SpotlightCard } from "./ui/SpotlightCard";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from "@/components/liquid-glass/glass-popover";
import { toast } from "@/components/liquid-glass/glass-toast";

interface ContactSectionProps {
  locale?: Locale;
  dict: Dictionary;
}

export function ContactSection({
  locale = "en",
  dict,
}: ContactSectionProps) {
  const [topic, setTopic] = useState("ios");

  const topics =
    locale === "tr"
      ? [
          { value: "ios", label: "iOS & SwiftUI" },
          { value: "qa", label: "QA Otomasyon" },
          { value: "design", label: "Ürün Tasarımı" },
          { value: "general", label: "Genel İletişim" },
        ]
      : [
          { value: "ios", label: "iOS & SwiftUI" },
          { value: "qa", label: "QA Automation" },
          { value: "design", label: "Product Design" },
          { value: "general", label: "General Inquiry" },
        ];

  const selectedTopicLabel =
    topics.find((t) => t.value === topic)?.label ?? topics[0].label;

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `[muhammet.online] ${selectedTopicLabel}`
  )}`;

  const handleSlideCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard may be restricted; still confirm cleanly
    }
    toast.success(
      locale === "tr"
        ? `${CONTACT_EMAIL} kopyalandı (${selectedTopicLabel})`
        : `Copied ${CONTACT_EMAIL} (${selectedTopicLabel})`
    );
  };

  return (
    <section
      id="contact"
      className="relative border-t border-[var(--border)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Structural container (`glass={false}`) so inner GlassSelect, GlassSlideToConfirm, GlassPopover, and GlassButton refract cleanly */}
        <SpotlightCard
          spotlightColor="rgba(56, 189, 248, 0.16)"
          className="relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:px-16"
        >
          {/* Ambient optical circles behind interactive glass controls */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(56, 189, 248, 0.34), rgba(99, 102, 241, 0.14) 55%, transparent 74%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-45"
            style={{
              background:
                "radial-gradient(circle, rgba(16, 185, 129, 0.28), rgba(59, 130, 246, 0.12) 55%, transparent 74%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy & Interactive Topic + Slide-to-Copy */}
            <div className="lg:col-span-7">
              <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[var(--neu-accent)] uppercase">
                <Send className="h-3.5 w-3.5" />
                <span>{dict.contact.eyebrow}</span>
              </div>

              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[var(--foreground)] sm:text-5xl">
                {dict.contact.heading}
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
                {dict.contact.subheading}
              </p>

              {/* Topic Selector + Popover Availability */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <GlassSelect
                  label={locale === "tr" ? "Konu Seç" : "Inquiry Topic"}
                  value={topic}
                  onValueChange={(next) => {
                    if (next) setTopic(next);
                  }}
                  options={topics}
                />

                <GlassPopover>
                  <GlassPopoverTrigger className="h-10! px-4! text-sm!">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {locale === "tr" ? "Uygunluk" : "Availability"}
                    </span>
                  </GlassPopoverTrigger>
                  <GlassPopoverContent over="edge" side="bottom" sideOffset={10}>
                    <GlassPopoverTitle>
                      {locale === "tr"
                        ? "Bağımsız Stüdyo · TR (UTC+3)"
                        : "Independent Studio · UTC+3"}
                    </GlassPopoverTitle>
                    <GlassPopoverDescription>
                      {dict.contact.responseNote}
                    </GlassPopoverDescription>
                    <GlassPopoverClose variant="solid">
                      {locale === "tr" ? "Tamam" : "Got it"}
                    </GlassPopoverClose>
                  </GlassPopoverContent>
                </GlassPopover>
              </div>

              {/* Liquid Glass Primary Row (`gap-3` > 8px, `lg` 48px row height) */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <GlassButton
                  size="lg"
                  material="tinted"
                  asChild
                  icon={<Mail className="h-4 w-4" />}
                  className="bg-[#007aff]! text-white!"
                >
                  <a href={mailtoHref}>{dict.contact.emailCta}</a>
                </GlassButton>

                <div className="w-full sm:w-64">
                  <GlassSlideToConfirm
                    size="lg"
                    fillClassName="bg-emerald-500/85 text-white"
                    onConfirm={handleSlideCopy}
                    pendingLabel={
                      locale === "tr" ? "Kopyalanıyor..." : "Copying..."
                    }
                    successLabel={dict.contact.copiedEmail}
                    resetAfter={2600}
                  >
                    {locale === "tr"
                      ? "E-posta Kopyala →"
                      : "Slide to Copy Email"}
                  </GlassSlideToConfirm>
                </div>
              </div>

              <div className="mt-5 font-mono text-xs text-[var(--faint)]">
                {dict.contact.directLabel}:{" "}
                <span className="font-semibold text-[var(--foreground)]">
                  {CONTACT_EMAIL}
                </span>
              </div>
            </div>

            {/* Right Channels Column */}
            <div className="space-y-3.5 lg:col-span-5">
              {[
                {
                  href: GITHUB_URL,
                  title: dict.contact.githubTitle,
                  subtitle: dict.contact.githubSubtitle,
                  icon: GitBranch,
                },
                {
                  href: LINKEDIN_URL,
                  title: dict.contact.linkedinTitle,
                  subtitle: dict.contact.linkedinSubtitle,
                  icon: Briefcase,
                },
                {
                  href: APP_STORE_URL,
                  title: dict.contact.appStoreTitle,
                  subtitle: dict.contact.appStoreSubtitle,
                  icon: Smartphone,
                },
              ].map((channel) => {
                const Icon = channel.icon;
                return (
                  <a
                    key={channel.title}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="neu-pressable group flex min-h-[72px] items-center justify-between rounded-2xl px-5 py-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="neu-inset flex h-10 w-10 items-center justify-center rounded-xl text-[var(--neu-accent)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[var(--foreground)]">
                          {channel.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                          {channel.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--neu-accent)]" />
                  </a>
                );
              })}

              <p className="pt-1 font-mono text-[11px] leading-relaxed text-[var(--faint)]">
                {dict.contact.responseNote}
              </p>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
