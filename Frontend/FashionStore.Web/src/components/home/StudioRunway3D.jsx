import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SHOWCASE_FALLBACK_ITEMS } from "../../data/showcaseCatalog";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import {
  createRadialFloorTexture,
  createStudioEnvironment,
  tuneStudioGarmentMaterials,
} from "../../utils/studioLighting3D";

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

const CAMERA_POSES = [
  { h: 1.62, y: 0, f0: 1.0, f1: 1.18, d0: 4.9, d1: 3.4, a0: -0.5, a1: 0.35, c0: 0.3, c1: 0.1, r: 0.7 },
  { h: 1.78, y: 0, f0: 0.95, f1: 0.85, d0: 5.2, d1: 4.2, a0: 0.5, a1: -0.4, c0: 0.3, c1: 0.15, r: 0.8 },
  { h: 1.76, y: 0, f0: 0.85, f1: 1.4, d0: 5.0, d1: 3.0, a0: -0.45, a1: 0.5, c0: -0.4, c1: 0.15, r: 0.8 },
  { h: 1.72, y: 0, f0: 0.95, f1: 0.5, d0: 5.0, d1: 3.8, a0: 0.45, a1: -0.5, c0: 0.3, c1: 0.05, r: 0.75 },
  { h: 1.45, y: 0.22, f0: 0.95, f1: 0.95, d0: 4.1, d1: 2.9, a0: -0.35, a1: 0.4, c0: 0.25, c1: 0.1, r: 0.65 },
];

const FALLBACK_WORDS = ["NAVY", "XÁM", "ĐÊM", "NÂU", "TRẮNG"];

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

function getBackdropKeyword(item, idx) {
  const cat = (item?.tenDanhMuc || "").trim();
  if (cat) {
    const firstWord = cat.split(/\s+/)[0];
    if (firstWord && firstWord.length <= 10) return firstWord.toUpperCase();
  }
  return FALLBACK_WORDS[idx % FALLBACK_WORDS.length];
}

function lerpNum(a, b, t) {
  return a + (b - a) * t;
}

function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

function samplePose(cfg, u) {
  return {
    x: cfg.x,
    y: lerpNum(cfg.f0, cfg.f1, u),
    z: cfg.z,
    a: lerpNum(cfg.a0, cfg.a1, u),
    d: lerpNum(cfg.d0, cfg.d1, u),
    h: lerpNum(cfg.c0, cfg.c1, u),
  };
}

function mixPoses(a, b, t) {
  return {
    x: lerpNum(a.x, b.x, t),
    y: lerpNum(a.y, b.y, t),
    z: lerpNum(a.z, b.z, t),
    a: lerpNum(a.a, b.a, t),
    d: lerpNum(a.d, b.d, t),
    h: lerpNum(a.h, b.h, t),
  };
}

