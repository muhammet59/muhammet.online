"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { AppStoreIcon, GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import {
  APP_STORE_URL,
  CONTACT_EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  type Dictionary,
} from "@/lib/i18n";
import { MagneticButton } from "./ui/MagneticButton";
import { SpotlightCard } from "./ui/SpotlightCard";
import { SplitTextReveal } from "./ui/SplitTextReveal";
import { cn } from "@/lib/utils";

interface ContactSectionProps {
  dict: Dictionary;
}

export function ContactSection({ dict }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [topic, setTopic] = useState<"ios" | "web" | "collab">("ios");

  const isTr = dict.meta.localeCode === "tr_TR";
  const topics = isTr
    ? [
        { id: "ios" as const, label: "iOS Uygulama", subject: "iOS Uygulama Projesi Hakkında" },
        { id: "web" as const, label: "Web & Arayüz", subject: "Web & Tasarım İş Birliği" },
        { id: "collab" as const, label: "Genel İletişim", subject: "Merhaba Muhammet" },
      ]
    : [
        { id: "ios" as const, label: "iOS App", subject: "iOS Product Collaboration" },
        { id: "web" as const, label: "Web & UI", subject: "Web Architecture & Design Inquiry" },
        { id: "collab" as const, label: "General", subject: "Hello Muhammet" },
      ];

  const activeSubject = topics.find((t) => t.id === topic)?.subject ?? "Hello";
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(activeSubject)}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = CONTACT_EMAIL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <section
      id="contact"
      className="relative mx-auto max-w-7xl border-t border-[var(--neu-hairline)] px-5 py-20 sm:px-10 sm:py-28"
    >
      <SpotlightCard spotlightColor="rgba(199, 123, 22, 0.14)" className="relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[var(--neu-accent)] uppercase">
            {dict.contact.eyebrow}
          </span>

          <h2 className="mt-4 text-3xl leading-[1.14] font-semibold tracking-[-0.035em] text-[var(--neu-ink)] sm:text-5xl lg:text-6xl">
            <SplitTextReveal as="span" text={dict.contact.heading} inView />
          </h2>

          <p className="mt-3 font-serif text-2xl italic text-[var(--neu-muted)] sm:text-3xl">
            {dict.contact.subheading}
          </p>

          {/* Topic Selector Pills */}
          <div className="neu-inset mt-8 inline-flex flex-wrap justify-center gap-1 rounded-full p-1.5">
            {topics.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTopic(t.id)}
                className={cn(
                  "min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                  topic === t.id ? "neu-pill text-[var(--neu-ink)]" : "text-[var(--neu-muted)] hover:text-[var(--neu-ink)]"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center gap-5">
            <a
              href={mailtoHref}
              data-cursor="open"
              className="neu-inset inline-flex max-w-full items-center gap-3 rounded-full px-5 py-3 text-sm font-medium text-[var(--neu-ink)] transition hover:opacity-85 sm:px-8 sm:py-4 sm:text-lg"
            >
              <Mail className="h-4 w-4 shrink-0 text-[var(--neu-accent)] sm:h-5 sm:w-5" />
              <span className="break-all font-mono tracking-tight sm:break-normal">{CONTACT_EMAIL}</span>
            </a>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <MagneticButton
                href={mailtoHref}
                cursorMode="open"
                className="group bg-[var(--neu-btn-primary-bg)] px-7 py-3.5 text-sm font-semibold text-[var(--neu-btn-primary-ink)] shadow-md"
              >
                <span>{dict.contact.emailCta}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              <MagneticButton
                onClick={handleCopyEmail}
                cursorMode="copy"
                ariaLabel={dict.contact.copyEmail}
                className="neu-pressable min-w-[168px] px-6 py-3.5 text-sm font-semibold text-[var(--neu-ink)]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.span
                      key="copied"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="inline-flex items-center gap-2 text-emerald-500"
                    >
                      <Check className="h-4 w-4" />
                      <span>{dict.contact.copiedEmail}</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Copy className="h-4 w-4 text-[var(--neu-muted)]" />
                      <span>{dict.contact.copyEmail}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </MagneticButton>
            </div>
          </div>

          <p className="mt-5 text-xs text-[var(--neu-subtle)]">{dict.contact.responseNote}</p>

          {/* Verified External Profiles */}
          <div className="mt-10 grid grid-cols-1 gap-4 text-left md:grid-cols-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-pressable group flex items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div className="flex items-center gap-4">
                <div className="neu-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--neu-ink)]">
                  <GitHubIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[var(--neu-ink)]">{dict.contact.githubTitle}</div>
                  <div className="mt-0.5 text-xs text-[var(--neu-muted)]">{dict.contact.githubSubtitle}</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--neu-muted)] group-hover:text-[var(--neu-ink)]" />
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-pressable group flex items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div className="flex items-center gap-4">
                <div className="neu-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sky-500">
                  <LinkedInIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[var(--neu-ink)]">{dict.contact.linkedinTitle}</div>
                  <div className="mt-0.5 text-xs text-[var(--neu-muted)]">{dict.contact.linkedinSubtitle}</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--neu-muted)] group-hover:text-[var(--neu-ink)]" />
            </a>

            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-pressable group flex items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center">
                  <AppStoreIcon className="h-11 w-11" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[var(--neu-ink)]">{dict.contact.appStoreTitle}</div>
                  <div className="mt-0.5 text-xs text-[var(--neu-muted)]">{dict.contact.appStoreSubtitle}</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--neu-muted)] group-hover:text-[var(--neu-ink)]" />
            </a>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
