import { ChevronDown, ChevronUp, Layers, RotateCcw, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

import type { StudioModel } from "./models";
import { buildProceduralModel, createContactShadowTexture, type BuiltProceduralModel } from "./proceduralModels";

function isSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(3.6, 2.2, 4.1);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0, 0);

export function ProceduralViewport({
  model,
  onStatusChange,
}: {
  model: StudioModel;
  onStatusChange?: (status: "ready" | "custom-glb" | "error") => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [explode, setExplode] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [customGlbName, setCustomGlbName] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const explodeTargetRef = useRef(0);
  const explodeCurrentRef = useRef(0);
  const wireframeRef = useRef(false);
  const loadedModelIdRef = useRef<StudioModel["id"] | null>(null);
  const onStatusRef = useRef(onStatusChange);
  onStatusRef.current = onStatusChange;

  const sceneApiRef = useRef<{
    loadProcedural: (id: StudioModel["id"]) => void;
    loadGlbFile: (file: File) => void;
    resetCamera: () => void;
    requestRender: () => void;
    setWireframe: (wf: boolean) => void;
  } | null>(null);

  // Initialize Three.js WebGLRenderer & Scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("WebGL could not be initialized in this browser.");
      onStatusRef.current?.("error");
      return;
    }

    const isSoftwareGl = isSoftwareRenderer(renderer.getContext());

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x0b1f3a;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.copy(DEFAULT_CAMERA_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 11.0;
    controls.target.copy(DEFAULT_CAMERA_TARGET);

    // 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Ground technical grid + contact shadow disc (offset Y >= 0.02 to prevent Z-fighting)
    const gridHelper = new THREE.GridHelper(14, 28, 0x1e3a5f, 0x132238);
    gridHelper.position.y = -1.68;
    scene.add(gridHelper);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.CircleGeometry(2.3, 36);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.65;
    scene.add(shadowDisc);

    // Model container
    let currentProcedural: BuiltProceduralModel | null = null;
    let currentGlbGroup: THREE.Object3D | null = null;

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function applyExplode(factor: number) {
      if (!currentProcedural) return;
      for (const part of currentProcedural.explodableParts) {
        part.obj.position.set(
          part.basePos.x + part.offset.x * factor,
          part.basePos.y + part.offset.y * factor,
          part.basePos.z + part.offset.z * factor,
        );
      }
    }

    function applyWireframeToScene(wf: boolean) {
      const target = currentGlbGroup ?? currentProcedural?.root;
      if (!target) return;
      target.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => {
              if ("wireframe" in m) (m as THREE.MeshStandardMaterial).wireframe = wf;
            });
          } else if (mat && "wireframe" in mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = wf;
          }
        }
      });
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        // Smoothly damp exploded view separation
        const diff = Math.abs(explodeTargetRef.current - explodeCurrentRef.current);
        let animating = false;
        if (diff > 0.002) {
          explodeCurrentRef.current = isSoftwareGl
            ? explodeTargetRef.current
            : THREE.MathUtils.damp(explodeCurrentRef.current, explodeTargetRef.current, 10, dt);
          applyExplode(explodeCurrentRef.current);
          animating = Math.abs(explodeTargetRef.current - explodeCurrentRef.current) > 0.002;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || animating)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function clearCurrentModel() {
      if (currentProcedural) {
        scene.remove(currentProcedural.root);
        currentProcedural.dispose();
        currentProcedural = null;
      }
      if (currentGlbGroup) {
        scene.remove(currentGlbGroup);
        currentGlbGroup = null;
      }
    }

    function loadProcedural(id: StudioModel["id"]) {
      clearCurrentModel();
      currentProcedural = buildProceduralModel(id);
      scene.add(currentProcedural.root);
      applyExplode(explodeCurrentRef.current);
      applyWireframeToScene(wireframeRef.current);
      loadedModelIdRef.current = id;
      onStatusRef.current?.("ready");
      requestRender();
    }

    function loadGlbFile(file: File) {
      const url = URL.createObjectURL(file);
      const loader = new GLTFLoader();
      loader.load(
        url,
        (gltf) => {
          URL.revokeObjectURL(url);
          if (disposed) return;
          clearCurrentModel();
          const obj = gltf.scene;
          // Auto-scale & center uploaded GLB to fit studio stage
          const b = new THREE.Box3().setFromObject(obj);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          b.getSize(size);
          b.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scale = 3.2 / maxDim;
          obj.scale.setScalar(scale);
          obj.position.sub(center.multiplyScalar(scale));
          scene.add(obj);
          currentGlbGroup = obj;
          applyWireframeToScene(wireframeRef.current);
          onStatusRef.current?.("custom-glb");
          requestRender();
        },
        undefined,
        () => {
          URL.revokeObjectURL(url);
          onStatusRef.current?.("error");
        },
      );
    }

    function resetCamera() {
      camera.position.copy(DEFAULT_CAMERA_POS);
      controls.target.copy(DEFAULT_CAMERA_TARGET);
      controls.update();
      requestRender();
    }

    controls.addEventListener("change", requestRender);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneApiRef.current = {
      loadProcedural,
      loadGlbFile,
      resetCamera,
      requestRender,
      setWireframe: (wf: boolean) => {
        wireframeRef.current = wf;
        applyWireframeToScene(wf);
        requestRender();
      },
    };

    loadProcedural(model.id);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener("change", requestRender);
      controls.dispose();
      clearCurrentModel();
      gridHelper.geometry.dispose();
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => m.dispose());
      } else {
        gridHelper.material.dispose();
      }
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      loadedModelIdRef.current = null;
      sceneApiRef.current = null;
    };
    // Mount WebGLRenderer once; model switching is handled via sceneApiRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch active model without tearing down WebGL context
  useEffect(() => {
    if (loadedModelIdRef.current === model.id) return;
    setCustomGlbName(null);
    sceneApiRef.current?.loadProcedural(model.id);
  }, [model.id]);

  // Update explode factor smoothly
  useEffect(() => {
    explodeTargetRef.current = explode / 100;
    sceneApiRef.current?.requestRender();
  }, [explode]);

  // Update wireframe display
  useEffect(() => {
    sceneApiRef.current?.setWireframe(wireframe);
  }, [wireframe]);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-background sm:aspect-[16/9]">
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={mountRef}
        data-testid="studio-3d-canvas"
        aria-label={`${model.label} interactive 3D viewport`}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface p-6 text-center text-sm text-caution">
          {webglError}
        </div>
      )}

      {/* Minimal top-left spec badge (solid fill, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute left-4 top-4 rounded border border-border bg-card px-3 py-1.5">
        <p className="text-xs font-semibold tracking-wide text-navy">
          {customGlbName ? `CUSTOM GLB · ${customGlbName}` : `${model.label.toUpperCase()} · PROCEDURAL CAD`}
        </p>
      </div>

      {/* Unified Collapsible Bottom Control Dock (solid fill, zero viewport center occlusion) */}
      <div className="absolute bottom-3 left-1/2 z-10 flex w-[min(94%,740px)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-card px-3 py-1 text-xs font-medium text-navy transition-colors hover:bg-surface"
        >
          {dockOpen ? <ChevronDown className="size-3.5" /> : <ChevronUp className="size-3.5" />}
          {dockOpen ? "Hide Controls" : "Show Controls"}
        </button>

        {dockOpen && (
          <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-card px-4 py-3 text-navy">
            <div className="flex min-w-[180px] flex-1 items-center gap-3">
              <span className="shrink-0 text-xs font-medium text-muted-foreground">Explode</span>
              <Slider
                value={[explode]}
                min={0}
                max={100}
                step={1}
                onValueChange={(v) => v[0] !== undefined && setExplode(v[0])}
                aria-label="Exploded view separation"
                className="flex-1"
              />
              <span className="w-10 text-right font-mono text-xs font-semibold tabular-nums text-navy">{explode}%</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={wireframe ? "selected" : "panel"}
                size="sm"
                onClick={() => setWireframe((v) => !v)}
              >
                <Layers /> {wireframe ? "Solid" : "Wireframe"}
              </Button>
              <Button
                variant="panel"
                size="sm"
                onClick={() => {
                  setExplode(0);
                  sceneApiRef.current?.resetCamera();
                }}
              >
                <RotateCcw /> Reset camera
              </Button>
              <Button
                variant="panel"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload /> Load GLB
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                className="hidden"
                aria-label="Upload custom GLB 3D model"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setCustomGlbName(file.name);
                    sceneApiRef.current?.loadGlbFile(file);
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
