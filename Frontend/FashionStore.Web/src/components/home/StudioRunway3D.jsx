import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowUpRight, MoveHorizontal, ShoppingBag } from "lucide-react";
import { SHOWCASE_FALLBACK_ITEMS } from "../../data/showcaseCatalog";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";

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

const RUNWAY_BACKDROPS = [
  "SẮC CAM",
  "PHOM CHUẨN",
  "LỤA XANH",
  "DẠ HỘI",
  "TRÌNH DIỄN",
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
  });
}

function createFloorShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, "rgba(10, 26, 60, 0.34)");
    grad.addColorStop(0.55, "rgba(10, 26, 60, 0.12)");
    grad.addColorStop(1, "rgba(10, 26, 60, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function StudioRunway3D({ products = [], onQuickAdd }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const progressRef = useRef(0);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    targetYaw: 0,
    smoothYaw: 0,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);

  const runwayItems = useMemo(() => {
    const live3D = (products || []).filter(
      (item) => item?.coMoHinh3D && item?.duongDanMoHinh3D,
    );
    const merged = [];
    const seenSlugs = new Set();

    for (const item of [...live3D, ...SHOWCASE_FALLBACK_ITEMS]) {
      if (!item?.duongDanMoHinh3D) continue;
      if (item.slug && seenSlugs.has(item.slug)) continue;
      if (item.slug) seenSlugs.add(item.slug);
      merged.push({
        ...item,
        backdropWord: RUNWAY_BACKDROPS[merged.length] || "ATELIER 3D",
      });
      if (merged.length >= 5) break;
    }

    return merged;
  }, [products]);

  const runwayUrlsKey = useMemo(
    () => runwayItems.map((i) => i.duongDanMoHinh3D).join("|"),
    [runwayItems],
  );

  // Scroll tracking for runway corridor progress & active garment step
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const rafState = { id: 0 };
    const totalStations = Math.max(1, runwayItems.length);

    const handleScroll = () => {
      rafState.id = 0;
      const rect = section.getBoundingClientRect();
      const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollSpan));
      progressRef.current = p;

      const idx = Math.min(
        totalStations - 1,
        Math.round(p * (totalStations - 1)),
      );
      setActiveIndex((prev) => (prev === idx ? prev : idx));
    };

    const schedule = () => {
      if (!rafState.id) rafState.id = requestAnimationFrame(handleScroll);
    };

    handleScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafState.id) cancelAnimationFrame(rafState.id);
    };
  }, [runwayItems.length]);

  // Three.js runway scene + lazy pause via IntersectionObserver
  useEffect(() => {
    const container = stageRef.current;
    const section = sectionRef.current;
    if (!container || !section || runwayItems.length === 0) return undefined;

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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, true);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.5;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 3.8);

    // Calibrated pure white neutral studio rig (true garment color accuracy)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.96);
    keyLight.position.set(3, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.45);
    fillLight.position.set(-4, 2.5, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe7dc, 0.4);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    // Runway corridor stations
    const floorShadowTex = createFloorShadowTexture();
    const ringGeo = new THREE.TorusGeometry(0.95, 0.015, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff5b1a,
      transparent: true,
      opacity: 0.72,
    });
    const shadowGeo = new THREE.PlaneGeometry(2.3, 2.3);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: floorShadowTex,
      transparent: true,
      depthWrite: false,
    });

    const stations = runwayItems.map((item, idx) => {
      const stationGroup = new THREE.Group();
      const xPos = idx % 2 === 0 ? -0.45 : 0.45;
      const zPos = -idx * 3.8;
      stationGroup.position.set(xPos, 0, zPos);

      const floorRing = new THREE.Mesh(ringGeo, ringMat);
      floorRing.rotation.x = Math.PI / 2;
      floorRing.position.y = -1.16;
      stationGroup.add(floorRing);

      const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = -1.17;
      stationGroup.add(shadowDisc);

      const modelPivot = new THREE.Group();
      stationGroup.add(modelPivot);
      scene.add(stationGroup);

      return { item, xPos, zPos, stationGroup, modelPivot };
    });

    // Load bundled / live GLB files asynchronously
    const loader = new GLTFLoader();
    const loadState = { cancelled: false };

    stations.forEach((station) => {
      loader.load(
        station.item.duongDanMoHinh3D,
        (gltf) => {
          if (loadState.cancelled) {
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
          const normScale = 2.3 / maxDim;

          root.position.set(
            -center.x * normScale,
            -center.y * normScale + 0.04,
            -center.z * normScale,
          );
          root.scale.setScalar(normScale);
          station.modelPivot.add(root);
        },
        undefined,
        () => {
          // Skip broken model silently so runway stays smooth
        },
      );
    });

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timer = new THREE.Timer();
    const animState = {
      visible: true,
      smoothProgress: progressRef.current,
    };
    const lookTarget = new THREE.Vector3(0, 0.05, 0);
    const camPosTarget = new THREE.Vector3();

    const renderFrame = (timestamp) => {
      if (!animState.visible) return;
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      animState.smoothProgress +=
        (progressRef.current - animState.smoothProgress) * Math.min(1, dt * 8);
      dragStateRef.current.smoothYaw +=
        (dragStateRef.current.targetYaw - dragStateRef.current.smoothYaw) *
        Math.min(1, dt * 10);

      const maxIdx = Math.max(1, stations.length - 1);
      const exactIdx = animState.smoothProgress * maxIdx;
      const i0 = Math.min(stations.length - 1, Math.floor(exactIdx));
      const i1 = Math.min(stations.length - 1, i0 + 1);
      const blend = exactIdx - i0;

      const s0 = stations[i0];
      const s1 = stations[i1];
      const targetX = THREE.MathUtils.lerp(s0.xPos, s1.xPos, blend);
      const targetZ = THREE.MathUtils.lerp(s0.zPos, s1.zPos, blend);

      camPosTarget.set(targetX * 0.5, 0.25, targetZ + 3.65);
      camera.position.lerp(camPosTarget, Math.min(1, dt * 8));
      lookTarget.set(targetX, 0.04, targetZ);
      camera.lookAt(lookTarget);

      stations.forEach((station, idx) => {
        const autoSpin = prefersReduced ? 0 : elapsed * 0.28 + idx * 0.7;
        const isCurrent = Math.round(exactIdx) === idx;
        station.modelPivot.rotation.y =
          autoSpin + (isCurrent ? dragStateRef.current.smoothYaw : 0);
        station.modelPivot.position.y = prefersReduced
          ? 0
          : Math.sin(elapsed * 1.4 + idx) * 0.035;
      });

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleNow = entries[0]?.isIntersecting ?? true;
        animState.visible = visibleNow;
        if (visibleNow) {
          renderer.setAnimationLoop(renderFrame);
        } else {
          renderer.setAnimationLoop(null);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(section);
    renderer.setAnimationLoop(renderFrame);

    const handleResize = () => {
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      if (!nextW || !nextH) return;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, true);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      loadState.cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      renderer.setAnimationLoop(null);
      timer.dispose();

      stations.forEach((station) => disposeObjectTree(station.stationGroup));
      ringGeo.dispose();
      ringMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      floorShadowTex.dispose();
      envTarget.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [runwayItems, runwayUrlsKey]);

  function handlePointerDown(event) {
    dragStateRef.current.active = true;
    dragStateRef.current.startX = event.clientX;
  }

  function handlePointerMove(event) {
    if (!dragStateRef.current.active) return;
    const dx = event.clientX - dragStateRef.current.startX;
    dragStateRef.current.startX = event.clientX;
    dragStateRef.current.targetYaw += dx * 0.011;
  }

  function handlePointerUp() {
    dragStateRef.current.active = false;
  }

  function jumpToStation(index) {
    const section = sectionRef.current;
    if (!section) return;
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight);
    const maxIdx = Math.max(1, runwayItems.length - 1);
    window.scrollTo({
      top: sectionTop + scrollSpan * (index / maxIdx),
      behavior: "smooth",
    });
  }

  const currentItem = runwayItems[activeIndex] || runwayItems[0];
  const totalCount = String(runwayItems.length).padStart(2, "0");
  const currentNum = String(activeIndex + 1).padStart(2, "0");

  return (
    <section
      id="studio"
      ref={sectionRef}
      aria-label="Phòng thử đồ 3D tương tác"
      className="relative z-10 h-[480vh] bg-[#FAFAF8]"
    >
      <div
        className="sticky top-0 h-svh w-full overflow-hidden bg-[#FAFAF8]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Subtle studio radial ambient backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 44%, rgba(255,91,26,0.06), transparent 58%)",
          }}
        />

        {/* Giant Outlined Backdrop Typography */}
        <span
          aria-hidden="true"
          className="fs-stroke-text font-display pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap uppercase leading-[0.82] opacity-[0.06] select-none"
          style={{ fontSize: "clamp(5.5rem, 20vw, 18rem)" }}
        >
          {currentItem?.backdropWord || "ATELIER 3D"}
        </span>

        {/* 3D Canvas Container */}
        {!webglFailed ? (
          <div
            ref={stageRef}
            className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
          />
        ) : (
          <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
            <div className="fs-glass max-w-md rounded-card p-6 text-center">
              <p className="font-display text-2xl uppercase text-[#0A1A3C]">
                {currentItem?.ten}
              </p>
              <p className="mt-2 text-sm text-[#0A1A3C]/70">
                {currentItem?.moTaNgan}
              </p>
            </div>
          </div>
        )}

        {/* Top-left Drag Hint */}
        <div className="fs-glass pointer-events-none absolute top-20 left-4 z-20 inline-flex items-center gap-2 rounded-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A1A3C] sm:top-22 sm:left-9">
          <MoveHorizontal size={14} className="text-[#FF5B1A]" aria-hidden="true" />
          <span>Kéo xoay 360° · Cuộn xem từng mẫu</span>
        </div>

        {/* Top-right Counter */}
        <div
          aria-live="polite"
          className="font-display pointer-events-none absolute top-20 right-4 z-20 text-3xl text-[#0A1A3C] tabular-nums sm:top-22 sm:right-9 sm:text-5xl"
        >
          {currentNum}
          <span className="text-[#FF5B1A]">/{totalCount}</span>
        </div>

        {/* Bottom-left Active 3D Look Card */}
        {currentItem && (
          <div className="fs-glass absolute right-14 bottom-6 left-4 z-20 max-w-sm rounded-[22px] p-5 text-[#0A1A3C] sm:right-auto sm:bottom-9 sm:left-9 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF5B1A]">
                {currentItem.tenDanhMuc || "3D STUDIO LOOK"}
              </span>
              {currentItem.giaThapNhat != null && (
                <span className="font-mono text-xs font-bold text-[#0A1A3C] tabular-nums">
                  {dinhDangTienVietNam(currentItem.giaThapNhat)}
                </span>
              )}
            </div>

            <h3 className="font-display mt-2 uppercase leading-[1.02] text-2xl text-[#0A1A3C] sm:text-[1.75rem]">
              {currentItem.ten}
            </h3>

            <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#0A1A3C]/70">
              {currentItem.moTaNgan}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                to={
                  currentItem.isFallback
                    ? "/san-pham"
                    : `/san-pham/${currentItem.slug}`
                }
                className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#0A1A3C] px-4 text-xs font-semibold text-[#FAFAF8] hover:bg-[#FF5B1A]"
              >
                <span>{currentItem.isFallback ? "Mở bộ sưu tập" : "Xem chi tiết 3D"}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>

              {!currentItem.isFallback && onQuickAdd && (
                <button
                  type="button"
                  onClick={() => onQuickAdd(currentItem)}
                  className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border border-[#FF5B1A]/45 bg-[#FF5B1A]/12 px-3.5 text-xs font-semibold text-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
                >
                  <ShoppingBag size={13} aria-hidden="true" />
                  <span>Chọn size</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Right vertical jump dots */}
        <div
          className="absolute top-1/2 right-4 z-20 flex -translate-y-1/2 flex-col gap-2.5 sm:right-7"
          role="tablist"
          aria-label="Chọn mẫu 3D trên sàn diễn"
        >
          {runwayItems.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id || idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Xem ${item.ten}`}
                onClick={() => jumpToStation(idx)}
                className="rounded-full transition-all duration-300"
                style={{
                  width: active ? 10 : 7,
                  height: active ? 24 : 7,
                  backgroundColor: active
                    ? "#FF5B1A"
                    : "rgba(10, 26, 60, 0.24)",
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
