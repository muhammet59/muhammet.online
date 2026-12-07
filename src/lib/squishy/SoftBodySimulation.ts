"use client";

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type RapierNamespace from "@dimforge/rapier3d-compat";
import type { SoftBody, World } from "@dimforge/rapier3d-compat";
import { loadRapier } from "./rapierLoader";
import { MATERIAL_PRESETS } from "./materials";
import type { MaterialPresetId, PhysicsTelemetry, SquishyShapeKind } from "./types";

interface GrabCluster {
  pointerId: number;
  bodyIndex: number;
  particles: { index: number; weight: number; offset: THREE.Vector3 }[];
  anchorStart: THREE.Vector3;
  targetPoint: THREE.Vector3;
  normal: THREE.Vector3;
  dragPlane: THREE.Plane;
  downAt: number;
  lastMoveAt: number;
  lastClientX: number;
  lastClientY: number;
  rawPressure: number;
  pressureSource: "hardware" | "virtual";
  dragSpeed: number;
  maxIndent: number;
}

interface SimBodyEntry {
  softBody: SoftBody;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  shape: SquishyShapeKind;
  radius: number;
  prevCenterY: number;
  prevAvgSpeed: number;
  restPositions: Float32Array;
}

export interface SimulationOptions {
  container: HTMLElement;
  initialMaterial?: MaterialPresetId;
  initialShape?: SquishyShapeKind;
  floatingMode?: boolean;
  adaptiveQuality?: "high" | "mobile";
  onTelemetry?: (telemetry: PhysicsTelemetry) => void;
  onWebGLError?: () => void;
}

/**
 * Real-time soft-body physics & Three.js studio renderer using Rapier 3D SoftBodies.
 */
export class SoftBodySimulation {
  private container: HTMLElement;
  private rapier!: typeof RapierNamespace;
  private world!: World;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private pmremEnvTarget: THREE.WebGLRenderTarget | null = null;
  private raycaster = new THREE.Raycaster();

  private bodies: SimBodyEntry[] = [];
  private grabs = new Map<number, GrabCluster>();

  private materialId: MaterialPresetId;
  private shapeKind: SquishyShapeKind;
  private floatingMode: boolean;
  private adaptiveQuality: "high" | "mobile";
  private onTelemetry?: (telemetry: PhysicsTelemetry) => void;
  private onWebGLError?: () => void;

  private rafId: number | null = null;
  private lastFrameTime = 0;
  private disposed = false;
  private paused = false;
  private hitImpulseAccum = 0;
  private smoothedPressure = 0;
  private smoothedDragVel = 0;
  private latestTelemetry: PhysicsTelemetry;

  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.PointLight;
  private fillLight!: THREE.PointLight;

  constructor(opts: SimulationOptions) {
    this.container = opts.container;
    this.materialId = opts.initialMaterial ?? "silicone";
    this.shapeKind = opts.initialShape ?? "sphere";
    this.floatingMode = Boolean(opts.floatingMode);
    this.adaptiveQuality = opts.adaptiveQuality ?? "high";
    this.onTelemetry = opts.onTelemetry;
    this.onWebGLError = opts.onWebGLError;

    this.latestTelemetry = {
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
      materialId: this.materialId,
      activeObjectKind: this.shapeKind,
      isGrabbing: false,
      pointerCount: 0,
      pressureSource: "virtual",
    };
  }

  public async mount(): Promise<boolean> {
    if (this.disposed) return false;
    try {
      this.rapier = await loadRapier();
      if (this.disposed) return false;

      const width = Math.max(120, this.container.clientWidth);
      const height = Math.max(120, this.container.clientHeight);

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.adaptiveQuality === "mobile" ? 1.75 : 2));
      this.renderer.setSize(width, height);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.shadowMap.enabled = !this.floatingMode;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.renderer.domElement.style.width = "100%";
      this.renderer.domElement.style.height = "100%";
      this.renderer.domElement.style.display = "block";
      this.renderer.domElement.style.touchAction = "none";
      this.container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();

      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new RoomEnvironment();
      this.pmremEnvTarget = pmrem.fromScene(envScene, 0.035);
      this.scene.environment = this.pmremEnvTarget.texture;
      envScene.dispose();
      pmrem.dispose();

