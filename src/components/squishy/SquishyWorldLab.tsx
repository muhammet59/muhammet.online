"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import {
  Activity,
  Box,
  Circle,
  Droplets,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  Waves,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import { MATERIAL_PRESET_LIST, MATERIAL_PRESETS } from "@/lib/squishy/materials";
import type { PhysicsTelemetry, SquishyShapeKind } from "@/lib/squishy/types";
import type { SquishyCanvasHandle } from "./SquishyCanvas";
import { useSiteTheme } from "../SiteThemeProvider";
import { cn } from "@/lib/utils";

const SquishyCanvas = dynamic(
  () => import("./SquishyCanvas").then((m) => m.SquishyCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-xs font-mono text-white/60">
        Initializing Soft-Body Physics...
      </div>
    ),
  }
);

interface SquishyWorldLabProps {
  locale: Locale;
}

export function SquishyWorldLab({ locale }: SquishyWorldLabProps) {
  const {
    activeMaterial,
    setActiveMaterial,
    activeShape,
    setActiveShape,
    audioSettings,
    updateAudioSettings,
  } = useSiteTheme();

  const canvasRef = useRef<SquishyCanvasHandle>(null);
  const [telemetry, setTelemetry] = useState<PhysicsTelemetry>({
    compressionDepth: 0,
    appliedPressure: 0,
    deformationVelocity: 0,
    stretchRatio: 0,
    dragVelocity: 0,
    panX: 0,
    contactArea: 0,
    collisionImpulse: 0,
    reboundVelocity: 0,
    oscillationAmplitude: 0,
    materialId: activeMaterial,
    activeObjectKind: activeShape,
    isGrabbing: false,
    pointerCount: 0,
    pressureSource: "virtual",
  });

  const isTr = locale === "tr";
  const currentPreset = MATERIAL_PRESETS[activeMaterial];

  const shapes: { id: SquishyShapeKind; label: string; icon: typeof Circle }[] = [
    { id: "sphere", label: isTr ? "Küre" : "Sphere", icon: Circle },
    { id: "cushion", label: isTr ? "Blok" : "Cushion", icon: Box },
    { id: "capsule", label: isTr ? "Kapsül" : "Capsule", icon: Droplets },
  ];

  return (
    <div className="sq-panel relative flex flex-col overflow-hidden rounded-[34px] p-4 sm:p-6">
      {/* Top Studio Header & Live Physics Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: currentPreset.optics.colorHex }}
          />
          <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-white uppercase">
            {currentPreset.name[locale]}
          </span>
          <span className="sq-chip rounded-full px-2 py-0.5 font-mono text-[10px] text-white/75">
            {telemetry.pressureSource === "hardware"
              ? isTr
                ? "Donanım Basıncı"
                : "Hardware Pressure"
              : isTr
                ? "Sanal Basınç"
                : "Virtual Pressure"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px] text-white/70">
          <Activity className="h-3.5 w-3.5 text-[#7ef9e2]" />
          <span>C {Math.round(telemetry.compressionDepth * 100)}%</span>
          <span>·</span>
          <span>S {Math.round(telemetry.stretchRatio * 100)}%</span>
          <span>·</span>
          <span>W {Math.round(telemetry.oscillationAmplitude * 100)}%</span>
        </div>
      </div>

      {/* Main 3D Soft-Body Viewport */}
      <div className="relative h-[300px] w-full overflow-hidden rounded-[26px] border border-white/10 bg-[radial-gradient(circle_at_50%_38%,rgba(168,85,247,0.18),rgba(10,8,20,0.92)_75%)] sm:h-[340px]">
        <SquishyCanvas
          ref={canvasRef}
          materialId={activeMaterial}
          shapeKind={activeShape}
          onTelemetry={setTelemetry}
          className="h-full w-full cursor-grab active:cursor-grabbing"
        />

        {/* Quick Action Overlay Pills */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5">
            {shapes.map((s) => {
              const Icon = s.icon;
              const active = activeShape === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    void squishyAudio.unlock();
                    squishyAudio.triggerUiSquish(activeMaterial, 0.5);
                    setActiveShape(s.id);
                  }}
                  className={cn(
                    "inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-all",
                    active
                      ? "border border-white bg-white text-[#100b1c] shadow-md"
                      : "sq-pressable text-white/85"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                void squishyAudio.unlock();
                canvasRef.current?.dropExtra();
              }}
              className="sq-pressable inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-semibold text-[#7ef9e2]"
            >
              <Plus className="h-3 w-3" />
              <span>{isTr ? "Çarpıştır" : "Drop Body"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void squishyAudio.unlock();
                canvasRef.current?.resetShape();
              }}
              aria-label={isTr ? "Sahneyi sıfırla" : "Reset stage"}
              className="sq-pressable inline-flex h-[34px] w-[34px] items-center justify-center rounded-full text-white/80"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 6 Distinct Constitutive Material Presets */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.16em] text-white/55 uppercase">
            {isTr ? "Fiziksel Materyal Motoru" : "Material Physics Engine"}
          </span>
          <span className="text-[11px] text-white/70">{currentPreset.tagline[locale]}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {MATERIAL_PRESET_LIST.map((preset) => {
            const active = activeMaterial === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  void squishyAudio.unlock();
                  squishyAudio.triggerUiSquish(preset.id, 0.7);
                  setActiveMaterial(preset.id);
                }}
                className={cn(
                  "sq-pressable flex items-center gap-2 rounded-2xl px-3 py-2 text-left transition-all",
                  active && "ring-2 ring-white/80 bg-white/15"
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-full shadow-inner"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, #ffffffcc, ${preset.optics.colorHex} 70%)`,
                  }}
                />
                <span className="truncate text-[11px] font-semibold text-white">
                  {preset.name[locale]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Acoustic Synthesizer Console */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !audioSettings.enabled;
              if (next) void squishyAudio.unlock();
              updateAudioSettings({ enabled: next });
            }}
            aria-label={isTr ? "Sesi aç veya kapat" : "Toggle procedural sound"}
            className="sq-pressable inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[10px] font-semibold text-white"
          >
            {audioSettings.enabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#7ef9e2]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-rose-400" />
            )}
            <span>{audioSettings.enabled ? (isTr ? "Ses Açık" : "Sound On") : isTr ? "Sessiz" : "Muted"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              updateAudioSettings({
                mode: audioSettings.mode === "expressive" ? "subtle" : "expressive",
              })
            }
            className="sq-pressable inline-flex h-8 items-center gap-1 rounded-full px-2.5 font-mono text-[10px] text-white/85"
          >
            <Waves className="h-3 w-3 text-[#f472b6]" />
            <span>
              {audioSettings.mode === "expressive"
                ? isTr
                  ? "Canlı Mod"
                  : "Expressive"
                : isTr
                  ? "Sakin Mod"
                  : "Subtle"}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 font-mono text-[10px] text-white/70">
            <span>{isTr ? "Ses" : "Vol"}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioSettings.volume}
              onChange={(e) => updateAudioSettings({ volume: Number(e.target.value) })}
              aria-label={isTr ? "Ana ses seviyesi" : "Master volume"}
              className="w-16 accent-[#7ef9e2]"
            />
          </label>
          <label className="flex items-center gap-1.5 font-mono text-[10px] text-white/70">
            <span>{isTr ? "Yoğunluk" : "Depth"}</span>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={audioSettings.intensity}
              onChange={(e) => updateAudioSettings({ intensity: Number(e.target.value) })}
              aria-label={isTr ? "Ses yoğunluğu" : "Sound intensity"}
              className="w-16 accent-[#ff4f8b]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
