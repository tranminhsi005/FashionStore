import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const KEYFRAMES = [
  {
    p: 0.0,
    orb: [0, -1.95, -2.9, 1.25],
    garment: [0, -0.95, 0.25, 0.92, 0.25],
    rings: [0, -0.88, -0.8, 0.9],
  },
  {
    p: 0.24,
    orb: [2.6, 1.8, -4.5, 0.9],
    garment: [2.55, 0.1, -1.25, 0.92, 1.7],
    rings: [2.4, 0.1, -1.6, 0.85],
  },
  {
    p: 0.46,
    orb: [-2.8, 1.4, -4.8, 0.85],
    garment: [-2.65, -0.2, -1.5, 0.88, 3.3],
    rings: [0, -0.4, -2.4, 1.25],
  },
  {
    p: 0.65,
    orb: [0, -0.45, -2.6, 0.95],
    garment: [0, -0.42, 0.9, 1.05, 5.1],
    rings: [0, -0.4, 0.2, 0.96],
  },
  {
    p: 0.82,
    orb: [-2.2, -0.4, -3.8, 0.95],
    garment: [-2.35, 0.05, -0.7, 0.96, 6.6],
    rings: [-2.2, 0.05, -1.2, 0.9],
  },
  {
    p: 1.0,
    orb: [0, 0.15, -2.6, 1.35],
    garment: [0, 0.05, -0.2, 1.05, 8.2],
    rings: [0, 0.1, -0.9, 1.15],
  },
];

const TEXTURE_KEYS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "emissiveMap",
  "alphaMap",
  "bumpMap",
  "lightMap",
];

function disposeObjectTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of TEXTURE_KEYS) {
          if (mat[key] && typeof mat[key].dispose === "function") {
            mat[key].dispose();
          }
        }
        mat.dispose();
      }
    }
    if (typeof obj.dispose === "function" && obj !== root) {
      obj.dispose();
    }
  });
}

function sampleTrack(keyframes, progress, key, outArr) {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  let i = 0;
  while (i < keyframes.length - 2 && clamped > keyframes[i + 1].p) {
    i += 1;
  }
  const a = keyframes[i];
  const b = keyframes[i + 1] || a;
  const span = b.p - a.p;
  const rawT = span > 0 ? (clamped - a.p) / span : 0;
  const t = rawT * rawT * (3 - 2 * rawT); // smoothstep
  const va = a[key];
  const vb = b[key];
  for (let k = 0; k < va.length; k += 1) {
    outArr[k] = va[k] + (vb[k] - va[k]) * t;
  }
}

