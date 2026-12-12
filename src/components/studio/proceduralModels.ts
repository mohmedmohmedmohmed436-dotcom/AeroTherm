import * as THREE from "three";
import type { StudioModelId } from "./models";

export interface BuiltProceduralModel {
  root: THREE.Group;
  explodableParts: Array<{ obj: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }>;
  dispose: () => void;
}

/** Creates a procedural brushed-metal bump texture on an offscreen canvas (zero external files). */
function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 110 + Math.floor(Math.sin(y * 0.7) * 16 + (Math.random() - 0.5) * 32);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Creates a soft radial contact shadow disc texture. */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.22)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function registerPart(
  parent: THREE.Group,
  obj: THREE.Object3D,
  offset: THREE.Vector3,
  list: BuiltProceduralModel["explodableParts"],
) {
  parent.add(obj);
  list.push({ obj, basePos: obj.position.clone(), offset });
}

/** Builds composite multi-part procedural AeroTherm CAD assemblies with varied PBR finishes. */
export function buildProceduralModel(modelId: StudioModelId): BuiltProceduralModel {
  const root = new THREE.Group();
  const explodableParts: BuiltProceduralModel["explodableParts"] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const brushedTex = createBrushedMetalTexture();
  textures.push(brushedTex);

  // Shared calibrated aerospace PBR materials (distinct roughness contrast >= 0.25)
  const titaniumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6b7c93,
      metalness: 0.85,
      roughness: 0.3,
      bumpMap: brushedTex,
      bumpScale: 0.012,
    }),
  );
  const darkAlloyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263245,
      metalness: 0.78,
      roughness: 0.36,
      bumpMap: brushedTex,
      bumpScale: 0.01,
    }),
  );
  const ceramicTbcMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3b85b,
      metalness: 0.08,
      roughness: 0.78,
    }),
  );
  const hotCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.7,
      metalness: 0.25,
      roughness: 0.55,
    }),
  );
  const vascularCyanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.22,
      metalness: 0.45,
      roughness: 0.22,
    }),
  );
  const pcmGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      metalness: 0.12,
      roughness: 0.62,
    }),
  );
  const copperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97736,
      metalness: 0.9,
      roughness: 0.22,
      bumpMap: brushedTex,
      bumpScale: 0.008,
    }),
  );
  const pcbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f5132,
      metalness: 0.2,
      roughness: 0.68,
    }),
  );
  const lcdScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e6091,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45,
      metalness: 0.1,
      roughness: 0.2,
    }),
  );

  if (modelId === "standard") {
    // 1. Intake nose cone & fan assembly (front, -X)
    const intakeGroup = new THREE.Group();
    const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.75, 28)), titaniumMat);
    nose.rotation.z = Math.PI / 2;
    nose.position.x = -2.15;
    intakeGroup.add(nose);

    const bladeGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.78, 0.22));
    const fanBlades = new THREE.InstancedMesh(bladeGeo, darkAlloyMat, 16);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      dummy.position.set(-1.65, Math.cos(a) * 0.56, Math.sin(a) * 0.56);
      dummy.rotation.set(a, 0.35, 0);
      dummy.updateMatrix();
      fanBlades.setMatrixAt(i, dummy.matrix);
    }
    fanBlades.instanceMatrix.needsUpdate = true;
    fanBlades.computeBoundingSphere();
    intakeGroup.add(fanBlades);

    const intakeRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.98, 0.09, 16, 40)),
      titaniumMat,
    );
    intakeRing.rotation.y = Math.PI / 2;
    intakeRing.position.x = -1.75;
    intakeGroup.add(intakeRing);
    registerPart(root, intakeGroup, new THREE.Vector3(-0.9, 0, 0), explodableParts);

    // 2. Combustion core (hot gas zone, center)
    const coreGroup = new THREE.Group();
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 24)), darkAlloyMat);
    shaft.rotation.z = Math.PI / 2;
    coreGroup.add(shaft);

    const combustor = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 1.8, 32, 1, true)), hotCoreMat);
    combustor.rotation.z = Math.PI / 2;
    coreGroup.add(combustor);
    registerPart(root, coreGroup, new THREE.Vector3(0, 0, 0), explodableParts);

    // 3. Layer 1: Nano-Ceramic TBC + MoSi2 self-healing liner (upper cutaway)
    const tbcGroup = new THREE.Group();
    const tbcShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 1.75, 32, 1, true, 0, Math.PI * 1.45)),
      ceramicTbcMat,
    );
    tbcShell.rotation.z = Math.PI / 2;
    tbcGroup.add(tbcShell);
    // MoSi2 micro-beads embedded on TBC surface
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.032, 10, 10));
    const beads = new THREE.InstancedMesh(beadGeo, hotCoreMat, 36);
    for (let i = 0; i < 36; i++) {
      const a = (i % 12) * 0.36;
      const x = -0.7 + Math.floor(i / 12) * 0.7;
      dummy.position.set(x, Math.cos(a) * 0.7, Math.sin(a) * 0.7);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      beads.setMatrixAt(i, dummy.matrix);
    }
    beads.instanceMatrix.needsUpdate = true;
    beads.computeBoundingSphere();
    tbcGroup.add(beads);
    registerPart(root, tbcGroup, new THREE.Vector3(0, 0.55, 0.25), explodableParts);

    // 4. Layer 2: Bio-Inspired 3D Vascular Cooling Jacket (cyan branching tubes)
    const vascularGroup = new THREE.Group();
    const inletManifold = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.84, 0.055, 14, 36)), vascularCyanMat);
    inletManifold.rotation.y = Math.PI / 2;
    inletManifold.position.x = -0.82;
    vascularGroup.add(inletManifold);

    const outletManifold = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.84, 0.055, 14, 36)), vascularCyanMat);
    outletManifold.rotation.y = Math.PI / 2;
    outletManifold.position.x = 0.82;
    vascularGroup.add(outletManifold);

    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 1.55 - 0.3;
      const pts = [
        new THREE.Vector3(-0.82, Math.cos(ang) * 0.84, Math.sin(ang) * 0.84),
        new THREE.Vector3(-0.32, Math.cos(ang + 0.14) * 0.85, Math.sin(ang + 0.14) * 0.85),
        new THREE.Vector3(0.32, Math.cos(ang - 0.14) * 0.85, Math.sin(ang - 0.14) * 0.85),
        new THREE.Vector3(0.82, Math.cos(ang) * 0.84, Math.sin(ang) * 0.84),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 24, 0.026, 8, false)), vascularCyanMat);
      vascularGroup.add(tube);
    }
    registerPart(root, vascularGroup, new THREE.Vector3(0, 0.95, -0.35), explodableParts);

    // 5. Layer 3: PCM Latent Heat Buffer Ring (emerald)
    const pcmGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 1.35 + 0.3;
      const pod = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.12, 0.24)), pcmGreenMat);
      pod.position.set(0, Math.cos(a) * 0.98, Math.sin(a) * 0.98);
      pod.rotation.x = -a;
      pcmGroup.add(pod);
    }
    registerPart(root, pcmGroup, new THREE.Vector3(0, -0.75, 0.45), explodableParts);

    // 6. Outer Titanium Nacelle Shell (cutaway lower/back shroud) + Exhaust Nozzle (+X)
    const nacelle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.06, 1.0, 2.7, 36, 1, true, Math.PI * 0.65, Math.PI * 1.15)),
      titaniumMat,
    );
    nacelle.rotation.z = Math.PI / 2;
    registerPart(root, nacelle, new THREE.Vector3(0, -0.95, -0.45), explodableParts);

    const nozzlePoints = [
      new THREE.Vector2(0.95, 0),
      new THREE.Vector2(0.82, 0.45),
      new THREE.Vector2(0.62, 0.95),
      new THREE.Vector2(0.56, 0.95),
      new THREE.Vector2(0.75, 0.45),
      new THREE.Vector2(0.88, 0),
    ];
    const nozzle = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(nozzlePoints, 32)), darkAlloyMat);
    nozzle.rotation.z = -Math.PI / 2;
    nozzle.position.x = 1.25;
    registerPart(root, nozzle, new THREE.Vector3(0.9, 0, 0), explodableParts);
  } else if (modelId === "hybrid") {
    // 1. Core Turbine & Low-Pressure Shaft
    const coreGroup = new THREE.Group();
    const lpShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 4.1, 24)), titaniumMat);
    lpShaft.rotation.z = Math.PI / 2;
    coreGroup.add(lpShaft);

    const turbineDrum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.65, 0.56, 1.45, 32)), darkAlloyMat);
    turbineDrum.rotation.z = Math.PI / 2;
    turbineDrum.position.x = 0.95;
    coreGroup.add(turbineDrum);

    const hotRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.62, 0.08, 14, 32)), hotCoreMat);
    hotRing.rotation.y = Math.PI / 2;
    hotRing.position.x = 1.55;
    coreGroup.add(hotRing);
    registerPart(root, coreGroup, new THREE.Vector3(0.65, 0, 0), explodableParts);

    // 2. Electric Motor / Generator on LP Shaft (Copper Stator Windings)
    const motorGroup = new THREE.Group();
    const statorCore = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 1.25, 28)), darkAlloyMat);
    statorCore.rotation.z = Math.PI / 2;
    statorCore.position.x = -0.85;
    motorGroup.add(statorCore);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const coil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.12, 0.16)), copperMat);
      coil.position.set(-0.85, Math.cos(a) * 0.65, Math.sin(a) * 0.65);
      coil.rotation.x = -a;
      motorGroup.add(coil);
    }
    registerPart(root, motorGroup, new THREE.Vector3(-0.65, 0, 0), explodableParts);

    // 3. Motor 3D Lattice Cooling Jacket (Cyan)
    const latticeGroup = new THREE.Group();
    for (let x = -1.35; x <= -0.35; x += 0.25) {
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.82, 0.032, 10, 32)), vascularCyanMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.x = x;
      latticeGroup.add(ring);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const strut = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 8)), vascularCyanMat);
      strut.rotation.z = Math.PI / 2;
      strut.position.set(-0.85, Math.cos(a) * 0.82, Math.sin(a) * 0.82);
      latticeGroup.add(strut);
    }
    registerPart(root, latticeGroup, new THREE.Vector3(-0.45, 0.85, 0), explodableParts);

    // 4. Battery Pack + Dedicated PCM Thermal Buffer Module (Underslung)
    const batteryGroup = new THREE.Group();
    const batteryChassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.42, 1.15)), titaniumMat);
    batteryChassis.position.set(-0.2, -1.18, 0);
    batteryGroup.add(batteryChassis);

    const pcmPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.12, 1.05)), pcmGreenMat);
    pcmPlate.position.set(-0.2, -0.92, 0);
    batteryGroup.add(pcmPlate);

    for (let c = -2; c <= 2; c++) {
      const cell = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.24, 0.92)), darkAlloyMat);
      cell.position.set(-0.2 + c * 0.34, -1.16, 0);
      batteryGroup.add(cell);
    }
    // Power bus conduits connecting battery to motor
    const busCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.9, -0.95, 0.35),
      new THREE.Vector3(-1.15, -0.55, 0.45),
      new THREE.Vector3(-1.05, -0.15, 0.55),
    ]);
    const busCable = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(busCurve, 18, 0.04, 8, false)), copperMat);
    batteryGroup.add(busCable);
    registerPart(root, batteryGroup, new THREE.Vector3(0, -0.85, 0), explodableParts);

    // 5. Cutaway Outer Nacelle
    const shroud = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.02, 0.92, 3.2, 32, 1, true, Math.PI * 0.7, Math.PI * 1.1)),
      titaniumMat,
    );
    shroud.rotation.z = Math.PI / 2;
    shroud.position.x = 0.05;
    registerPart(root, shroud, new THREE.Vector3(0, 0.75, -0.7), explodableParts);
  } else if (modelId === "vascular") {
    // Bio-Inspired 3D Vascular Cooling Liner — Murray's Law branching <= 45 deg
    // 1. Structural Heated Wall Substrate (curved panel)
    const wallPanel = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.18, 1.18, 2.8, 36, 1, true, -Math.PI * 0.45, Math.PI * 0.9)),
      darkAlloyMat,
    );
    wallPanel.rotation.z = Math.PI / 2;
    registerPart(root, wallPanel, new THREE.Vector3(0, -0.65, 0), explodableParts);

    // 2. Hot-Zone Flux Band (shows where capillary density peaks)
    const hotBand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.14, 1.14, 0.95, 32, 1, true, -Math.PI * 0.43, Math.PI * 0.86)),
      hotCoreMat,
    );
    hotBand.rotation.z = Math.PI / 2;
    registerPart(root, hotBand, new THREE.Vector3(0, -0.35, 0), explodableParts);

    // 3. Inlet Aorta Manifold (-X) & Outlet Vein Manifold (+X)
    const manifoldGroup = new THREE.Group();
    const aortaArc = new THREE.CatmullRomCurve3(
      Array.from({ length: 13 }, (_, i) => {
        const a = -Math.PI * 0.42 + (i / 12) * Math.PI * 0.84;
        return new THREE.Vector3(-1.35, Math.cos(a) * 1.32, Math.sin(a) * 1.32);
      }),
    );
    manifoldGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(aortaArc, 28, 0.085, 12, false)), vascularCyanMat));

    const veinArc = new THREE.CatmullRomCurve3(
      Array.from({ length: 13 }, (_, i) => {
        const a = -Math.PI * 0.42 + (i / 12) * Math.PI * 0.84;
        return new THREE.Vector3(1.35, Math.cos(a) * 1.32, Math.sin(a) * 1.32);
      }),
    );
    manifoldGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(veinArc, 28, 0.08, 12, false)), copperMat));
    registerPart(root, manifoldGroup, new THREE.Vector3(0, 0.35, 0), explodableParts);

    // 4. Primary Arteries + Bifurcating Arterioles + Dense Hot-Zone Capillaries
    const networkGroup = new THREE.Group();
    const primaryAngles = [-0.95, -0.32, 0.32, 0.95];
    for (const baseA of primaryAngles) {
      // Primary artery from inlet manifold
      const p1 = new THREE.Vector3(-1.35, Math.cos(baseA) * 1.32, Math.sin(baseA) * 1.32);
      const p2 = new THREE.Vector3(-0.78, Math.cos(baseA) * 1.32, Math.sin(baseA) * 1.32);
      networkGroup.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(new THREE.LineCurve3(p1, p2), 6, 0.052, 10, false)),
          vascularCyanMat,
        ),
      );
      // Outlet venule back to vein manifold
      const q1 = new THREE.Vector3(0.78, Math.cos(baseA) * 1.32, Math.sin(baseA) * 1.32);
      const q2 = new THREE.Vector3(1.35, Math.cos(baseA) * 1.32, Math.sin(baseA) * 1.32);
      networkGroup.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(new THREE.LineCurve3(q1, q2), 6, 0.052, 10, false)),
          vascularCyanMat,
        ),
      );

      // Bifurcation at <= 45 degrees into secondary arterioles & capillaries
      for (const delta of [-0.22, 0.22]) {
        const a2 = baseA + delta;
        const branchCurve = new THREE.CatmullRomCurve3([
          p2,
          new THREE.Vector3(-0.42, Math.cos(a2) * 1.32, Math.sin(a2) * 1.32),
          new THREE.Vector3(0, Math.cos(a2) * 1.32, Math.sin(a2) * 1.32),
          new THREE.Vector3(0.42, Math.cos(a2) * 1.32, Math.sin(a2) * 1.32),
          q1,
        ]);
        networkGroup.add(
          new THREE.Mesh(trackGeo(new THREE.TubeGeometry(branchCurve, 26, 0.032, 8, false)), vascularCyanMat),
        );
      }
    }

    // Cross-linked hot-zone capillary rings (high density in center)
    for (const x of [-0.36, -0.12, 0.12, 0.36]) {
      const capArc = new THREE.CatmullRomCurve3(
        Array.from({ length: 16 }, (_, i) => {
          const a = -1.17 + (i / 15) * 2.34;
          return new THREE.Vector3(x, Math.cos(a) * 1.32, Math.sin(a) * 1.32);
        }),
      );
      networkGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(capArc, 28, 0.02, 8, false)), vascularCyanMat));
    }
    registerPart(root, networkGroup, new THREE.Vector3(0, 0.85, 0), explodableParts);
  } else {
    // Prototype Test Rig (low-cost workbench assembly)
    // 1. Workbench Base Plinth
    const basePlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.18, 2.2)), darkAlloyMat);
    basePlinth.position.set(0, -1.05, 0);
    registerPart(root, basePlinth, new THREE.Vector3(0, -0.5, 0), explodableParts);

    // 2. Nested Soda-Can Combustion Chamber + End Turbine Blades
    const chamberGroup = new THREE.Group();
    const outerCan = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.54, 0.54, 1.75, 32)), titaniumMat);
    outerCan.rotation.z = Math.PI / 2;
    outerCan.position.set(-0.55, -0.12, 0);
    chamberGroup.add(outerCan);

    const innerGlow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 1.82, 24)), hotCoreMat);
    innerGlow.rotation.z = Math.PI / 2;
    innerGlow.position.set(-0.55, -0.12, 0);
    chamberGroup.add(innerGlow);

    // Mount cradles
    for (const x of [-1.1, 0.0]) {
      const cradle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.52, 0.88)), darkAlloyMat);
      cradle.position.set(x, -0.72, 0);
      chamberGroup.add(cradle);
    }
    registerPart(root, chamberGroup, new THREE.Vector3(0, 0.25, 0), explodableParts);

    // 3. Helical Copper Regenerative Cooling Coil (TubeGeometry helix)
    const helixPts: THREE.Vector3[] = [];
    const turns = 7;
    const totalPts = 140;
    for (let i = 0; i <= totalPts; i++) {
      const t = i / totalPts;
      const angle = t * turns * Math.PI * 2;
      const x = -1.32 + t * 1.54;
      const r = 0.62;
      helixPts.push(new THREE.Vector3(x, -0.12 + Math.cos(angle) * r, Math.sin(angle) * r));
    }
    const coilCurve = new THREE.CatmullRomCurve3(helixPts);
    const copperCoil = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(coilCurve, 120, 0.045, 10, false)), copperMat);
    registerPart(root, copperCoil, new THREE.Vector3(0, 0.95, 0), explodableParts);

    // 4. Arduino Uno + MAX6675 + 16x2 I2C LCD + 2-Channel Relay Control Module
    const elecGroup = new THREE.Group();
    const arduinoBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.08, 0.82)), pcbMat);
    arduinoBoard.position.set(1.1, -0.9, 0.32);
    elecGroup.add(arduinoBoard);

    const lcdBezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 0.14, 0.46)), darkAlloyMat);
    lcdBezel.position.set(1.1, -0.82, -0.48);
    elecGroup.add(lcdBezel);

    const lcdScreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.04, 0.3)), lcdScreenMat);
    lcdScreen.position.set(1.1, -0.74, -0.48);
    elecGroup.add(lcdScreen);

    // Dual K-type thermocouple leads from chamber/coil to MAX6675
    const tc1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 0.42, 0.28),
      new THREE.Vector3(0.45, 0.25, 0.52),
      new THREE.Vector3(0.75, -0.82, 0.48),
    ]);
    elecGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(tc1, 20, 0.02, 8, false)), vascularCyanMat));

    const tc2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.8, 0.52, -0.1),
      new THREE.Vector3(0.35, 0.15, -0.22),
      new THREE.Vector3(0.78, -0.82, 0.18),
    ]);
    elecGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(tc2, 20, 0.02, 8, false)), ceramicTbcMat));
    registerPart(root, elecGroup, new THREE.Vector3(0.85, -0.1, 0), explodableParts);
  }

  // Center vertically so every model sits gracefully above the contact shadow plane
  const box = new THREE.Box3().setFromObject(root);
  const center = new THREE.Vector3();
  box.getCenter(center);
  root.position.sub(center);

  return {
    root,
    explodableParts,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
