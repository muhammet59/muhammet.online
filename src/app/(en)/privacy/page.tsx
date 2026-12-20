import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — IGZ Studio & Muhammet Aydın",
  description:
    "Privacy Policy for IGZ Studio creator tools and Muhammet Aydın's iOS applications.",
};

export default function PrivacyPolicyPage() {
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
              Privacy Policy
            </h1>
          </div>
        </div>

        <p className="text-sm text-white/50">Last updated: December 20, 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">1. Overview</h2>
          <p>
            This Privacy Policy describes how <strong>IGZ Studio</strong> (an
            internal creator workflow operated by Muhammet Aydın) and the
            portfolio websites and applications listed at{" "}
            <Link href="/apps" className="underline hover:text-white">
              muhammet.online/apps
            </Link>{" "}
            handle user data.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">
            2. TikTok Integration (IGZ Studio)
          </h2>
          <p>
            IGZ Studio integrates with TikTok solely via TikTok&apos;s official{" "}
            <strong>Login Kit</strong> (<code>user.info.basic</code>) and{" "}
            <strong>Content Posting API</strong> (<code>video.upload</code>) to
            identify the authorized creator account and upload original iOS app
            showcase video drafts to that creator&apos;s TikTok inbox for manual
            review before publishing.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-white/75">
            <li>
              Access tokens are stored locally in the macOS Keychain on the
              creator&apos;s device and are never sold, shared, or transmitted to
              third-party advertisers.
            </li>
            <li>
              IGZ Studio does not collect public TikTok user data, comments,
              follower lists, or analytics from third-party accounts.
            </li>
            <li>
              You may revoke access at any time from your TikTok app under{" "}
              <em>Settings and privacy → Security &amp; permissions → Manage app permissions</em>.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">3. iOS Applications</h2>
          <p>
            Each iOS application published by Muhammet Aydın (including Fovex,
            Bütçem, Moiré, and TRIVELO) minimizes data collection and prioritizes
            on-device storage. Specific app-level details are also disclosed on
            each app&apos;s Apple App Store privacy label.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-white/80">
          <h2 className="text-lg font-medium text-white">4. Contact</h2>
          <p>
            For privacy questions or data deletion requests, contact:{" "}
            <a
              href="mailto:muhammet59aydin@gmail.com"
              className="underline hover:text-white"
            >
              muhammet59aydin@gmail.com
            </a>
          </p>
        </section>

        <div className="pt-8 border-t border-white/10 flex flex-wrap gap-6 text-xs text-white/50">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <Link href="/apps" className="hover:text-white">
            Apps
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms of Service
          </Link>
        </div>
      </div>
    </main>
  );
}
