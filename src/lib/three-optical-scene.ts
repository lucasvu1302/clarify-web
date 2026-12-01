import * as THREE from "three";

export interface OpticalPrismController {
  readonly isWebGLAvailable: boolean;
  setPointer(nx: number, ny: number): void;
  setPaused(paused: boolean): void;
  resize(width: number, height: number, dpr?: number): void;
  stepFrame(timeMs: number): void;
  dispose(): void;
}

export interface OpticalRendererLike {
  setPixelRatio(value: number): void;
  setSize(width: number, height: number, updateStyle?: boolean): void;
  setClearColor(color: number, alpha?: number): void;
  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void;
  dispose(): void;
}

export const OPTICAL_PRISM_PALETTE = {
  primaryHex: "#0071E3",
  cyanHex: "#3898FF",
  silverHex: "#E2E8F0",
  iceHex: "#F8FAFC",
} as const;

function makeDefaultWebGLRenderer(
  canvas: HTMLCanvasElement,
): OpticalRendererLike | null {
  try {
    const gl =
      canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      }) ??
      canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    if (!gl) {
      return null;
    }
    return new THREE.WebGLRenderer({
      canvas,
      context: gl as WebGLRenderingContext,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return null;
  }
}

export function createOpticalPrismScene(
  canvas: HTMLCanvasElement,
  options?: {
    readonly createRenderer?: (
      canvas: HTMLCanvasElement,
    ) => OpticalRendererLike | null;
    readonly autoStart?: boolean;
  },
): OpticalPrismController {
  const rendererFactory = options?.createRenderer ?? makeDefaultWebGLRenderer;
  const renderer = rendererFactory(canvas);
  if (!renderer) {
    return {
      isWebGLAvailable: false,
      setPointer: () => {},
      setPaused: () => {},
      resize: () => {},
      stepFrame: () => {},
      dispose: () => {},
    };
  }

  const width = Math.max(canvas.clientWidth || 640, 1);
  const height = Math.max(canvas.clientHeight || 360, 1);
  const initialDpr =
    typeof window !== "undefined"
      ? Math.min(window.devicePixelRatio || 1, 2)
      : 1;

  renderer.setPixelRatio(initialDpr);
  renderer.setSize(width, height, false);
  renderer.setClearColor(0xffffff, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
  camera.position.set(0, 0.15, 7.2);

  const ambient = new THREE.AmbientLight(0xf8fafc, 1.85);
  const keyLight = new THREE.DirectionalLight(0x3898ff, 2.4);
  keyLight.position.set(4.5, 5.2, 6.0);
  const rimLight = new THREE.DirectionalLight(0x0071e3, 1.65);
  rimLight.position.set(-4.2, -2.8, 4.0);
  const coreLight = new THREE.PointLight(0x3898ff, 1.8, 12);
  coreLight.position.set(0, 0, 2.2);
  scene.add(ambient, keyLight, rimLight, coreLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const outerGeo = new THREE.TorusGeometry(2.25, 0.032, 24, 112);
  const outerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OPTICAL_PRISM_PALETTE.cyanHex),
    metalness: 0.35,
    roughness: 0.22,
    transparent: true,
    opacity: 0.36,
  });
  const outerRing = new THREE.Mesh(outerGeo, outerMat);
  outerRing.rotation.set(0.52, -0.28, 0.12);
  geometries.push(outerGeo);
  materials.push(outerMat);

  const lensGeo = new THREE.TorusGeometry(1.62, 0.115, 32, 112);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OPTICAL_PRISM_PALETTE.primaryHex),
    metalness: 0.08,
    roughness: 0.1,
    transmission: 0.72,
    thickness: 1.1,
    ior: 1.45,
    transparent: true,
    opacity: 0.28,
  });
  const glassRing = new THREE.Mesh(lensGeo, lensMat);
  glassRing.rotation.set(-0.44, 0.36, 0.2);
  geometries.push(lensGeo);
  materials.push(lensMat);

  const innerGeo = new THREE.TorusGeometry(1.04, 0.024, 20, 88);
  const innerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OPTICAL_PRISM_PALETTE.silverHex),
    metalness: 0.5,
    roughness: 0.18,
    transparent: true,
    opacity: 0.52,
  });
  const innerRing = new THREE.Mesh(innerGeo, innerMat);
  innerRing.rotation.set(0.28, 0.52, -0.3);
  geometries.push(innerGeo);
  materials.push(innerMat);

  const starGeo = new THREE.OctahedronGeometry(0.36, 0);
  const starMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OPTICAL_PRISM_PALETTE.cyanHex),
    emissive: new THREE.Color(OPTICAL_PRISM_PALETTE.primaryHex),
    emissiveIntensity: 0.28,
    metalness: 0.15,
    roughness: 0.14,
    transparent: true,
    opacity: 0.42,
  });
  const starCore = new THREE.Mesh(starGeo, starMat);
  geometries.push(starGeo);
  materials.push(starMat);

  const orbitGroup = new THREE.Group();
  const facetGeo = new THREE.OctahedronGeometry(0.075, 0);
  const facetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OPTICAL_PRISM_PALETTE.primaryHex),
    metalness: 0.3,
    roughness: 0.2,
    transparent: true,
    opacity: 0.4,
  });
  geometries.push(facetGeo);
  materials.push(facetMat);

  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const node = new THREE.Mesh(facetGeo, facetMat);
    node.position.set(
      Math.cos(angle) * 2.55,
      Math.sin(angle) * 1.45,
      Math.sin(angle * 2) * 0.45,
    );
    orbitGroup.add(node);
  }

  rootGroup.add(outerRing, glassRing, innerRing, starCore, orbitGroup);

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let paused = false;
  let disposed = false;
  let rafId = 0;

  const stepFrame = (timeMs: number) => {
    if (paused || disposed) {
      return;
    }
    const t = timeMs * 0.001;
    currentX += (targetX - currentX) * 0.075;
    currentY += (targetY - currentY) * 0.075;

    rootGroup.rotation.y = currentX * 0.42 + Math.sin(t * 0.35) * 0.12;
    rootGroup.rotation.x = -currentY * 0.32 + Math.cos(t * 0.28) * 0.08;
    rootGroup.position.y = Math.sin(t * 0.7) * 0.08;

    outerRing.rotation.z = t * 0.16;
    glassRing.rotation.z = -t * 0.22;
    innerRing.rotation.y = t * 0.28;
    starCore.rotation.y = t * 0.55;
    starCore.rotation.x = t * 0.35;
    orbitGroup.rotation.z = t * 0.12;

    renderer.render(scene, camera);
  };

  const scheduleNext = () => {
    if (paused || disposed || options?.autoStart === false) {
      return;
    }
    rafId = window.requestAnimationFrame((now) => {
      stepFrame(now);
      scheduleNext();
    });
  };

  if (options?.autoStart !== false && typeof window !== "undefined") {
    scheduleNext();
  }

  return {
    isWebGLAvailable: true,
    setPointer(nx: number, ny: number) {
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
    },
    setPaused(nextPaused: boolean) {
      if (paused === nextPaused || disposed) {
        return;
      }
      paused = nextPaused;
      if (paused && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!paused && options?.autoStart !== false) {
        scheduleNext();
      }
    },
    resize(nextWidth: number, nextHeight: number, dpr = initialDpr) {
      if (disposed) {
        return;
      }
      const safeW = Math.max(nextWidth, 1);
      const safeH = Math.max(nextHeight, 1);
      camera.aspect = safeW / safeH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(dpr, 2));
      renderer.setSize(safeW, safeH, false);
    },
    stepFrame,
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      if (rafId && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      for (const geo of geometries) {
        geo.dispose();
      }
      for (const mat of materials) {
        mat.dispose();
      }
      renderer.dispose();
    },
  };
}
