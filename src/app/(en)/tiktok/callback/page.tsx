import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "TikTok Authorization — IGZ Studio",
  robots: { index: false, follow: false },
};

export default function TikTokCallbackPage() {
  return (
    <main className="min-h-screen bg-[#0b0e12] text-white px-6 py-20 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center space-y-5">
        <img
          src="/images/igz-studio-icon.svg"
          alt="IGZ Studio"
          className="mx-auto h-14 w-14 rounded-2xl border border-white/10"
        />
        <h1 className="text-xl font-semibold">TikTok Authorization Complete</h1>
        <p className="text-sm text-white/65 leading-relaxed">
          Copy the full URL from your browser address bar and paste it back into{" "}
          <strong>TikTok Bağla.command</strong> to finish connecting your
          account locally in macOS Keychain.
        </p>
        <div className="pt-2">
          <Link
            href="/apps"
            className="inline-block rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs text-white hover:bg-white/20"
          >
            Back to IGZ Studio Apps
          </Link>
        </div>
      </div>
    </main>
  );
}