export default function ScrollStage3D({
  scrollProgressRef,
  dragRotationRef,
  modelUrl,
  paused = false,
  onModelReady,
}) {
  const hostRef = useRef(null);
  const stageApiRef = useRef(null);
  const pausedRef = useRef(paused);
  const scrollSourceRef = useRef(scrollProgressRef);
  const dragSourceRef = useRef(dragRotationRef);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    scrollSourceRef.current = scrollProgressRef;
    dragSourceRef.current = dragRotationRef;
  }, [scrollProgressRef, dragRotationRef]);

  useEffect(() => {
    pausedRef.current = paused;
    const api = stageApiRef.current;
    if (!api) return;
    if (paused) {
      api.renderer.setAnimationLoop(null);
    } else {
      api.renderer.setAnimationLoop(api.renderFrame);
    }
  }, [paused]);

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = hostRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      Promise.resolve().then(() => setWebglFailed(true));
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.dataset.stage = "scroll-3d";
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.82;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      60,
    );
    camera.position.set(0, 0.15, 6.2);

    // Lighting matching 60% Ivory / 30% Deep Navy / 10% Warm Orange
    const hemiLight = new THREE.HemisphereLight(0xf6f7df, 0x162a45, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfdfef7, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf47c2c, 1.4);
    rimLight.position.set(-4.5, 2.5, -3);
    scene.add(rimLight);

    // 1. Luminous Editorial Orb (Video 1 Sun Orb in Warm Orange -> Ivory)
    const orbUniforms = {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color(0xf47c2c) },
      uMidColor: { value: new THREE.Color(0xe06324) },
      uBotColor: { value: new THREE.Color(0xf6f7df) },
    };

    const orbGeometry = new THREE.SphereGeometry(1.85, 48, 32);
    const orbMaterial = new THREE.ShaderMaterial({
      uniforms: orbUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormalDir;
        varying vec3 vViewPos;
        varying vec2 vUvPos;
        void main() {
          vUvPos = uv;
          vNormalDir = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uBotColor;
        varying vec3 vNormalDir;
        varying vec3 vViewPos;
        varying vec2 vUvPos;
        void main() {
          vec3 N = normalize(vNormalDir);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
          float h = clamp(vUvPos.y + sin(uTime * 0.45 + vUvPos.x * 3.1415) * 0.03, 0.0, 1.0);
          vec3 grad = mix(uBotColor, uMidColor, smoothstep(0.08, 0.62, h));
          grad = mix(grad, uTopColor, smoothstep(0.55, 0.96, h));
          vec3 col = mix(grad, uTopColor, fresnel * 0.48);
          float alpha = mix(0.28, 0.92, smoothstep(0.06, 0.72, h)) + fresnel * 0.14;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
        }
      `,
    });
    const orbMesh = new THREE.Mesh(orbGeometry, orbMaterial);
    scene.add(orbMesh);

    // 2. Sculptural Architectural Halo Rings (Navy + Warm Orange)
    const ringGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(1.72, 0.022, 16, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x162a45,
      metalness: 0.55,
      roughness: 0.25,
    });
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRingMesh.rotation.set(0.35, 0.2, 0);

    const innerRingGeo = new THREE.TorusGeometry(1.42, 0.016, 16, 84);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0xc94d14,
      metalness: 0.45,
      roughness: 0.3,
    });
    const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRingMesh.rotation.set(-0.55, 0.4, 0.25);

    ringGroup.add(outerRingMesh, innerRingMesh);
    scene.add(ringGroup);

    // 3. Instanced Studio Depth Facets (1 draw call, zero green)
    const FACET_COUNT = 44;
    const facetGeo = new THREE.OctahedronGeometry(0.055, 0);
    const facetMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.25,
    });
    const facetMesh = new THREE.InstancedMesh(facetGeo, facetMat, FACET_COUNT);
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color(0x162a45),
      new THREE.Color(0xc94d14),
      new THREE.Color(0xf47c2c),
      new THREE.Color(0x262626),
    ];

    for (let i = 0; i < FACET_COUNT; i += 1) {
      const angle = (i / FACET_COUNT) * Math.PI * 2;
      const radius = 3.1 + (i % 5) * 0.85;
      dummy.position.set(
        Math.cos(angle * 1.7) * radius,
        ((i % 9) - 4) * 0.72,
        -1.2 - (i % 6) * 0.95,
      );
      dummy.rotation.set(i * 0.4, i * 0.7, i * 0.2);
      const s = 0.55 + (i % 4) * 0.28;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      facetMesh.setMatrixAt(i, dummy.matrix);
      facetMesh.setColorAt(i, palette[i % palette.length]);
    }
    facetMesh.instanceMatrix.needsUpdate = true;
    if (facetMesh.instanceColor) facetMesh.instanceColor.needsUpdate = true;
    facetMesh.matrixAutoUpdate = true;
    scene.add(facetMesh);

    // 4. Garment Centerpiece Group (holds normalized async .glb)
    const garmentGroup = new THREE.Group();
    scene.add(garmentGroup);

    // Pre-allocated scratch arrays & state (zero per-frame allocations)
    const orbSample = [0, 0, 0, 1];
    const garmentSample = [0, 0, 0, 1, 0];
    const ringSample = [0, 0, 0, 1];
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    const animState = {
      smoothProgress: scrollSourceRef.current?.current || 0,
      modelRevealScale: 0.01,
      hasModel: false,
      dragYawSmooth: 0,
      dragPitchSmooth: 0,
    };

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function handlePointerMove(event) {
      if (reducedMotion) return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTarget.x = nx * 0.32;
      pointerTarget.y = -ny * 0.2;
    }

    function handleResize() {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize);

    const timer = new THREE.Timer();
    timer.connect(document);

    function renderFrame() {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();
      const lerpAlpha = 1 - Math.exp(-8 * dt);

      orbUniforms.uTime.value = elapsed;

      const rawProgress = scrollSourceRef.current
        ? scrollSourceRef.current.current
        : 0;
      animState.smoothProgress +=
        (rawProgress - animState.smoothProgress) * lerpAlpha;

      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * lerpAlpha;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * lerpAlpha;

      const dragTarget = dragSourceRef.current?.current || { yaw: 0, pitch: 0 };
      animState.dragYawSmooth +=
        (dragTarget.yaw - animState.dragYawSmooth) * lerpAlpha;
      animState.dragPitchSmooth +=
        (dragTarget.pitch - animState.dragPitchSmooth) * lerpAlpha;

      const p = animState.smoothProgress;
      sampleTrack(KEYFRAMES, p, "orb", orbSample);
      sampleTrack(KEYFRAMES, p, "garment", garmentSample);
      sampleTrack(KEYFRAMES, p, "rings", ringSample);

      // Update Orb
      orbMesh.position.set(
        orbSample[0] + pointerSmooth.x * 0.45,
        orbSample[1] + pointerSmooth.y * 0.35 + (reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.06),
        orbSample[2],
      );
      orbMesh.scale.setScalar(orbSample[3]);

      // Update Halo Rings
      ringGroup.position.set(
        ringSample[0] + pointerSmooth.x * 0.65,
        ringSample[1] + pointerSmooth.y * 0.5,
        ringSample[2],
      );
      ringGroup.scale.setScalar(ringSample[3]);
      if (!reducedMotion) {
        outerRingMesh.rotation.z = elapsed * 0.16 + p * 2.1;
        innerRingMesh.rotation.x = -0.55 - elapsed * 0.22 + p * 1.4;
      }

      // Gentle drift of depth facets
      if (!reducedMotion) {
        facetMesh.rotation.y = elapsed * 0.045 + p * 0.7;
        facetMesh.position.x = pointerSmooth.x * 0.9;
        facetMesh.position.y = pointerSmooth.y * 0.6;
      }

      // Update Garment Centerpiece
      if (animState.hasModel) {
        animState.modelRevealScale += (1 - animState.modelRevealScale) * Math.min(1, dt * 7);
      } else {
        animState.modelRevealScale = 0.01;
      }

      const finalGarmentScale = garmentSample[3] * animState.modelRevealScale;
      garmentGroup.position.set(
        garmentSample[0] + pointerSmooth.x * 0.55,
        garmentSample[1] + pointerSmooth.y * 0.35 + (reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.045),
        garmentSample[2],
      );
      garmentGroup.scale.setScalar(finalGarmentScale);
      garmentGroup.rotation.y =
        garmentSample[4] +
        animState.dragYawSmooth +
        (reducedMotion ? 0 : elapsed * 0.18);
      garmentGroup.rotation.x = animState.dragPitchSmooth * 0.45;

      renderer.render(scene, camera);
    }

    stageApiRef.current = {
      renderer,
      scene,
      camera,
      garmentGroup,
      animState,
      renderFrame,
    };

    if (!pausedRef.current) {
      renderer.setAnimationLoop(renderFrame);
    }

    return () => {
      stageApiRef.current = null;
      renderer.setAnimationLoop(null);
      timer.dispose();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      disposeObjectTree(garmentGroup);
      orbGeometry.dispose();
      orbMaterial.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      facetGeo.dispose();
      facetMat.dispose();
      envTarget.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  // Swap .glb model cleanly without recreating WebGL context
  useEffect(() => {
    const api = stageApiRef.current;
    if (!api || !modelUrl) return undefined;

    const loadState = { cancelled: false };
    const loader = new GLTFLoader();
    api.animState.hasModel = false;
    api.animState.modelRevealScale = 0.01;

    while (api.garmentGroup.children.length > 0) {
      const child = api.garmentGroup.children[0];
      api.garmentGroup.remove(child);
      disposeObjectTree(child);
    }

    loader.load(
      modelUrl,
      (gltf) => {
        if (loadState.cancelled || !stageApiRef.current) {
          disposeObjectTree(gltf.scene);
          return;
        }

        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.y, size.x * 0.78, size.z * 0.78, 0.001);
        const normScale = 2.55 / maxDim;

        root.position.set(
          -center.x * normScale,
          -center.y * normScale,
          -center.z * normScale,
        );
        root.scale.setScalar(normScale);

        api.garmentGroup.add(root);
        api.animState.hasModel = true;
        onModelReady?.(true);
      },
      undefined,
      () => {
        if (!loadState.cancelled) {
          onModelReady?.(false);
        }
      },
    );

    return () => {
      loadState.cancelled = true;
    };
  }, [modelUrl, onModelReady]);

  if (webglFailed) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(244, 124, 44, 0.65) 0%, rgba(201, 77, 20, 0.25) 46%, rgba(246, 247, 223, 0) 75%)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