export default function StudioRunway3D({
  products = [],
  isLoadingProducts = false,
  onQuickAdd,
  onQuickBuy,
}) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const sceneApiRef = useRef(null);
  const dragRef = useRef({ down: false, lx: 0, dr: 0 });
  const pointerRef = useRef({ mx: 0, my: 0 });
  const prevActiveRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedModels, setLoadedModels] = useState(false);
  const [shouldLoadModels, setShouldLoadModels] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const [webglFailed, setWebglFailed] = useState(false);

  const runwayItems = useMemo(() => {
    const live3D = (products || []).filter(
      (item) => item?.coMoHinh3D && item?.duongDanMoHinh3D,
    );
    const source =
      live3D.length > 0
        ? live3D
        : isLoadingProducts
          ? []
          : SHOWCASE_FALLBACK_ITEMS;

    const out = [];
    const seen = new Set();

    for (const item of source) {
      if (!item?.duongDanMoHinh3D) continue;
      if (item.slug && seen.has(item.slug)) continue;
      if (item.slug) seen.add(item.slug);

      const idx = out.length;
      const pose = CAMERA_POSES[idx % CAMERA_POSES.length];
      out.push({
        ...item,
        ...pose,
        x: idx % 2 ? 0.55 : -0.55,
        z: -idx * 4.8,
        backdropWord: getBackdropKeyword(item, idx),
      });
      if (out.length >= 5) break;
    }

    return out;
  }, [products, isLoadingProducts]);

  const runwayItemsRef = useRef(runwayItems);
  useEffect(() => {
    runwayItemsRef.current = runwayItems;
  }, [runwayItems]);

  const runwayUrlsKey = useMemo(
    () => runwayItems.map((i) => i.duongDanMoHinh3D).join("|"),
    [runwayItems],
  );

  // Trigger gentle entrance twirl when active model changes
  useEffect(() => {
    if (prevActiveRef.current === activeIndex) return;
    prevActiveRef.current = activeIndex;
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const api = sceneApiRef.current;
    const target = api?.stations?.[activeIndex];
    if (target && !rm) {
      target.spin = Math.PI * 1.4;
    }
  }, [activeIndex]);

  // Initialize Three.js WebGL context ONCE on mount (fixes context-loss null precision errors)
  useEffect(() => {
    const sec = sectionRef.current;
    const stg = stageRef.current;
    const host = canvasHostRef.current;
    if (!sec || !stg || !host) return undefined;

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0xffffff, 0);

    const canvas = renderer.domElement;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Mô hình 3D các set đồ, kéo ngang để xoay");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "pan-y";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xfafaf8, 5.2, 10.5);

    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

    const envTarget = createStudioEnvironment(renderer);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1;

    const rig = new THREE.Group();
    scene.add(rig);

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 5.5, 4.5);
    key.castShadow = false;

    const rim = new THREE.DirectionalLight(0xff5b1a, 2.6);
    rim.position.set(-4, 3, -4);

    const fill = new THREE.DirectionalLight(0x6f8fe8, 0.9);
    fill.position.set(4.5, 1.5, -3);

    rig.add(key, key.target, rim, rim.target, fill, fill.target);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c4dd, 0.55));

    const tGlow = createRadialFloorTexture("rgba(255,91,26,0.34)");
    const tBlob = createRadialFloorTexture("rgba(10,26,60,0.38)");

    const modelsGroup = new THREE.Group();
    scene.add(modelsGroup);

    const animState = {
      cancelled: false,
      vis: false,
      run: false,
      pS: 0,
      curIdx: 0,
      rafId: 0,
      secTop: 0,
      secSpan: 1,
      lastFov: 30,
    };

    const api = {
      renderer,
      scene,
      cam,
      canvas,
      modelsGroup,
      tGlow,
      tBlob,
      stations: [],
      animState,
    };
    sceneApiRef.current = api;

    const measureSection = () => {
      animState.secTop = sec.getBoundingClientRect().top + window.scrollY;
      animState.secSpan = Math.max(1, sec.offsetHeight - window.innerHeight);
    };

    const syncSize = () => {
      const w = stg.clientWidth || window.innerWidth;
      const h = stg.clientHeight || window.innerHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      measureSection();
    };
    syncSize();
    window.addEventListener("resize", syncSize);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measureSection);
      resizeObserver.observe(sec);
    }

    const onPointerDown = (e) => {
      dragRef.current.down = true;
      dragRef.current.lx = e.clientX;
      canvas.style.cursor = "grabbing";
    };
    canvas.addEventListener("pointerdown", onPointerDown);

    const renderFrame = (t) => {
      const items = runwayItemsRef.current;
      const N = items.length;
      if (N === 0) {
        renderer.render(scene, cam);
        return;
      }

      const tg = Math.min(
        1,
        Math.max(0, (window.scrollY - animState.secTop) / animState.secSpan),
      );
      animState.pS = rm ? tg : animState.pS + (tg - animState.pS) * 0.09;

      const s = animState.pS * N;
      const i = Math.min(N - 1, Math.floor(s));
      const f = s - i;
      const H = 0.72;
      let P;
      let tf = 0;

      if (f < H || i === N - 1) {
        P = samplePose(items[i], Math.min(1, f / H));
      } else {
        tf = (f - H) / (1 - H);
        P = mixPoses(
          samplePose(items[i], 1),
          samplePose(items[i + 1], 0),
          smoothStep(tf),
        );
      }

      const nextCur = f < 0.86 || i === N - 1 ? i : i + 1;
      if (nextCur !== animState.curIdx) {
        animState.curIdx = nextCur;
        setActiveIndex(nextCur);
      }

      const asp = cam.aspect;
      const k = 1 + Math.max(0, 1 - asp) * 0.4;
      cam.position.set(
        P.x + Math.sin(P.a) * P.d * k + pointerRef.current.mx * 0.35,
        P.y + P.h + pointerRef.current.my * -0.12,
        P.z + Math.cos(P.a) * P.d * k,
      );
      cam.lookAt(P.x, P.y, P.z);
      cam.rotateZ(Math.sin(tf * Math.PI) * 0.07);
      const nextFov = 30 + Math.sin(tf * Math.PI) * 7;
      if (Math.abs(nextFov - animState.lastFov) > 0.01) {
        cam.fov = nextFov;
        animState.lastFov = nextFov;
        cam.updateProjectionMatrix();
      }

      rig.position.set(P.x, 0, P.z);
      key.target.position.set(P.x, 0, P.z);
      rim.target.position.set(P.x, 0, P.z);
      fill.target.position.set(P.x, 0, P.z);

      if (!dragRef.current.down) {
        dragRef.current.dr *= 0.93;
      }

      const stList = api.stations;
      for (let j = 0; j < N; j += 1) {
        const m = stList[j];
        if (!m) continue;
        const isNear = Math.abs(j - animState.curIdx) <= 1;
        if (m.root) m.root.visible = isNear;
        if (m.gl) m.gl.visible = isNear;
        if (m.bm) m.bm.visible = isNear;
        if (m.rg) m.rg.visible = isNear;
        if (!isNear) continue;

        const on = j === animState.curIdx ? 1 : 0;
        m.act += (on - m.act) * 0.08;
        m.spin *= 0.94;
        m.gp.rotation.y =
          m.spin +
          (rm ? 0 : Math.sin(t * 0.0007 + j) * 0.1 * m.act) +
          (on ? dragRef.current.dr : 0);
        m.gp.position.y = rm ? 0 : Math.sin(t * 0.0012 + j) * 0.015 * m.act;
        m.gp.scale.setScalar(m.s * (1 + 0.05 * m.act));
        m.rm.opacity = 0.25 + 0.75 * m.act;
        m.gm.opacity = 0.15 + 0.6 * m.act;
      }

      renderer.render(scene, cam);
    };

    const loop = (t) => {
      if (!animState.vis || animState.cancelled) {
        animState.run = false;
        return;
      }
      renderFrame(t);
      animState.rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        animState.vis = Boolean(entries[0]?.isIntersecting);
        if (animState.vis && !animState.run) {
          animState.run = true;
          animState.rafId = requestAnimationFrame(loop);
        }
      },
      { rootMargin: "15% 0px" },
    );
    observer.observe(sec);

    const preloadObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                setShouldLoadModels(true);
                preloadObserver.disconnect();
              }
            },
            { rootMargin: "120% 0px" },
          )
        : null;
    if (preloadObserver) {
      preloadObserver.observe(sec);
    }

    return () => {
      animState.cancelled = true;
      sceneApiRef.current = null;
      cancelAnimationFrame(animState.rafId);
      observer.disconnect();
      if (preloadObserver) preloadObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("resize", syncSize);
      canvas.removeEventListener("pointerdown", onPointerDown);

      disposeObjectTree(modelsGroup);
      tGlow.dispose();
      tBlob.dispose();
      envTarget.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, []);

  // Populate / swap runway .glb models inside the persistent Three.js scene
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return undefined;

    while (api.modelsGroup.children.length > 0) {
      const child = api.modelsGroup.children[0];
      api.modelsGroup.remove(child);
      disposeObjectTree(child);
    }

    if (!shouldLoadModels || isLoadingProducts || runwayItems.length === 0) {
      api.stations = [];
      Promise.resolve().then(() => setLoadedModels(false));
      return undefined;
    }

    const loadState = { cancelled: false };
    const N = runwayItems.length;
    const stations = new Array(N).fill(null);
    api.stations = stations;
    Promise.resolve().then(() => {
      if (!loadState.cancelled) {
        setLoadedModels(false);
        setActiveIndex((prev) => Math.min(prev, Math.max(0, N - 1)));
      }
    });

    const loader = new GLTFLoader();
    loader.setCrossOrigin("anonymous");

    const loadOneStation = (cfg, idx) =>
      new Promise((resolve) => {
        if (loadState.cancelled || !sceneApiRef.current) {
          resolve();
          return;
        }
        loader.load(
          cfg.duongDanMoHinh3D,
          (gltf) => {
            if (loadState.cancelled || !sceneApiRef.current) {
              disposeObjectTree(gltf.scene);
              resolve();
              return;
            }
            const o = gltf.scene;
            const bx = new THREE.Box3().setFromObject(o);
            const sz = bx.getSize(new THREE.Vector3());
            const ct = bx.getCenter(new THREE.Vector3());
            o.position.set(-ct.x, -bx.min.y, -ct.z);
            tuneStudioGarmentMaterials(o, 4, false);

            const gp = new THREE.Group();
            gp.add(o);
            const footprint = Math.max(sz.y, sz.x * 0.72, sz.z * 0.72, 0.001);
            const s = cfg.h / footprint;
            gp.scale.setScalar(s);

            const root = new THREE.Group();
            root.position.set(cfg.x, cfg.y, cfg.z);
            root.add(gp);
            api.modelsGroup.add(root);

            const gm = new THREE.MeshBasicMaterial({
              map: api.tGlow,
              transparent: true,
              depthWrite: false,
              opacity: 0.5,
            });
            const gl = new THREE.Mesh(
              new THREE.PlaneGeometry(cfg.r * 3.6, cfg.r * 3.6),
              gm,
            );
            gl.rotation.x = -Math.PI / 2;
            gl.position.set(cfg.x, 0.004, cfg.z);
            api.modelsGroup.add(gl);

            const bm = new THREE.Mesh(
              new THREE.PlaneGeometry(cfg.r * 2, cfg.r * 2),
              new THREE.MeshBasicMaterial({
                map: api.tBlob,
                transparent: true,
                depthWrite: false,
                opacity: cfg.y ? 0.5 : 0.9,
              }),
            );
            bm.rotation.x = -Math.PI / 2;
            bm.position.set(cfg.x, 0.006, cfg.z);
            api.modelsGroup.add(bm);

            const rmMat = new THREE.MeshBasicMaterial({
              color: 0xff5b1a,
              transparent: true,
              depthWrite: false,
              opacity: 0.4,
            });
            const rg = new THREE.Mesh(
              new THREE.RingGeometry(cfg.r * 0.97, cfg.r, 56),
              rmMat,
            );
            rg.rotation.x = -Math.PI / 2;
            rg.position.set(cfg.x, 0.008, cfg.z);
            api.modelsGroup.add(rg);

            const isNear = Math.abs(idx - api.animState.curIdx) <= 1;
            root.visible = isNear;
            gl.visible = isNear;
            bm.visible = isNear;
            rg.visible = isNear;

            stations[idx] = { root, gp, gl, bm, rg, s, gm, rm: rmMat, spin: 0, act: 0 };
            if (idx === 0 && !loadState.cancelled) {
              setLoadedModels(true);
            }
            resolve();
          },
          undefined,
          () => resolve(),
        );
      });

    const loadSequential = async () => {
      for (let idx = 0; idx < N; idx += 1) {
        if (loadState.cancelled || !sceneApiRef.current) return;
        await loadOneStation(runwayItems[idx], idx);
        if (loadState.cancelled) return;
        if (idx === 0) {
          setLoadedModels(true);
        }
        if (idx < N - 1) {
          await new Promise((r) => window.setTimeout(r, 80));
        }
      }
      if (!loadState.cancelled) {
        setLoadedModels(true);
      }
    };

    loadSequential();

    return () => {
      loadState.cancelled = true;
    };
  }, [runwayItems, runwayUrlsKey, isLoadingProducts, shouldLoadModels]);

  function handlePointerMove(e) {
    pointerRef.current.mx = e.clientX / window.innerWidth - 0.5;
    pointerRef.current.my = e.clientY / window.innerHeight - 0.5;
    if (dragRef.current.down) {
      dragRef.current.dr += (e.clientX - dragRef.current.lx) * 0.012;
      dragRef.current.lx = e.clientX;
    }
  }

  function handlePointerUp() {
    dragRef.current.down = false;
    if (sceneApiRef.current?.canvas) {
      sceneApiRef.current.canvas.style.cursor = "grab";
    }
  }

  function jumpToStation(index) {
    setShouldLoadModels(true);
    const sec = sectionRef.current;
    if (!sec || runwayItems.length === 0) return;
    const top = window.scrollY + sec.getBoundingClientRect().top;
    const span = Math.max(1, sec.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + ((index + 0.4) / runwayItems.length) * span,
      behavior: "smooth",
    });
  }

  const safeIndex =
    runwayItems.length > 0 ? Math.min(activeIndex, runwayItems.length - 1) : 0;
  const currentItem = runwayItems[safeIndex] || null;
  const totalStr = String(Math.max(1, runwayItems.length)).padStart(2, "0");
  const curStr = String(safeIndex + 1).padStart(2, "0");

  return (
    <section
      id="studio"
      ref={sectionRef}
      aria-label="Thử đồ 3D"
      className="relative z-10 h-[640vh] bg-[#FAFAF8]"
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="sticky top-0 h-svh overflow-hidden"
      >
        {/* Giant Outlined Backdrop Keyword */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {runwayItems.map((item, idx) => {
            const on = idx === safeIndex;
            return (
              <b
                key={item.id || idx}
                className="font-display absolute inset-0 grid place-items-center whitespace-nowrap uppercase leading-none transition-all duration-700 select-none"
                style={{
                  fontSize: "min(40vw, 64svh)",
                  color: "transparent",
                  WebkitTextStroke: "2px rgba(10, 26, 60, 0.2)",
                  opacity: on ? 1 : 0,
                  transform: on ? "none" : "scale(0.94)",
                }}
              >
                {item.backdropWord}
              </b>
            );
          })}
        </div>

        {/* Dedicated Host for Persistent Three.js Canvas */}
        {!webglFailed && (
          <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />
        )}

        {/* Top-left Hint Pill */}
        <p className="pointer-events-none absolute top-[92px] left-[4vw] z-10 rounded-[22px] border border-[#0A1A3C]/12 bg-[#FAFAF8]/94 px-4.5 py-2.5 text-sm text-[#0A1A3C] shadow-elevated">
          Thử đồ 3D: kéo để xoay, cuộn để đi tiếp
        </p>

        {/* Top-right Counter */}
        <div
          aria-live="polite"
          className="font-display pointer-events-none absolute top-[84px] right-[4vw] z-10 leading-none text-[#0A1A3C] tabular-nums"
          style={{ fontSize: "clamp(40px, 7vw, 96px)" }}
        >
          <span>{curStr}</span>
          <i className="text-[0.4em] not-italic text-[#FF5B1A]">/{totalStr}</i>
        </div>

        {/* Bottom-left Active Garment Card */}
        {currentItem && (
          <div
            className="absolute left-[4vw] z-10 w-[min(340px,92vw)] rounded-[22px] border border-[#0A1A3C]/12 bg-[#FAFAF8]/94 p-5 text-[#0A1A3C] shadow-elevated transition-opacity duration-350"
            style={{ bottom: "calc(4svh + env(safe-area-inset-bottom, 0px))" }}
          >
            <Link
              to={
                currentItem.isFallback
                  ? "/san-pham"
                  : `/san-pham/${currentItem.slug}`
              }
              className="block hover:text-[#FF5B1A]"
            >
              <h3 className="font-display text-[28px] leading-[1.1] tracking-[0.02em] uppercase">
                {currentItem.ten}
              </h3>
            </Link>
            <p className="mt-1.5 mb-3.5 line-clamp-2 text-sm opacity-85">
              {currentItem.moTaNgan}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <strong className="text-[17px] tabular-nums">
                {currentItem.giaThapNhat != null
                  ? dinhDangTienVietNam(currentItem.giaThapNhat)
                  : "Liên hệ"}
              </strong>
              <div className="flex items-center gap-1.5">
                {onQuickAdd && (
                  <button
                    type="button"
                    data-magnetic="true"
                    onClick={(e) => onQuickAdd(currentItem, e.currentTarget)}
                    className="rounded-pill bg-[#0A1A3C] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#060F26]"
                  >
                    Thêm giỏ
                  </button>
                )}
                {onQuickBuy && (
                  <button
                    type="button"
                    data-magnetic="true"
                    onClick={() => onQuickBuy(currentItem)}
                    className="rounded-pill bg-[#FF5B1A] px-3.5 py-2 text-xs font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#E0480C]"
                  >
                    Mua ngay
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Right Dots */}
        <div
          className="absolute top-[56%] right-[3vw] z-10 flex -translate-y-1/2 flex-col gap-3"
          role="tablist"
          aria-label="Chọn mẫu 3D"
        >
          {runwayItems.map((item, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={item.id || idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={item.ten}
                onClick={() => jumpToStation(idx)}
                className="w-2.5 rounded-pill transition-all duration-400"
                style={{
                  height: active ? 34 : 10,
                  backgroundColor: active ? "#FF5B1A" : "#0A1A3C",
                  opacity: active ? 1 : 0.3,
                }}
              />
            );
          })}
        </div>

        {/* Center Loading Pill */}
        {!webglFailed && (
          <div
            className={`pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-[22px] border border-[#0A1A3C]/12 bg-[#FAFAF8]/94 px-6 py-3.5 text-sm text-[#0A1A3C] shadow-elevated transition-opacity duration-500 ${
              loadedModels ? "opacity-0" : "opacity-100"
            }`}
          >
            Đang tải mô hình 3D
          </div>
        )}
      </div>
    </section>
  );
}
