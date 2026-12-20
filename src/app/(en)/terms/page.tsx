import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — IGZ Studio & Muhammet Aydın",
  description:
    "Terms of Service for IGZ Studio creator tools and Muhammet Aydın's iOS applications.",
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-[#0b0e12] text-[#e6edf3] px-6 py-20">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="flex items-center gap-4">
          <img
            src="/images/igz-studio-icon.svg"
            alt="IGZ Studio"
            className="h-12 w-12 rounded-xl border border-white/10"
          />
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">
              IGZ Studio • Muhammet Aydın
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Terms of Service
            </h1>
          </div>
        </div>

        <p className="text-sm text-white/50">Last updated: December 20, 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">1. Acceptance</h2>
          <p>
            By accessing <strong>muhammet.online</strong>,{" "}
            <strong>IGZ Studio</strong>, or any application published under
            Muhammet Aydın, you agree to these Terms of Service and all
            applicable laws and platform guidelines.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">
            2. IGZ Studio Creator Tool
          </h2>
          <p>
            IGZ Studio is a first-party content management utility used solely
            to prepare and upload original video drafts for Muhammet Aydın&apos;s
            iOS applications to TikTok via TikTok&apos;s official APIs. All
            published content remains subject to TikTok&apos;s Community
            Guidelines and Terms of Service.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">
            3. Intellectual Property
          </h2>
          <p>
            All app icons, original recordings, graphics, and brand materials
            for Fovex, Bütçem, Moiré, TRIVELO, and IGZ Studio are owned by
            Muhammet Aydın. Apple and App Store are trademarks of Apple Inc.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">4. Disclaimer</h2>
          <p>
            The website and creator tools are provided &ldquo;as is&rdquo;
            without warranties of any kind. We may update these terms from time
            to time; continued use indicates acceptance of the revised terms.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">5. Contact</h2>
          <p>
            Questions regarding these terms may be sent to{" "}
            <a
              href="mailto:muhammet59aydin@gmail.com"
              className="underline hover:text-white"
            >
              muhammet59aydin@gmail.com
            </a>
            .
          </p>
        </section>

        <div className="pt-8 border-t border-white/10 flex flex-wrap gap-6 text-xs text-white/50">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <Link href="/apps" className="hover:text-white">
            Apps
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy Policy
          </Link>
        </div>
      </div>
    </main>
  );
}
