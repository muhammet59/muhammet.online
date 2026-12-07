"use client";

import { MATERIAL_PRESETS } from "./materials";
import type { MaterialPresetId, PhysicsTelemetry, SquishyAudioSettings } from "./types";

/**
 * Procedural Organic Tactile Web Audio Engine.
 * Eliminates robotic continuous oscillator hums in favor of dual-formant swept
 * wet/rubbery noise textures, micro-bubble squelch grains, air-puff damping
 * (for memory foam), and physical impulse/rebound responses synchronized to
 * Rapier soft-body physics telemetry.
 */
class SquishyAudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private panner: StereoPannerNode | null = null;

  // Continuous Organic Noise Beds (dual parallel formant bands for wet/rubbery texture)
  private noiseSource: AudioBufferSourceNode | null = null;
  private bodyBandFilter: BiquadFilterNode | null = null;
  private bodyBandGain: GainNode | null = null;

  private wetFormantFilter: BiquadFilterNode | null = null;
  private wetFormantGain: GainNode | null = null;

  private airFoamFilter: BiquadFilterNode | null = null;
  private airFoamGain: GainNode | null = null;

  private initialized = false;
  private prevGrabbing = false;
  private lastCollisionAt = 0;
  private lastUiAt = 0;
  private lastGrainAt = 0;

  private settings: SquishyAudioSettings = {
    enabled: true,
    volume: 0.75,
    intensity: 0.85,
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
    this.compressor.ratio.value = 5.5;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.12;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0;

    this.panner = ctx.createStereoPanner();
    this.panner.pan.value = 0;

    this.panner.connect(this.compressor);
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Rich pink/brown organic noise buffer (zero periodic tone artifacts)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      data[i] = (b0 + b1 + b2 + b3 + white * 0.09) * 0.22;
    }

    this.noiseSource = ctx.createBufferSource();
    this.noiseSource.buffer = noiseBuffer;
    this.noiseSource.loop = true;

    // 1. Low-mid squishy body friction & pressure displacement bed
    this.bodyBandFilter = ctx.createBiquadFilter();
    this.bodyBandFilter.type = "bandpass";
    this.bodyBandFilter.frequency.value = 260;
    this.bodyBandFilter.Q.value = 4.5;

    this.bodyBandGain = ctx.createGain();
    this.bodyBandGain.gain.value = 0;

    // 2. High-Q wet squelch formant swept continuously by squeeze speed & stretch
    this.wetFormantFilter = ctx.createBiquadFilter();
    this.wetFormantFilter.type = "bandpass";
    this.wetFormantFilter.frequency.value = 820;
    this.wetFormantFilter.Q.value = 9.5;

    this.wetFormantGain = ctx.createGain();
    this.wetFormantGain.gain.value = 0;

    // 3. Soft open-cell air-escape bed (prominent for Memory Foam / soft squeeze)
    this.airFoamFilter = ctx.createBiquadFilter();
    this.airFoamFilter.type = "lowpass";
    this.airFoamFilter.frequency.value = 640;
    this.airFoamFilter.Q.value = 0.9;

    this.airFoamGain = ctx.createGain();
    this.airFoamGain.gain.value = 0;

    this.noiseSource.connect(this.bodyBandFilter);
    this.bodyBandFilter.connect(this.bodyBandGain);
    this.bodyBandGain.connect(this.panner);

    this.noiseSource.connect(this.wetFormantFilter);
    this.wetFormantFilter.connect(this.wetFormantGain);
    this.wetFormantGain.connect(this.panner);

    this.noiseSource.connect(this.airFoamFilter);
    this.airFoamFilter.connect(this.airFoamGain);
    this.airFoamGain.connect(this.panner);

    this.noiseSource.start();
  }

  private applyMasterLevel() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const modeScale = this.settings.mode === "expressive" ? 1.0 : 0.45;
    const target = this.settings.enabled
      ? this.settings.volume * this.settings.intensity * modeScale
      : 0;
    this.masterGain.gain.setTargetAtTime(target, now, 0.025);
  }

  public syncTelemetry(t: PhysicsTelemetry) {
    if (!this.ctx || this.ctx.state !== "running" || !this.settings.enabled) {
      this.prevGrabbing = t.isGrabbing;
      return;
    }

    const now = this.ctx.currentTime;
    const preset = MATERIAL_PRESETS[t.materialId] ?? MATERIAL_PRESETS.silicone;
    const isFoam = t.materialId === "memory-foam";
    const isRubber = t.materialId === "rubber";
    const wetness = preset.audio.fluidBubbleAmount;

    if (this.panner) {
      this.panner.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, t.panX)), now, 0.02);
    }

    // Active kinetic excitation: silence when completely still, expressive during squeeze/drag/wobble
    const kineticEnergy = Math.min(
      1,
      t.deformationVelocity * 0.9 + t.dragVelocity * 1.15 + (t.isGrabbing ? t.appliedPressure * 0.16 : 0)
    );

    // 1. Body displacement texture
    if (this.bodyBandFilter && this.bodyBandGain) {
      const bodyCutoff =
        165 + t.compressionDepth * 190 + t.stretchRatio * 240 + t.deformationVelocity * 280;
      this.bodyBandFilter.frequency.setTargetAtTime(bodyCutoff, now, 0.02);
      this.bodyBandFilter.Q.setTargetAtTime(isFoam ? 1.4 : isRubber ? 6.5 : 5.2, now, 0.025);

      const level = isFoam
        ? kineticEnergy * 0.12
        : Math.min(0.45, kineticEnergy * (0.28 + t.appliedPressure * 0.22));
      this.bodyBandGain.gain.setTargetAtTime(level, now, 0.02);
    }

    // 2. Wet Formant Sweeper (creates authentic glossy silicone / slime squelch sweep without oscillator buzz)
    if (this.wetFormantFilter && this.wetFormantGain) {
      const sweep =
        (isRubber ? 1050 : 480) +
        t.dragVelocity * 1350 +
        t.stretchRatio * 720 -
        t.compressionDepth * 160;
      this.wetFormantFilter.frequency.setTargetAtTime(Math.max(240, Math.min(3400, sweep)), now, 0.016);
      this.wetFormantFilter.Q.setTargetAtTime(isFoam ? 1.8 : 7.5 + wetness * 5.5, now, 0.02);

      const wetDrive = isFoam
        ? 0.02 * kineticEnergy
        : Math.min(0.42, (t.dragVelocity * 0.34 + t.deformationVelocity * 0.24) * (0.45 + wetness * 0.7));
      this.wetFormantGain.gain.setTargetAtTime(wetDrive, now, 0.018);
    }

    // 3. Soft Air-Displacement Bed (especially audible on Memory Foam & slow squeezes)
    if (this.airFoamFilter && this.airFoamGain) {
      const foamCutoff = 320 + t.deformationVelocity * 680 + t.appliedPressure * 240;
      this.airFoamFilter.frequency.setTargetAtTime(foamCutoff, now, 0.03);
      const foamLevel = isFoam
        ? Math.min(0.5, kineticEnergy * 0.45 + (t.isGrabbing ? 0.06 : 0))
        : Math.min(0.14, kineticEnergy * 0.1);
      this.airFoamGain.gain.setTargetAtTime(foamLevel, now, 0.025);
    }

    // 4. Organic Wet Micro-Bubble / Squelch Grains (discrete stochastic wet droplets, NOT a continuous beep!)
    const bubbleActivity = Math.max(
      t.isGrabbing ? t.dragVelocity * 0.9 + t.deformationVelocity * 0.7 : t.oscillationAmplitude * 0.65
    );
    const grainInterval = 0.042 + (1 - Math.min(0.95, bubbleActivity)) * 0.09;
    if (
      !isFoam &&
      bubbleActivity > 0.08 &&
      now - this.lastGrainAt > grainInterval &&
      (wetness > 0.05 || t.materialId === "polymer" || t.materialId === "silicone")
    ) {
      this.lastGrainAt = now;
      this.triggerWetMicroGrain(t.materialId, bubbleActivity, t.stretchRatio, t.panX);
    }

    // 5. Release edge -> organic elastic air/gel rebound
    if (this.prevGrabbing && !t.isGrabbing && (t.compressionDepth > 0.06 || t.stretchRatio > 0.06)) {
      this.triggerOrganicRelease(t.materialId, Math.max(t.compressionDepth, t.stretchRatio), t.panX);
    }
    this.prevGrabbing = t.isGrabbing;

    // 6. Collision impact edge
    if (t.collisionImpulse > 0.1 && now - this.lastCollisionAt > 0.08) {
      this.lastCollisionAt = now;
      this.triggerCollisionImpact(t.materialId, t.collisionImpulse, t.panX);
    }
  }

  /**
   * Short (16-38ms) upward-swept wet droplet resonance buried beneath soft bandpass warmth.
   */
  private triggerWetMicroGrain(
    materialId: MaterialPresetId,
    activity: number,
    stretch: number,
    panX: number
  ) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const preset = MATERIAL_PRESETS[materialId] ?? MATERIAL_PRESETS.silicone;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-0.85, Math.min(0.85, panX + (Math.random() - 0.5) * 0.25));

    const dur = 0.018 + Math.random() * 0.022;
    const jitter = 0.82 + Math.random() * 0.42;
    const base =
      (materialId === "liquid" || materialId === "gel" ? 210 : 165) * jitter +
      stretch * 140;

    // Classic fast liquid meniscus pitch-up squelch
    osc.type = "sine";
    osc.frequency.setValueAtTime(base * 0.72, now);
    osc.frequency.exponentialRampToValueAtTime(Math.min(1800, base * 1.95), now + dur);

    filter.type = "bandpass";
    filter.frequency.value = Math.min(2200, base * 1.5);
    filter.Q.value = 3.2 + preset.audio.fluidBubbleAmount * 3.5;

    const level = Math.min(
      0.16,
      (0.035 + activity * 0.08) * (0.4 + preset.audio.fluidBubbleAmount * 0.75)
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(pan);
    pan.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + dur + 0.015);
  }

  private triggerOrganicRelease(materialId: MaterialPresetId, strain: number, panX: number) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const isFoam = materialId === "memory-foam";

    // Two staggered soft wet release pops + filtered air rebound puff
    const count = isFoam ? 1 : materialId === "gel" || materialId === "liquid" ? 3 : 2;
    for (let k = 0; k < count; k++) {
      const delay = k * 0.042;
      const t0 = now + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-0.85, Math.min(0.85, panX));

      const f0 = (isFoam ? 95 : 145 + k * 55) * (0.9 + strain * 0.35);
      const dur = isFoam ? 0.14 : 0.055;
      osc.type = "sine";
      osc.frequency.setValueAtTime(f0 * 0.85, t0);
      osc.frequency.exponentialRampToValueAtTime(f0 * (isFoam ? 0.65 : 1.75), t0 + dur);

      filter.type = "lowpass";
      filter.frequency.value = isFoam ? 280 : 950;
      filter.Q.value = isFoam ? 0.8 : 4.0;

      const amp = Math.min(0.18, (0.055 + strain * 0.09) / (k + 1));
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(amp, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(pan);
      pan.connect(this.masterGain);

      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }
  }

  private triggerCollisionImpact(materialId: MaterialPresetId, impulse: number, panX: number) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const preset = MATERIAL_PRESETS[materialId] ?? MATERIAL_PRESETS.silicone;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-0.85, Math.min(0.85, panX));

    osc.type = "sine";
    const startPitch = preset.audio.impactPitch * (1.1 + impulse * 0.3);
    osc.frequency.setValueAtTime(startPitch, now);
    osc.frequency.exponentialRampToValueAtTime(startPitch * 0.42, now + 0.095);

    filter.type = "lowpass";
    filter.frequency.value = 460 + impulse * 380;
    filter.Q.value = 2.4;

    const level = Math.min(0.24, impulse * 0.22);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(pan);
    pan.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.16);

    if (preset.audio.fluidBubbleAmount > 0.25) {
      this.triggerWetMicroGrain(materialId, impulse, 0.2, panX);
    }
  }

  /**
   * Short organic wet squish / foam puff when pressing ANY DOM element in Squishy World.
   */
  public triggerUiSquish(materialId: MaterialPresetId = "silicone", strength = 0.5) {
    if (!this.settings.enabled || !this.ctx || this.ctx.state !== "running" || !this.masterGain) {
      return;
    }
    const now = this.ctx.currentTime;
    if (now - this.lastUiAt < 0.05) return;
    this.lastUiAt = now;

    if (materialId === "memory-foam") {
      this.triggerOrganicRelease(materialId, strength * 0.6, 0);
      return;
    }
    this.triggerWetMicroGrain(materialId, strength, strength * 0.4, (Math.random() - 0.5) * 0.35);
  }

  public triggerWorldTransition(direction: "enter" | "exit") {
    if (!this.settings.enabled || !this.ctx || this.ctx.state !== "running" || !this.masterGain) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Gentle multi-droplet splash cascade without harsh synth tones
    const steps = direction === "enter" ? 4 : 2;
    for (let i = 0; i < steps; i++) {
      const t0 = now + i * 0.055;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sine";
      const base = direction === "enter" ? 130 + i * 55 : 240 - i * 65;
      osc.frequency.setValueAtTime(base * 0.8, t0);
      osc.frequency.exponentialRampToValueAtTime(base * 1.75, t0 + 0.09);

      filter.type = "bandpass";
      filter.frequency.value = base * 1.4;
      filter.Q.value = 3.2;

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    }
  }
}

export const squishyAudio = new SquishyAudioEngine();