      const fov = this.floatingMode ? 34 : 40;
      this.camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 40);
      this.camera.position.set(0, this.floatingMode ? 0.02 : 0.75, this.floatingMode ? 3.95 : 4.9);
      this.camera.lookAt(0, this.floatingMode ? 0 : -0.15, 0);

      this.setupLights();
      this.createPhysicsWorld();
      this.spawnSoftObject(this.shapeKind, { x: 0, y: this.floatingMode ? 0 : 0.35, z: 0 });
      this.bindEvents();

      this.lastFrameTime = performance.now();
      this.startLoop();
      return true;
    } catch {
      this.onWebGLError?.();
      return false;
    }
  }

  private setupLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambient);

    this.keyLight = new THREE.DirectionalLight(0xfff5fb, 2.2);
    this.keyLight.position.set(3.2, 5.2, 4.2);
    if (!this.floatingMode) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.bias = -0.001;
    }
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(0x7ef9e2, 4.5, 16);
    this.rimLight.position.set(-3.2, 2.0, -2.5);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.PointLight(0xff6b9d, 4.0, 16);
    this.fillLight.position.set(3.2, -1.2, 2.8);
    this.scene.add(this.fillLight);

    if (!this.floatingMode) {
      const floorGeo = new THREE.CircleGeometry(4.4, 48);
      const floorMat = new THREE.ShadowMaterial({ opacity: 0.28 });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = -1.45;
      floorMesh.receiveShadow = true;
      this.scene.add(floorMesh);
    }
  }

  private createPhysicsWorld() {
    const R = this.rapier;
    const gravityY = this.floatingMode ? 0 : -8.5;
    this.world = new R.World({ x: 0, y: gravityY, z: 0 });
    this.world.integrationParameters.dt = 1 / 60;
    this.world.integrationParameters.numSolverIterations = 6;
    this.world.integrationParameters.softBodiesMaxExtraSubsteps = 2;

    if (!this.floatingMode) {
      // Bounded tactile tray floor & invisible walls so objects collide, bounce, and stay on stage
      this.world.createCollider(
        R.ColliderDesc.cuboid(5, 0.3, 5).setTranslation(0, -1.75, 0).setRestitution(0.45).setFriction(0.7)
      );
      this.world.createCollider(R.ColliderDesc.cuboid(0.3, 4, 5).setTranslation(-2.85, 0.8, 0));
      this.world.createCollider(R.ColliderDesc.cuboid(0.3, 4, 5).setTranslation(2.85, 0.8, 0));
      this.world.createCollider(R.ColliderDesc.cuboid(5, 4, 0.3).setTranslation(0, 0.8, -2.2));
      this.world.createCollider(R.ColliderDesc.cuboid(5, 4, 0.3).setTranslation(0, 0.8, 2.2));
    }
  }

  private buildMaterialFromPreset(presetId: MaterialPresetId) {
    const R = this.rapier;
    const preset = MATERIAL_PRESETS[presetId];
    const p = preset.physics;
    const mat = new R.SoftBodyMaterial();
    mat.edgeSoftness = { naturalFrequency: p.edgeFrequency, dampingRatio: p.dampingRatio };
    mat.bendSoftness = { naturalFrequency: p.bendFrequency, dampingRatio: p.dampingRatio };
    mat.volumeSoftness = { naturalFrequency: p.volumeFrequency, dampingRatio: p.dampingRatio };
    mat.shapeMatchingSoftness = { naturalFrequency: p.shapeMatchingFrequency, dampingRatio: p.dampingRatio };
    mat.youngModulus = p.youngModulus;
    mat.poissonRatio = p.poissonRatio;
    mat.elasticDampingRatio = p.elasticDampingRatio;
    mat.plasticYield = p.plasticYield;
    mat.plasticCreep = p.plasticCreep;
    mat.plasticMax = p.plasticMax;
    return mat;
  }

  private buildVisualMaterial(presetId: MaterialPresetId): THREE.MeshPhysicalMaterial {
    const o = MATERIAL_PRESETS[presetId].optics;
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(o.colorHex),
      emissive: new THREE.Color(o.emissiveHex),
      emissiveIntensity: o.emissiveIntensity,
      attenuationColor: new THREE.Color(o.attenuationHex),
      roughness: o.roughness,
      metalness: o.metalness,
      clearcoat: o.clearcoat,
      clearcoatRoughness: o.clearcoatRoughness,
      transmission: this.adaptiveQuality === "mobile" ? o.transmission * 0.65 : o.transmission,
      thickness: o.thickness,
      ior: o.ior,
      iridescence: o.iridescence,
      iridescenceIOR: o.iridescenceIOR,
      sheen: o.sheen,
      sheenColor: new THREE.Color(o.sheenColorHex),
      sheenRoughness: o.sheenRoughness,
      side: THREE.FrontSide,
    });
  }

  public setMaterial(presetId: MaterialPresetId) {
    this.materialId = presetId;
    if (!this.rapier || !this.world || this.disposed || !this.bodies.length) return;
    const preset = MATERIAL_PRESETS[presetId];
    const mat = this.buildMaterialFromPreset(presetId);

    for (const entry of this.bodies) {
      entry.softBody.setMaterial(mat);
      entry.softBody.enableVolumePreservation(preset.physics.volumePreservation);
      entry.softBody.setVolumeFactor(preset.physics.volumeFactor);
      entry.softBody.wakeUp();

      const nextVis = this.buildVisualMaterial(presetId);
      entry.mesh.material.dispose();
      entry.mesh.material = nextVis;
    }
  }

  public setShape(kind: SquishyShapeKind) {
    this.shapeKind = kind;
    if (!this.rapier || !this.world || this.disposed) return;
    this.clearAllBodies();
    this.spawnSoftObject(kind, { x: 0, y: this.floatingMode ? 0 : 0.35, z: 0 });
  }

  public dropExtraObject() {
    if (this.floatingMode || !this.rapier || !this.world || this.disposed) return;
    if (this.bodies.length >= 3) {
      // Keep simulation smooth by recycling oldest secondary body
      const oldest = this.bodies.splice(1, 1)[0];
      if (oldest) {
        this.scene.remove(oldest.mesh);
        oldest.mesh.geometry.dispose();
        oldest.mesh.material.dispose();
        this.world.removeSoftBody(oldest.softBody);
      }
    }
    const offsetX = (Math.random() - 0.5) * 1.4;
    this.spawnSoftObject(this.shapeKind, { x: offsetX, y: 2.0, z: (Math.random() - 0.5) * 0.4 }, 0.72);
  }

  public triggerPokePulse(strength = 0.75) {
    const entry = this.bodies[0];
    if (!entry) return;
    const positions = entry.softBody.particlePositions();
    if (positions.length < 3) return;
    entry.softBody.wakeUp();
    entry.softBody.applyRadialImpulse(
      { x: 0, y: entry.prevCenterY, z: entry.radius * 0.72 },
      -strength * 5.2,
      entry.radius * 0.85,
      true
    );
    this.hitImpulseAccum = Math.min(1, this.hitImpulseAccum + strength * 0.55);
  }

  private clearAllBodies() {
    this.releaseAllGrabs();
    for (const entry of this.bodies) {
      this.scene.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      entry.mesh.material.dispose();
      this.world.removeSoftBody(entry.softBody);
    }
    this.bodies = [];
  }

  private spawnSoftObject(
    kind: SquishyShapeKind,
    center: { x: number; y: number; z: number },
    scale = 1
  ) {
    const R = this.rapier;
    const preset = MATERIAL_PRESETS[this.materialId];
    const p = preset.physics;

    const baseRadius = (this.floatingMode ? 1.05 : 1.08) * scale;
    const useHighSubdiv = !this.floatingMode && this.adaptiveQuality === "high" && this.bodies.length === 0;

    let desc: ReturnType<typeof R.SoftBodyDesc.sphere>;
    if (kind === "cushion") {
      desc = R.SoftBodyDesc.cuboid(
        center,
        { x: 0.92 * scale, y: 0.58 * scale, z: 0.92 * scale },
        5,
        4,
        5
      );
    } else if (kind === "capsule") {
      const capGeo = new THREE.CapsuleGeometry(0.56 * scale, 0.85 * scale, 4, 14);
      const posAttr = capGeo.getAttribute("position");
      const verts = new Float32Array(posAttr.array.length);
      for (let i = 0; i < posAttr.count; i++) {
        verts[i * 3] = posAttr.getX(i) + center.x;
        verts[i * 3 + 1] = posAttr.getY(i) + center.y;
        verts[i * 3 + 2] = posAttr.getZ(i) + center.z;
      }
      const rawIdx = capGeo.getIndex();
      const indices = rawIdx
        ? new Uint32Array(rawIdx.array)
        : new Uint32Array(Array.from({ length: posAttr.count }, (_, idx) => idx));
      capGeo.dispose();

      const volumetric = R.SoftBodyDesc.volumetric(verts, indices, 0.36 * scale, false);
      desc = volumetric ?? R.SoftBodyDesc.sphere(center, baseRadius, useHighSubdiv ? 3 : 2);
    } else {
      desc = R.SoftBodyDesc.sphere(center, baseRadius, useHighSubdiv ? 3 : 2);
    }

    const cellModelEnum =
      p.cellModel === "NeoHookean"
        ? R.SoftBodyCellModel.NeoHookean
        : p.cellModel === "Corotational"
          ? R.SoftBodyCellModel.Corotational
          : R.SoftBodyCellModel.Volume;

    desc
      .setMaterial(this.buildMaterialFromPreset(this.materialId))
      .setCellModel(cellModelEnum)
      .setVolumePreservation(p.volumePreservation)
      .setVolumeFactor(p.volumeFactor)
      .setShapeMatching(p.shapeMatchingEnabled)
      .setLinearDamping(p.linearDamping)
      .setGravityScale(this.floatingMode ? 0 : p.gravityScale)
      .setMass(p.mass * scale)
      .setCanSleep(false)
      .setSurfaceCollider(
        R.ColliderDesc.cuboid(1, 1, 1).setRestitution(p.restitution).setFriction(p.friction)
      );

    // Pin a tiny back-pole cluster on floating Entry Orb so front/side squishes never drift it off-camera
    if (this.floatingMode) {
      const restPos = desc.particlePositions();
      const backPins: number[] = [];
      for (let i = 0; i < restPos.length / 3; i++) {
        if (restPos[i * 3 + 2] < center.z - baseRadius * 0.84) {
          backPins.push(i);
        }
      }
      if (backPins.length) {
        desc.setPinnedParticles(backPins);
      }
    }

    const softBody = this.world.createSoftBody(desc);
    const positions = softBody.particlePositions();
    const boundary = softBody.boundary();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(boundary), 1));
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, this.buildVisualMaterial(this.materialId));
    mesh.castShadow = !this.floatingMode;
    mesh.receiveShadow = !this.floatingMode;
    this.scene.add(mesh);

    const com = softBody.centerOfMass();
    this.bodies.push({
      softBody,
      mesh,
      shape: kind,
      radius: baseRadius,
      prevCenterY: com.y,
      prevAvgSpeed: 0,
      restPositions: new Float32Array(positions),
    });
  }

  private bindEvents() {
    const canvas = this.renderer.domElement;
    canvas.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
    window.addEventListener("resize", this.onResize);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  private unbindEvents() {
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener("pointerdown", this.onPointerDown);
    }
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }

  private getNormalizedNdc(clientX: number, clientY: number): THREE.Vector2 {
    const rect = this.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  }

  private detectPointerPressure(e: PointerEvent): { value: number; source: "hardware" | "virtual" } {
    if (e.pointerType === "pen" && e.pressure > 0) {
      return { value: Math.min(1, Math.max(0.15, e.pressure)), source: "hardware" };
    }
    if (e.pointerType === "touch" && e.pressure > 0 && Math.abs(e.pressure - 0.5) > 0.04) {
      return { value: Math.min(1, Math.max(0.15, e.pressure)), source: "hardware" };
    }
    return { value: 0.45, source: "virtual" };
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (!this.bodies.length) return;

    const ndc = this.getNormalizedNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(ndc, this.camera);

    const meshes = this.bodies.map((b) => b.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (!hits.length) return;

    const hit = hits[0];
    const bodyIndex = this.bodies.findIndex((b) => b.mesh === hit.object);
    if (bodyIndex === -1) return;

    e.preventDefault();
    const entry = this.bodies[bodyIndex];
    const sb = entry.softBody;
    sb.wakeUp();

    const hitNormal = hit.face
      ? hit.face.normal.clone().normalize()
      : hit.point.clone().sub(sb.centerOfMass()).normalize();

    const preset = MATERIAL_PRESETS[this.materialId];
    const grabRadius = entry.radius * preset.physics.grabRadiusFactor;
    const sigmaSq = Math.max(0.05, grabRadius * grabRadius * 0.45);
    const positions = sb.particlePositions();
    const count = sb.numParticles();

    const candidates: { index: number; dist: number; weight: number; offset: THREE.Vector3 }[] = [];
    for (let i = 0; i < count; i++) {
      const px = positions[i * 3];
      const py = positions[i * 3 + 1];
      const pz = positions[i * 3 + 2];
      const dx = px - hit.point.x;
      const dy = py - hit.point.y;
      const dz = pz - hit.point.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq <= grabRadius * grabRadius) {
        const w = Math.exp(-distSq / (2 * sigmaSq));
        candidates.push({
          index: i,
          dist: Math.sqrt(distSq),
          weight: w,
          offset: new THREE.Vector3(dx, dy, dz),
        });
      }
    }

    candidates.sort((a, b) => a.dist - b.dist);
    const selected = candidates.slice(0, 18);
    if (!selected.length) return;

    for (const p of selected) {
      sb.setParticlePinned(p.index, true);
    }

    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const dragPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      camDir.clone().negate(),
      hit.point
    );

    const pressureInfo = this.detectPointerPressure(e);
    const cluster: GrabCluster = {
      pointerId: e.pointerId,
      bodyIndex,
      particles: selected.map((c) => ({ index: c.index, weight: c.weight, offset: c.offset })),
      anchorStart: hit.point.clone(),
      targetPoint: hit.point.clone(),
      normal: hitNormal,
      dragPlane,
      downAt: performance.now(),
      lastMoveAt: performance.now(),
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      rawPressure: pressureInfo.value,
      pressureSource: pressureInfo.source,
      dragSpeed: 0,
      maxIndent: 0,
    };

    this.grabs.set(e.pointerId, cluster);
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture fails
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    const grab = this.grabs.get(e.pointerId);
    if (!grab) return;

    const now = performance.now();
    const dtMs = Math.max(8, now - grab.lastMoveAt);
    const dxPx = e.clientX - grab.lastClientX;
    const dyPx = e.clientY - grab.lastClientY;
    const distPx = Math.hypot(dxPx, dyPx);
    grab.dragSpeed = Math.min(1, (distPx / dtMs) * 0.45);
    grab.lastClientX = e.clientX;
    grab.lastClientY = e.clientY;
    grab.lastMoveAt = now;

    const pressureInfo = this.detectPointerPressure(e);
    if (pressureInfo.source === "hardware") {
      grab.rawPressure = pressureInfo.value;
      grab.pressureSource = "hardware";
    }

    const ndc = this.getNormalizedNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(ndc, this.camera);
    const intersection = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(grab.dragPlane, intersection)) {
      grab.targetPoint.copy(intersection);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const grab = this.grabs.get(e.pointerId);
    if (!grab) return;
    const entry = this.bodies[grab.bodyIndex];
    if (entry) {
      const sb = entry.softBody;
      for (const p of grab.particles) {
        sb.setParticlePinned(p.index, false);
      }
      sb.wakeUp();
    }
    this.grabs.delete(e.pointerId);
    try {
      this.renderer.domElement.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  private releaseAllGrabs() {
    for (const grab of this.grabs.values()) {
      const entry = this.bodies[grab.bodyIndex];
      if (entry) {
        for (const p of grab.particles) {
          entry.softBody.setParticlePinned(p.index, false);
        }
      }
    }
    this.grabs.clear();
  }

  private onResize = () => {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = Math.max(120, this.container.clientWidth);
    const h = Math.max(120, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onVisibilityChange = () => {
    this.paused = document.hidden;
    if (!this.paused) {
      this.lastFrameTime = performance.now();
    }
  };

  private startLoop() {
    const tick = (now: number) => {
      if (this.disposed) return;
      this.rafId = window.requestAnimationFrame(tick);
      if (this.paused) return;

      const dtSec = Math.min(0.033, Math.max(0.004, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;

      this.stepSimulation(now, dtSec);
      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stepSimulation(now: number, dtSec: number) {
    const preset = MATERIAL_PRESETS[this.materialId];
    const p = preset.physics;

    let maxCompression = 0;
    let maxStretch = 0;
    let maxPressure = 0;
    let maxDrag = 0;
    let avgPanX = 0;
    let pressureSource: "hardware" | "virtual" = "virtual";

    // Apply live hold indentation & drag/stretch kinematics for every active contact point
    for (const grab of this.grabs.values()) {
      const entry = this.bodies[grab.bodyIndex];
      if (!entry) continue;

      const holdSec = Math.max(0, (now - grab.downAt) / 1000);
      const virtualCurve = Math.min(1, 0.35 + holdSec * 1.15 + grab.dragSpeed * 0.25);
      const effectivePressure =
        grab.pressureSource === "hardware" ? grab.rawPressure : virtualCurve;
      if (grab.pressureSource === "hardware") pressureSource = "hardware";

      const indentDepth = entry.radius * p.indentScale * (0.42 + effectivePressure * 0.72);
      grab.maxIndent = Math.max(grab.maxIndent, indentDepth);

      // Compute drag offset vector clamped comfortably inside interactive arena
      const pullVec = grab.targetPoint.clone().sub(grab.anchorStart);
      const maxPull = entry.radius * 1.75;
      if (pullVec.length() > maxPull) {
        pullVec.setLength(maxPull);
      }

      const stretchNorm = Math.min(1, pullVec.length() / (entry.radius * 1.35));
      const compNorm = Math.min(1, indentDepth / (entry.radius * 0.55));
      maxCompression = Math.max(maxCompression, compNorm);
      maxStretch = Math.max(maxStretch, stretchNorm);
      maxPressure = Math.max(maxPressure, effectivePressure);
      maxDrag = Math.max(maxDrag, grab.dragSpeed);
      avgPanX += Math.max(-1, Math.min(1, grab.targetPoint.x / 2.2));

      // Drive grabbed neighborhood: indent along -normal when holding close, stretch when pulling outward
      const sb = entry.softBody;
      const inwardOffset = grab.normal.clone().multiplyScalar(-indentDepth * (1 - stretchNorm * 0.65));
      for (const pt of grab.particles) {
        const destX =
          grab.anchorStart.x +
          pt.offset.x * (1 - pt.weight * 0.12) +
          inwardOffset.x * pt.weight +
          pullVec.x * pt.weight;
        const destY =
          grab.anchorStart.y +
          pt.offset.y * (1 - pt.weight * 0.12) +
          inwardOffset.y * pt.weight +
          pullVec.y * pt.weight;
        const destZ =
          grab.anchorStart.z +
          pt.offset.z * (1 - pt.weight * 0.12) +
          inwardOffset.z * pt.weight +
          pullVec.z * pt.weight;
        sb.setParticleKinematicTarget(pt.index, { x: destX, y: destY, z: destZ });
      }
      // Gentle speed decay when cursor pauses
      grab.dragSpeed *= 0.86;
    }

    this.world.integrationParameters.dt = dtSec;
    this.world.step();

    // Update Three.js geometries + extract real deformation, rebound & wobble telemetry
    let totalSpeed = 0;
    let totalCount = 0;
    let volumeStrain = 0;
    let maxFloorHit = 0;

    for (const entry of this.bodies) {
      const sb = entry.softBody;
      const positions = sb.particlePositions();
      const velocities = sb.particleVelocities();
      const com = sb.centerOfMass();

      // Estimate vertical velocity delta / impact against floor tray
      const dy = (com.y - entry.prevCenterY) / Math.max(0.008, dtSec);
      entry.prevCenterY = com.y;

      let sumSqVel = 0;
      const n = sb.numParticles();
      for (let i = 0; i < n; i++) {
        const vx = velocities[i * 3];
        const vy = velocities[i * 3 + 1];
        const vz = velocities[i * 3 + 2];
        sumSqVel += Math.sqrt(vx * vx + vy * vy + vz * vz);
      }
      const avgSpeed = n > 0 ? sumSqVel / n : 0;
      const speedJump = Math.max(0, entry.prevAvgSpeed - avgSpeed);
      if (!this.floatingMode && com.y < -0.25 && speedJump > 0.35 && dy > -0.2) {
        maxFloorHit = Math.max(maxFloorHit, Math.min(1, speedJump * 0.65));
      }
      entry.prevAvgSpeed = avgSpeed;

      totalSpeed += sumSqVel;
      totalCount += n;

      const restVol = Math.max(0.001, sb.restVolume());
      const curVol = sb.volume();
      volumeStrain = Math.max(volumeStrain, Math.min(1, Math.abs(restVol - curVol) / (restVol * 0.35)));

      const posAttr = entry.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      (posAttr.array as Float32Array).set(positions);
      posAttr.needsUpdate = true;
      entry.mesh.geometry.computeVertexNormals();
    }

    const avgParticleVel = totalCount > 0 ? totalSpeed / totalCount : 0;
    const normVel = Math.min(1, avgParticleVel / 4.2);
    const activeGrabCount = this.grabs.size;

    this.smoothedPressure = this.smoothedPressure * 0.8 + maxPressure * 0.2;
    this.smoothedDragVel = this.smoothedDragVel * 0.72 + maxDrag * 0.28;

    const collisionImpulse = Math.min(1, Math.max(this.hitImpulseAccum, maxFloorHit));
    this.hitImpulseAccum *= 0.65;

    const compressionCombined = Math.max(maxCompression, volumeStrain * 0.75);
    const oscillationAmp = activeGrabCount === 0 ? Math.min(1, avgParticleVel / 2.2) : 0;

    this.latestTelemetry = {
      compressionDepth: Number(compressionCombined.toFixed(3)),
      appliedPressure: Number(this.smoothedPressure.toFixed(3)),
      deformationVelocity: Number(normVel.toFixed(3)),
      stretchRatio: Number(maxStretch.toFixed(3)),
      dragVelocity: Number(this.smoothedDragVel.toFixed(3)),
      panX: activeGrabCount > 0 ? avgPanX / activeGrabCount : 0,
      contactArea: Math.min(1, activeGrabCount * 0.35 + maxCompression * 0.45),
      collisionImpulse: Number(collisionImpulse.toFixed(3)),
      reboundVelocity: activeGrabCount === 0 ? Number(normVel.toFixed(3)) : 0,
      oscillationAmplitude: Number(oscillationAmp.toFixed(3)),
      materialId: this.materialId,
      activeObjectKind: this.shapeKind,
      isGrabbing: activeGrabCount > 0,
      pointerCount: activeGrabCount,
      pressureSource,
    };

    this.onTelemetry?.(this.latestTelemetry);
  }

  public dispose() {
    this.disposed = true;
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    this.unbindEvents();
    if (this.world) {
      this.clearAllBodies();
    }
    this.pmremEnvTarget?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement?.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
