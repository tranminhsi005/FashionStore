import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const KEYFRAMES = [
  {
    p: 0.0,
    orb: [0, -1.85, -2.9, 1.2],
    garment: [0, -0.92, 0.25, 0.92, 0.25],
    orbit: [0, -0.78, 0.0, 1.0],
  },
  {
    p: 0.24,
    orb: [2.5, 1.6, -4.5, 0.85],
    garment: [2.5, 0.05, -1.25, 0.9, 1.7],
    orbit: [2.35, 0.05, -1.3, 0.9],
  },
  {
    p: 0.46,
    orb: [-2.7, 1.3, -4.8, 0.8],
    garment: [-2.6, -0.2, -1.5, 0.88, 3.3],
    orbit: [0, -0.2, -2.1, 1.12],
  },
  {
    p: 0.65,
    orb: [0, -0.45, -2.6, 0.92],
    garment: [0, -0.42, 0.85, 1.02, 5.1],
    orbit: [0, -0.35, 0.3, 1.02],
  },
  {
    p: 0.82,
    orb: [-2.2, -0.4, -3.8, 0.9],
    garment: [-2.3, 0.05, -0.7, 0.94, 6.6],
    orbit: [-2.15, 0.05, -0.95, 0.92],
  },
  {
    p: 1.0,
    orb: [0, 0.1, -2.6, 1.25],
    garment: [0, 0.05, -0.2, 1.02, 8.2],
    orbit: [0, 0.08, -0.5, 1.12],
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
    if (obj.userData?.onDispose) {
      obj.userData.onDispose();
    }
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

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintCardCanvas(ctx, w, h, card, index, loadedImg) {
  ctx.clearRect(0, 0, w, h);

  // Outer ivory studio frame with subtle border
  drawRoundedRectPath(ctx, 4, 4, w - 8, h - 8, 22);
  ctx.fillStyle = "#FDFEF7";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = index % 2 === 0 ? "rgba(22, 42, 69, 0.28)" : "rgba(201, 77, 20, 0.35)";
  ctx.stroke();

  const imgX = 14;
  const imgY = 14;
  const imgW = w - 28;
  const imgH = h - 78;

  ctx.save();
  drawRoundedRectPath(ctx, imgX, imgY, imgW, imgH, 16);
  ctx.clip();

  if (loadedImg && loadedImg.naturalWidth > 0) {
    const scale = Math.max(imgW / loadedImg.naturalWidth, imgH / loadedImg.naturalHeight);
    const drawW = loadedImg.naturalWidth * scale;
    const drawH = loadedImg.naturalHeight * scale;
    const dx = imgX + (imgW - drawW) / 2;
    const dy = imgY + (imgH - drawH) / 2;
    ctx.drawImage(loadedImg, dx, dy, drawW, drawH);
  } else {
    // Crisp Navy / Orange studio miniature card when no 2D image exists
    const isNavy = index % 2 === 0;
    ctx.fillStyle = isNavy ? "#162A45" : "#EEEFCF";
    ctx.fillRect(imgX, imgY, imgW, imgH);

    // Inner studio frame accent
    drawRoundedRectPath(ctx, imgX + imgW / 2 - 42, imgY + imgH / 2 - 42, 84, 84, 18);
    ctx.fillStyle = isNavy ? "rgba(246, 247, 223, 0.1)" : "#162A45";
    ctx.fill();

    ctx.fillStyle = "#F47C2C";
    ctx.font = "700 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(index + 1).padStart(2, "0"), imgX + imgW / 2, imgY + imgH / 2 + 2);

    // Subtle orange tag pill top-right
    drawRoundedRectPath(ctx, imgX + imgW - 58, imgY + 12, 46, 22, 11);
    ctx.fillStyle = "#C94D14";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 11px monospace";
    ctx.fillText("SS26", imgX + imgW - 35, imgY + 23);
  }
  ctx.restore();

  // Bottom typography caption strip
  const title = (card?.title || `Thiết kế ${index + 1}`).slice(0, 22);
  const category = (card?.category || "FashionStore").slice(0, 20).toUpperCase();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#C94D14";
  ctx.font = "700 11px monospace";
  ctx.fillText(category, 16, h - 52);

  ctx.fillStyle = "#0A0A0A";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText(title, 16, h - 34);
}

function createProductCardTexture(card, index) {
  const w = 256;
  const h = 330;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const texState = { disposed: false };

  if (ctx) {
    paintCardCanvas(ctx, w, h, card, index, null);
    texture.needsUpdate = true;

    if (card?.imageUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (texState.disposed) return;
        paintCardCanvas(ctx, w, h, card, index, img);
        texture.needsUpdate = true;
      };
      img.src = card.imageUrl;
    }
  }

  return {
    texture,
    disposeGuard: () => {
      texState.disposed = true;
    },
  };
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
  const t = rawT * rawT * (3 - 2 * rawT);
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
  productCards = [],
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

  // Initialize Three.js WebGL stage once with viewport-locked sizing & neutral lighting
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

    const initW = window.innerWidth;
    const initH = Math.max(window.innerHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, true);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.dataset.stage = "scroll-3d";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.25;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60);
    camera.position.set(0, 0.15, 6.2);

    // Pure white neutral lighting so uploaded .glb models keep faithful true colors
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.75);
    keyLight.position.set(3, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.25);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    // Subtle Editorial Warm-Orange -> Ivory Sun Orb behind centerpiece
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
          vec3 col = mix(grad, uTopColor, fresnel * 0.42);
          float alpha = mix(0.22, 0.78, smoothstep(0.06, 0.72, h)) + fresnel * 0.12;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
        }
      `,
    });
    const orbMesh = new THREE.Mesh(orbGeometry, orbMaterial);
    scene.add(orbMesh);

    // Group holding small orbiting product image cards (replaces particles & rings)
    const orbitCardsGroup = new THREE.Group();
    scene.add(orbitCardsGroup);

    // Garment Centerpiece Group (holds normalized async .glb)
    const garmentGroup = new THREE.Group();
    scene.add(garmentGroup);

    // Pre-allocated scratch arrays & state (zero per-frame allocations)
    const orbSample = [0, 0, 0, 1];
    const garmentSample = [0, 0, 0, 1, 0];
    const orbitSample = [0, 0, 0, 1];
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
      pointerTarget.x = nx * 0.3;
      pointerTarget.y = -ny * 0.18;
    }

    function handleResize() {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, true);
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
      sampleTrack(KEYFRAMES, p, "orbit", orbitSample);

      // Update Orb
      orbMesh.position.set(
        orbSample[0] + pointerSmooth.x * 0.4,
        orbSample[1] +
          pointerSmooth.y * 0.3 +
          (reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.05),
        orbSample[2],
      );
      orbMesh.scale.setScalar(orbSample[3]);

      // Update Orbiting Product Image Cards
      orbitCardsGroup.position.set(
        orbitSample[0] + pointerSmooth.x * 0.6,
        orbitSample[1] + pointerSmooth.y * 0.45,
        orbitSample[2],
      );
      orbitCardsGroup.scale.setScalar(orbitSample[3]);

      const orbitSpin = reducedMotion ? p * Math.PI * 1.4 : elapsed * 0.22 + p * Math.PI * 1.4;
      const cards = orbitCardsGroup.children;
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        const { baseAngle, radius, baseY, phase } = card.userData;
        const theta = baseAngle + orbitSpin;
        const bob = reducedMotion ? 0 : Math.sin(elapsed * 0.9 + phase) * 0.1;
        card.position.set(
          Math.cos(theta) * radius,
          baseY + bob,
          Math.sin(theta) * radius * 0.78,
        );
        card.lookAt(camera.position);
      }

      // Update Garment Centerpiece
      if (animState.hasModel) {
        animState.modelRevealScale +=
          (1 - animState.modelRevealScale) * Math.min(1, dt * 7);
      } else {
        animState.modelRevealScale = 0.01;
      }

      const finalGarmentScale = garmentSample[3] * animState.modelRevealScale;
      garmentGroup.position.set(
        garmentSample[0] + pointerSmooth.x * 0.5,
        garmentSample[1] +
          pointerSmooth.y * 0.3 +
          (reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.04),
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
      orbitCardsGroup,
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
      disposeObjectTree(orbitCardsGroup);
      orbGeometry.dispose();
      orbMaterial.dispose();
      envTarget.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  // Populate small orbiting product photo cards around the 3D centerpiece
  useEffect(() => {
    const api = stageApiRef.current;
    if (!api) return;

    while (api.orbitCardsGroup.children.length > 0) {
      const child = api.orbitCardsGroup.children[0];
      api.orbitCardsGroup.remove(child);
      disposeObjectTree(child);
    }

    const totalSlots = 8;
    const sourceCards = productCards.length > 0 ? productCards : [null];
    const cardGeo = new THREE.PlaneGeometry(0.42, 0.54);

    for (let i = 0; i < totalSlots; i += 1) {
      const cardData = sourceCards[i % sourceCards.length];
      const { texture, disposeGuard } = createProductCardTexture(cardData, i);
      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(i === 0 ? cardGeo : cardGeo.clone(), mat);
      const angle = (i / totalSlots) * Math.PI * 2;
      mesh.userData = {
        baseAngle: angle,
        radius: 2.65 + (i % 2) * 0.35,
        baseY: Math.sin(angle * 2) * 0.48,
        phase: i * 0.9,
        onDispose: disposeGuard,
      };
      api.orbitCardsGroup.add(mesh);
    }
  }, [productCards]);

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
        className="pointer-events-none fixed top-0 left-0 z-0 h-screen w-screen overflow-hidden"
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
      className="pointer-events-none fixed top-0 left-0 z-0 h-screen w-screen overflow-hidden"
      aria-hidden="true"
    />
  );
}
