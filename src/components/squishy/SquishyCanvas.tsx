"use client";

import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import { SoftBodySimulation } from "@/lib/squishy/SoftBodySimulation";
import { squishyAudio } from "@/lib/squishy/audioEngine";
import { MATERIAL_PRESETS } from "@/lib/squishy/materials";
import type {
  MaterialPresetId,
  PhysicsTelemetry,
  SquishyShapeKind,
} from "@/lib/squishy/types";

export interface SquishyCanvasHandle {
  poke: (strength?: number) => void;
  dropExtra: () => void;
  resetShape: () => void;
}

interface SquishyCanvasProps {
  materialId: MaterialPresetId;
  shapeKind: SquishyShapeKind;
  floatingMode?: boolean;
  className?: string;
  onTelemetry?: (t: PhysicsTelemetry) => void;
  onUserInteractStart?: () => void;
  onUserTap?: () => void;
}

export const SquishyCanvas = forwardRef<SquishyCanvasHandle, SquishyCanvasProps>(
  function SquishyCanvas(
    {
      materialId,
      shapeKind,
      floatingMode = false,
      className,
      onTelemetry,
      onUserInteractStart,
      onUserTap,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const simRef = useRef<SoftBodySimulation | null>(null);
    const onTelemetryRef = useRef(onTelemetry);
    const [webglFallback, setWebglFallback] = useState(false);

    useEffect(() => {
      onTelemetryRef.current = onTelemetry;
    }, [onTelemetry]);

    // Track tap vs prolonged squish-drag gesture
    const downMetaRef = useRef<{ x: number; y: number; at: number } | null>(null);

    useImperativeHandle(ref, () => ({
      poke: (strength = 0.75) => {
        simRef.current?.triggerPokePulse(strength);
      },
      dropExtra: () => {
        simRef.current?.dropExtraObject();
      },
      resetShape: () => {
        simRef.current?.setShape(shapeKind);
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const sim = new SoftBodySimulation({
        container,
        initialMaterial: materialId,
        initialShape: shapeKind,
        floatingMode,
        adaptiveQuality: isMobile ? "mobile" : "high",
        onTelemetry: (t) => {
          squishyAudio.syncTelemetry(t);
          onTelemetryRef.current?.(t);
        },
        onWebGLError: () => setWebglFallback(true),
      });

      simRef.current = sim;
      void sim.mount();

      return () => {
        sim.dispose();
        simRef.current = null;
      };
      // Re-mount only when floatingMode switches cleanly
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [floatingMode]);

    useEffect(() => {
      simRef.current?.setMaterial(materialId);
    }, [materialId]);

    useEffect(() => {
      simRef.current?.setShape(shapeKind);
    }, [shapeKind]);

    const handlePointerDownCapture = (e: React.PointerEvent) => {
      downMetaRef.current = { x: e.clientX, y: e.clientY, at: performance.now() };
      void squishyAudio.unlock();
      onUserInteractStart?.();
    };

    const handlePointerUpCapture = (e: React.PointerEvent) => {
      const meta = downMetaRef.current;
      downMetaRef.current = null;
      if (!meta || !onUserTap) return;
      const dist = Math.hypot(e.clientX - meta.x, e.clientY - meta.y);
      const elapsed = performance.now() - meta.at;
      if (dist < 14 && elapsed < 360) {
        onUserTap();
      }
    };

    const preset = MATERIAL_PRESETS[materialId];

    if (webglFallback) {
      return (
        <div
          onClick={() => onUserTap?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onUserTap?.();
            }
          }}
          aria-label={preset.name.en}
          className={className}
        >
          <div
            className="mx-auto aspect-square w-48 rounded-full shadow-2xl transition-transform active:scale-90"
            style={{
              background: `radial-gradient(circle at 32% 28%, #ffffffcc, ${preset.optics.colorHex} 48%, #1e1038 100%)`,
            }}
          />
        </div>
      );
    }

    return (
      <div
        ref={containerRef}
        onPointerDownCapture={handlePointerDownCapture}
        onPointerUpCapture={handlePointerUpCapture}
        className={className}
      />
    );
  }
);
