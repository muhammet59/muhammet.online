import type { Metadata } from "next";
import Link from "next/link";
import { iosProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Apps — IGZ Studio | Muhammet Aydın",
  description:
    "Download Fovex, Bütçem, Moiré, and TRIVELO on the Apple App Store.",
};

export default function AppsHubPage() {
  return (
    <main className="min-h-screen bg-[#0b0e12] text-white px-5 py-14 flex flex-col items-center">
      <div className="w-full max-w-md space-y-8">
        <header className="flex flex-col items-center text-center space-y-3">
          <img
            src="/images/igz-studio-icon.svg"
            alt="IGZ Studio"
            className="h-20 w-20 rounded-[22px] border border-white/10 shadow-2xl"
          />
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              IGZ Studio
            </h1>
            <p className="text-sm text-white/55">
              Independent iOS apps by Muhammet Aydın
            </p>
          </div>
        </header>

        <section className="space-y-3">
          {iosProjects.map((project) => (
            <a
              key={project.id}
              href={project.appStoreUrl.en}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition hover:border-white/25 hover:bg-white/[0.08]"
            >
              <img
                src={project.icon}
                alt={project.name.en}
                className="h-14 w-14 shrink-0 rounded-[14px] border border-white/10 object-cover"
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-white">
                  {project.name.en}
                </h2>
                <p className="truncate text-xs text-white/60">
                  {project.subtitle.en}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                Get
              </span>
            </a>
          ))}
        </section>

        <footer className="pt-4 flex items-center justify-center gap-5 text-xs text-white/45">
          <Link href="/" className="hover:text-white">
            Portfolio
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
        </footer>
      </div>
    </main>
  );
}
