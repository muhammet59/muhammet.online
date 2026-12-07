export type WorldIdentity = "original" | "squishy";

export type SquishyTransitionPhase =
  | "idle"
  | "compressing"
  | "morphing"
  | "settling"
  | "exiting";

export type MaterialPresetId =
  | "silicone"
  | "rubber"
  | "gel"
  | "memory-foam"
  | "polymer"
  | "liquid";

export type SquishyShapeKind = "sphere" | "cushion" | "capsule";

export type SoundMode = "expressive" | "subtle";

export interface MaterialPreset {
  id: MaterialPresetId;
  name: { en: string; tr: string };
  tagline: { en: string; tr: string };
  /** Physics parameters applied directly to Rapier SoftBodyMaterial & solver */
  physics: {
    cellModel: "Volume" | "Corotational" | "NeoHookean";
    naturalFrequency: number;
    dampingRatio: number;
    edgeFrequency: number;
    bendFrequency: number;
    volumeFrequency: number;
    shapeMatchingFrequency: number;
    shapeMatchingEnabled: boolean;
    volumePreservation: boolean;
    volumeFactor: number;
    youngModulus: number;
    poissonRatio: number;
    elasticDampingRatio: number;
    linearDamping: number;
    plasticYield: number;
    plasticCreep: number;
    plasticMax: number;
    restitution: number;
    friction: number;
    gravityScale: number;
    mass: number;
    indentScale: number;
    grabRadiusFactor: number;
  };
  /** Physically calibrated optical properties for Three.js MeshPhysicalMaterial */
  optics: {
    colorHex: string;
    emissiveHex: string;
    emissiveIntensity: number;
    attenuationHex: string;
    roughness: number;
    metalness: number;
    clearcoat: number;
    clearcoatRoughness: number;
    transmission: number;
    thickness: number;
    ior: number;
    iridescence: number;
    iridescenceIOR: number;
    sheen: number;
    sheenColorHex: string;
    sheenRoughness: number;
  };
  /** Continuous acoustic synthesis timbre profile */
  audio: {
    baseFreq: number;
    stretchFreqBoost: number;
    compressFilterCutoff: number;
    resonanceQ: number;
    frictionBandFreq: number;
    frictionGain: number;
    wobbleDepth: number;
    reboundDecay: number;
    impactPitch: number;
    fluidBubbleAmount: number;
  };
}

export interface PhysicsTelemetry {
  compressionDepth: number;
  appliedPressure: number;
  deformationVelocity: number;
  stretchRatio: number;
  dragVelocity: number;
  panX: number;
  contactArea: number;
  collisionImpulse: number;
  reboundVelocity: number;
  oscillationAmplitude: number;
  materialId: MaterialPresetId;
  activeObjectKind: SquishyShapeKind;
  isGrabbing: boolean;
  pointerCount: number;
  pressureSource: "hardware" | "virtual";
}

export interface SquishyAudioSettings {
  enabled: boolean;
  volume: number;
  intensity: number;
  mode: SoundMode;
}
