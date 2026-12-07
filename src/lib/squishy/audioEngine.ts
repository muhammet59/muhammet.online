"use client";

import { MATERIAL_PRESETS } from "./materials";
import type { MaterialPresetId, PhysicsTelemetry, SquishyAudioSettings } from "./types";

/**
 * Procedural Wet Slime, Silicone & Viscous Squelch Synthesizer.
 * Zero continuous wind/noise loops — silence at rest, triggered strictly by kinetic
 * motion, compression sweeps, sticky separation crackles, Helmholtz micro-bubbles,
 * and vacuum-suction release pops synchronized to live physics telemetry.
 */
class SquishyAudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;

  private whiteBuffer: AudioBuffer | null = null;
  private stickyCrackleBuffer: AudioBuffer | null = null;

  private initialized = false;
  private prevGrabbing = false;
  private prevCompression = 0;
  private prevStretch = 0;
  private lastSquelchAt = 0;
  private lastBubbleAt = 0;
  private lastCollisionAt = 0;
  private lastUiAt = 0;

  private settings: SquishyAudioSettings = {
    enabled: true,
    volume: 0.78,
    intensity: 0.88,
    mode: "expressive",
  };

  public getSettings(): SquishyAudioSettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<SquishyAudioSettings>) {
    this.settings = { ...this.settings, ...partial };
    this.applyMasterLevel();
  }

  public async unlock(): Promise<boolean> {
    if (typeof window === "undefined") return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx({ latencyHint: "interactive" });
      this.buildGraph(this.ctx);
    }

    if (this.ctx.state === "suspended") {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    this.applyMasterLevel();
    return this.ctx.state === "running";
  }

  public suspendIfNeeded() {
    if (this.ctx && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    }
  }

  private buildGraph(ctx: AudioContext) {
    if (this.initialized) return;
    this.initialized = true;

    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 6;
    this.compressor.attack.value = 0.002;
    this.compressor.release.value = 0.1;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0;

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // 1. Broadband noise buffer used exclusively inside brief swept bandpass squelch bursts (never continuous)
    const len = ctx.sampleRate * 2;
    this.whiteBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const wData = this.whiteBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    // 2. Sparse sticky Poisson impulse buffer for wet crackle / stiction peel ("vıcık çıtırtı")
    this.stickyCrackleBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const cData = this.stickyCrackleBuffer.getChannelData(0);
    let decay = 0;
    for (let i = 0; i < len; i++) {
      if (Math.random() < 0.0032) {
        decay = (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.55);
      }
      cData[i] = decay;
      decay *= 0.92;
    }
  }

  private applyMasterLevel() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const modeScale = this.settings.mode === "expressive" ? 1.0 : 0.48;
    const target = this.settings.enabled
      ? this.settings.volume * this.settings.intensity * modeScale
      : 0;
    this.masterGain.gain.setTargetAtTime(target, now, 0.02);
  }

  public syncTelemetry(t: PhysicsTelemetry) {
    if (!this.ctx || this.ctx.state !== "running" || !this.settings.enabled) {
      this.prevGrabbing = t.isGrabbing;
      this.prevCompression = t.compressionDepth;
      this.prevStretch = t.stretchRatio;
      return;
    }

    const now = this.ctx.currentTime;
    const compressionDelta = Math.abs(t.compressionDepth - this.prevCompression);
    const stretchDelta = Math.abs(t.stretchRatio - this.prevStretch);
    const activeMotion = Math.min(
      1,
      t.dragVelocity * 1.15 + t.deformationVelocity * 0.8 + compressionDelta * 7 + stretchDelta * 7
    );

    // 1. Initial grab suction contact ("puck / squelch")
    if (!this.prevGrabbing && t.isGrabbing) {
      this.triggerWetSquelchBurst(
        t.materialId,
        0.55 + t.appliedPressure * 0.4,
        "compress",
        t.panX
      );
      this.triggerHelmholtzBubbles(t.materialId, 2, 0.65, t.panX);
    }

    // 2. Active squeezing / dragging -> periodic short wet squelch bursts + sticky pops (no steady wind loop)
    const squelchCooldown = t.isGrabbing ? 0.085 + (1 - Math.min(0.9, activeMotion)) * 0.11 : 0.16;
    if (activeMotion > 0.075 && now - this.lastSquelchAt > squelchCooldown) {
      this.lastSquelchAt = now;
      const phase =
        t.stretchRatio > 0.18 || stretchDelta > compressionDelta ? "stretch" : "compress";
      this.triggerWetSquelchBurst(
        t.materialId,
        Math.min(1, 0.35 + activeMotion * 0.75 + t.appliedPressure * 0.25),
        phase,
        t.panX
      );
    }

    // 3. Viscous micro-bubbles during deformation & post-release jiggle wobble
    const bubbleDrive = t.isGrabbing ? activeMotion : t.oscillationAmplitude * 0.9;
    const bubbleCooldown = 0.055 + (1 - Math.min(0.92, bubbleDrive)) * 0.095;
    if (bubbleDrive > 0.08 && now - this.lastBubbleAt > bubbleCooldown) {
      this.lastBubbleAt = now;
      this.triggerHelmholtzBubbles(
        t.materialId,
        t.isGrabbing ? 2 : 1,
        Math.min(1, bubbleDrive + t.appliedPressure * 0.2),
        t.panX
      );
    }

    // 4. Release vacuum break -> distinctive wet release squelch + popping bubbles
    if (this.prevGrabbing && !t.isGrabbing) {
      const strain = Math.max(t.compressionDepth, t.stretchRatio, 0.35);
      this.triggerWetSquelchBurst(t.materialId, Math.min(1, 0.45 + strain * 0.6), "release", t.panX);
      this.triggerHelmholtzBubbles(t.materialId, 3, strain, t.panX);
    }

    // 5. Collision impact
    if (t.collisionImpulse > 0.1 && now - this.lastCollisionAt > 0.085) {
      this.lastCollisionAt = now;
      this.triggerCollisionWetImpact(t.materialId, t.collisionImpulse, t.panX);
    }

    this.prevGrabbing = t.isGrabbing;
    this.prevCompression = t.compressionDepth;
    this.prevStretch = t.stretchRatio;
  }

  /**
   * Short gated bandpass-swept goo burst + sticky Poisson crackle (zero continuous wind).
   */
  private triggerWetSquelchBurst(
    materialId: MaterialPresetId,
    intensity: number,
    phase: "compress" | "stretch" | "release",
    panX: number
  ) {
    if (!this.ctx || !this.compressor || !this.whiteBuffer || !this.stickyCrackleBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const isFoam = materialId === "memory-foam";
    const isRubber = materialId === "rubber";

    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-0.85, Math.min(0.85, panX + (Math.random() - 0.5) * 0.18));
    pan.connect(this.compressor);

    // A) Short swept bandpass slime squelch burst (70ms - 190ms)
    const dur = isFoam ? 0.19 : phase === "stretch" ? 0.16 : 0.11;
    const noise = ctx.createBufferSource();
    noise.buffer = isFoam ? this.whiteBuffer : this.stickyCrackleBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = isFoam ? "lowpass" : "bandpass";
    filter.Q.value = isFoam ? 1.2 : isRubber ? 4.8 : 5.5 + intensity * 4.0;

    const jitter = 0.85 + Math.random() * 0.35;
    if (phase === "compress") {
      filter.frequency.setValueAtTime((isFoam ? 620 : 1250) * jitter, now);
      filter.frequency.exponentialRampToValueAtTime((isFoam ? 220 : 310) * jitter, now + dur);
    } else if (phase === "stretch") {
      filter.frequency.setValueAtTime(340 * jitter, now);
      filter.frequency.exponentialRampToValueAtTime(1950 * jitter, now + dur * 0.75);
      filter.frequency.exponentialRampToValueAtTime(620 * jitter, now + dur);
    } else {
      // release vacuum snap sweeps sharply upward then drops cleanly
      filter.frequency.setValueAtTime(280 * jitter, now);
      filter.frequency.exponentialRampToValueAtTime(2100 * jitter, now + dur * 0.45);
      filter.frequency.exponentialRampToValueAtTime(420 * jitter, now + dur);
    }

    const nGain = ctx.createGain();
    const peak = Math.min(0.45, (isFoam ? 0.16 : 0.28) * intensity);
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(peak, now + 0.014);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(pan);
    const startOffset = Math.random() * 1.4;
    noise.start(now, startOffset, dur + 0.03);

    // B) Wet suction "puck / snap" pitch-dropped sine body (25-65ms)
    if (!isFoam) {
      const puck = ctx.createOscillator();
      const puckGain = ctx.createGain();
      puck.type = "sine";
      const startF =
        (phase === "release" ? 420 : phase === "stretch" ? 310 : 250) * jitter;
      const endF = (isRubber ? 95 : 58) * jitter;
      const puckDur = 0.055 + intensity * 0.035;

      puck.frequency.setValueAtTime(startF, now);
      puck.frequency.exponentialRampToValueAtTime(Math.max(40, endF), now + puckDur);

      puckGain.gain.setValueAtTime(0.0001, now);
      puckGain.gain.linearRampToValueAtTime(Math.min(0.32, 0.14 * intensity), now + 0.006);
      puckGain.gain.exponentialRampToValueAtTime(0.0001, now + puckDur);

      puck.connect(puckGain);
      puckGain.connect(pan);
      puck.start(now);
      puck.stop(now + puckDur + 0.015);
    }
  }

  /**
   * Classic Andy Farnell / Helmholtz resonant bubble pops for wet jelly & slime pockets.
   */
  private triggerHelmholtzBubbles(
    materialId: MaterialPresetId,
    count: number,
    intensity: number,
    panX: number
  ) {
    if (!this.ctx || !this.compressor) return;
    if (materialId === "memory-foam") return;
    const preset = MATERIAL_PRESETS[materialId] ?? MATERIAL_PRESETS.silicone;
    const wetness =
      materialId === "rubber"
        ? 0.25
        : Math.max(0.55, preset.audio.fluidBubbleAmount);

    const ctx = this.ctx;
    const now = ctx.currentTime;

    for (let i = 0; i < count; i++) {
      const delay = i * (0.018 + Math.random() * 0.034);
      const t0 = now + delay;
      const dur = 0.022 + Math.random() * 0.026;

      const bubble = ctx.createOscillator();
      const bGain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-0.85, Math.min(0.85, panX + (Math.random() - 0.5) * 0.35));

      const fTarget =
        (materialId === "gel" || materialId === "liquid" ? 680 : 520) +
        Math.random() * 1150;
      bubble.type = "sine";
      // Helmholtz bubble signature: fast upward pitch chirp on meniscus pinch
      bubble.frequency.setValueAtTime(fTarget * 0.52, t0);
      bubble.frequency.exponentialRampToValueAtTime(fTarget * 1.12, t0 + dur);

      const amp = Math.min(0.24, (0.07 + intensity * 0.14) * wetness);
      bGain.gain.setValueAtTime(0.0001, t0);
      bGain.gain.linearRampToValueAtTime(amp, t0 + 0.004);
      bGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      bubble.connect(bGain);
      bGain.connect(pan);
      pan.connect(this.compressor);

      bubble.start(t0);
      bubble.stop(t0 + dur + 0.015);
    }
  }

  private triggerCollisionWetImpact(materialId: MaterialPresetId, impulse: number, panX: number) {
    this.triggerWetSquelchBurst(materialId, Math.min(1, impulse * 0.9), "compress", panX);
    this.triggerHelmholtzBubbles(materialId, 2, impulse, panX);
  }

  /**
   * Short wet squish & sticky snap when interacting with any UI element in Squishy World.
   */
  public triggerUiSquish(materialId: MaterialPresetId = "silicone", strength = 0.6) {
    if (!this.settings.enabled || !this.ctx || this.ctx.state !== "running") {
      return;
    }
    const now = this.ctx.currentTime;
    if (now - this.lastUiAt < 0.055) return;
    this.lastUiAt = now;

    const pan = (Math.random() - 0.5) * 0.3;
    this.triggerWetSquelchBurst(materialId, strength * 0.72, "compress", pan);
    this.triggerHelmholtzBubbles(materialId, 2, strength * 0.7, pan);
  }

  public triggerWorldTransition(direction: "enter" | "exit") {
    if (!this.settings.enabled || !this.ctx || this.ctx.state !== "running") {
      return;
    }
    this.triggerWetSquelchBurst("gel", direction === "enter" ? 0.95 : 0.65, "release", 0);
    this.triggerHelmholtzBubbles("liquid", direction === "enter" ? 5 : 3, 0.9, 0);
  }
}

export const squishyAudio = new SquishyAudioEngine();
