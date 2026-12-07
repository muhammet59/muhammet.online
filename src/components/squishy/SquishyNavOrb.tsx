"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import type { Locale } from "@/lib/i18n";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import type { SquishyCanvasHandle } from "./SquishyCanvas";
import { useSiteTheme } from "../SiteThemeProvider";
import { cn } from "@/lib/utils";

const SquishyCanvas = dynamic(
  () => import("./SquishyCanvas").then((m) => m.SquishyCanvas),
  {
    ssr: false,
    loading: () => (
      <span
        aria-hidden="true"
        className="block h-6 w-6 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #ffffffdd, #ff4f8b 56%, #9d174d 100%)",
        }}
      />
    ),
  }
);

interface SquishyNavOrbProps {
  locale: Locale;
  sizeClass?: string;
}

/**
 * Compact 3D deformable pink silicone sphere tucked directly into the top Navbar.
 * Press & hold squishes it in real physics with organic sound; tapping enters Squishy World.
 */
export function SquishyNavOrb({ locale, sizeClass = "h-9 w-9" }: SquishyNavOrbProps) {
  const { enterSquishyWorld, transitionPhase } = useSiteTheme();
  const canvasRef = useRef<SquishyCanvasHandle>(null);

  const label = locale === "tr" ? "Yumuşak Dünyaya Gir" : "Enter Squishy World";

  return (
    <div
      title={label}
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-visible rounded-full transition-transform duration-300",
        sizeClass,
        transitionPhase === "compressing" && "scale-75"
      )}
    >
      {/* Accessible keyboard trigger overlay */}
      <button
        type="button"
        onClick={() => {
          void squishyAudio.unlock();
          canvasRef.current?.poke(0.95);
          window.setTimeout(() => enterSquishyWorld(), 120);
        }}
        aria-label={label}
        className="sr-only focus:not-sr-only focus:absolute focus:-bottom-8 focus:left-1/2 focus:-translate-x-1/2 focus:whitespace-nowrap focus:rounded-full focus:bg-[#ff4f8b] focus:px-2.5 focus:py-1 focus:text-[10px] focus:font-bold focus:text-white"
      >
        {label}
      </button>

      <SquishyCanvas
        ref={canvasRef}
        materialId="silicone"
        shapeKind="sphere"
        floatingMode
        onUserTap={enterSquishyWorld}
        className="h-full w-full cursor-pointer"
      />
    </div>
  );
}
