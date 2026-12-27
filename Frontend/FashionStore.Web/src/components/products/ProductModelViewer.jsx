import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  STUDIO_ENV_INTENSITY,
  createFloorPlaneMesh,
  createRadialFloorTexture,
  createStudioEnvironment,
  createStudioLights,
  createStudioWebGLRenderer,
  disposeObjectTree,
  syncFrontalStudioLights,
  tuneStudioGarmentMaterials,
} from "../../utils/studioLighting3D";
import { prefersReducedMotion } from "../../utils/reducedMotion";
import {
  AlertTriangle,
  Maximize2,
  Minimize2,
  Pause,
  RefreshCcw,
  RotateCw,
  Sun,
} from "lucide-react";

const STUDIO_PRESETS = {
  studio: {
    key: "studio",
    label: "Studio",
    backdrop:
      "radial-gradient(circle at 50% 35%, #FAFAF8 0%, #F4F3EF 100%)",
    exposure: 0.82,
    envIntensity: STUDIO_ENV_INTENSITY,
    hemiIntensity: 0.38,
    keyColor: 0xffffff,
    keyIntensity: 1.15,
    rimColor: 0xfff5ec,
    rimIntensity: 0.32,
    fillColor: 0xf0f4ff,
    fillIntensity: 0.35,
    shadowOpacity: 0.22,
    dark: false,
  },
  cyber: {
    key: "cyber",
    label: "Obsidian",
    backdrop:
      "radial-gradient(circle at 50% 36%, #102552 0%, #0A1A3C 58%, #060F26 100%)",
    exposure: 0.88,
    envIntensity: 0.48,
    hemiIntensity: 0.35,
    keyColor: 0xf8fbff,
    keyIntensity: 1.2,
    rimColor: 0xffb38a,
    rimIntensity: 0.55,
    fillColor: 0xdce7ff,
    fillIntensity: 0.4,
    shadowOpacity: 0.3,
    dark: true,
  },
  warm: {
    key: "warm",
    label: "Warm",
    backdrop:
      "radial-gradient(circle at 50% 35%, #FAFAF8 0%, #F4F3EF 58%, #EAE9E3 100%)",
    exposure: 0.84,
    envIntensity: STUDIO_ENV_INTENSITY,
    hemiIntensity: 0.4,
    keyColor: 0xfff2e2,
    keyIntensity: 1.12,
    rimColor: 0xffd2b3,
    rimIntensity: 0.35,
    fillColor: 0xffe4cc,
    fillIntensity: 0.34,
    shadowOpacity: 0.22,
    dark: false,
  },
};

function applyPresetToRig(rig, preset) {
  rig.renderer.toneMappingExposure = preset.exposure;
  rig.scene.environmentIntensity = preset.envIntensity;
  rig.hemiLight.intensity = preset.hemiIntensity;
  rig.keyLight.color.setHex(preset.keyColor);
  rig.keyLight.intensity = preset.keyIntensity;
  rig.rimLight.color.setHex(preset.rimColor);
  rig.rimLight.intensity = preset.rimIntensity;
  rig.fillLight.color.setHex(preset.fillColor);
  rig.fillLight.intensity = preset.fillIntensity;
  rig.shadowMaterial.opacity = preset.shadowOpacity;
  rig.contactMaterial.opacity = Math.min(1, preset.shadowOpacity * 2.2);
}

function tinhViTriCameraMacDinh(size, fovDeg = 36, aspect = 0.8) {
  const height = Math.max(size.y, 0.4);
  const width = Math.max(size.x, size.z, 0.4);
  const target = new THREE.Vector3(0, height * 0.45, 0);
  const vFovRad = THREE.MathUtils.degToRad(fovDeg);
  const hFovRad =
    2 * Math.atan(Math.tan(vFovRad / 2) * Math.max(aspect, 0.5));

  const distHeight = (height * 0.62) / Math.tan(vFovRad / 2);
  const distWidth = (width * 0.72) / Math.tan(hFovRad / 2);
  const radius = Math.max(distHeight, distWidth, 2.45) * 1.32;

  const azimuth = THREE.MathUtils.degToRad(18);
  const elevation = THREE.MathUtils.degToRad(12);
  const cosEl = Math.cos(elevation);

  const position = new THREE.Vector3(
    radius * Math.sin(azimuth) * cosEl,
    target.y + radius * Math.sin(elevation),
    radius * Math.cos(azimuth) * cosEl,
  );

  return { position, target, radius };
}

export default function ProductModelViewer({
  src,
  title = "Mô hình 3D sản phẩm",
  posterUrl = "",
  compact = false,
  allowWheelZoom = true,
  defaultPreset = "studio",
  onFallback2D = null,
  className = "",
}) {
  const containerRef = useRef(null);
  const mountRef = useRef(null);
  const sceneRigRef = useRef(null);

  const [presetKey, setPresetKey] = useState(() =>
    STUDIO_PRESETS[defaultPreset] ? defaultPreset : "studio",
  );
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [daTuongTac, setDaTuongTac] = useState(false);
  const [lanThuLai, setLanThuLai] = useState(0);
  const [loadInfo, setLoadInfo] = useState({
    key: "",
    trangThai: "loading",
    tienDo: 0,
    thongBaoLoi: "",
  });

  const currentLoadKey = `${src || ""}::${lanThuLai}`;
  const isCurrentLoad = loadInfo.key === currentLoadKey;
  const trangThai = isCurrentLoad ? loadInfo.trangThai : "loading";
  const tienDo = isCurrentLoad ? loadInfo.tienDo : 0;
  const thongBaoLoi = isCurrentLoad ? loadInfo.thongBaoLoi : "";

  const presetRef = useRef(presetKey);
  const autoRotateRef = useRef(autoRotate);
  const allowZoomRef = useRef(allowWheelZoom);

  useEffect(() => {
    presetRef.current = presetKey;
    const rig = sceneRigRef.current;
    if (!rig) return;
    applyPresetToRig(rig, STUDIO_PRESETS[presetKey] || STUDIO_PRESETS.studio);
  }, [presetKey]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    const rig = sceneRigRef.current;
    if (rig?.controls) {
      rig.controls.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const canZoom = allowWheelZoom || isFullscreen;
    allowZoomRef.current = canZoom;
    const rig = sceneRigRef.current;
    if (rig?.controls) {
      rig.controls.enableZoom = canZoom;
    }
  }, [allowWheelZoom, isFullscreen]);

  useEffect(() => {
    function handleFsChange() {
      const container = containerRef.current;
      setIsFullscreen(
        Boolean(container && document.fullscreenElement === container),
      );
    }

    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !src) {
      return undefined;
    }

    const activeKey = `${src}::${lanThuLai}`;
    const effectState = {
      cancelled: false,
      isDragging: false,
      inView: true,
      animationFrameId: 0,
    };
    const floorDisposables = [];
    let resizeObserver = null;
    let viewObserver = null;
    let renderer = null;
    let controls = null;
    let envRenderTarget = null;
    let modelRoot = null;

    try {
      const initialWidth = Math.max(mount.clientWidth || 320, 1);
      const initialHeight = Math.max(mount.clientHeight || 320, 1);
      const activePreset =
        STUDIO_PRESETS[presetRef.current] || STUDIO_PRESETS.studio;

      renderer = createStudioWebGLRenderer({
        exposure: activePreset.exposure,
        shadowMap: true,
      });
      renderer.setSize(initialWidth, initialHeight);
      renderer.domElement.style.outline = "none";

      mount.innerHTML = "";
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      envRenderTarget = createStudioEnvironment(renderer);
      scene.environment = envRenderTarget.texture;
      scene.environmentIntensity = activePreset.envIntensity;

      const camera = new THREE.PerspectiveCamera(
        36,
        initialWidth / initialHeight,
        0.05,
        100,
      );
      camera.position.set(0.85, 1.35, 3.1);

      const lights = createStudioLights({
        hemiIntensity: activePreset.hemiIntensity,
        keyColor: activePreset.keyColor,
        keyIntensity: activePreset.keyIntensity,
        rimColor: activePreset.rimColor,
        rimIntensity: activePreset.rimIntensity,
        fillColor: activePreset.fillColor,
        fillIntensity: activePreset.fillIntensity,
        castShadow: true,
      });
      const { hemiLight, keyLight, rimLight, fillLight } = lights;
      scene.add(
        hemiLight,
        keyLight,
        keyLight.target,
        rimLight,
        rimLight.target,
        fillLight,
        fillLight.target,
      );

      const shadowFloorGeo = new THREE.PlaneGeometry(12, 12);
      const shadowFloorMat = new THREE.ShadowMaterial({
        opacity: activePreset.shadowOpacity,
      });
      floorDisposables.push(shadowFloorGeo, shadowFloorMat);
      const shadowFloor = createFloorPlaneMesh(shadowFloorGeo, shadowFloorMat, 0);
      shadowFloor.receiveShadow = true;
      scene.add(shadowFloor);

      const glowTexture = createRadialFloorTexture("rgba(255,91,26,0.34)");
      const glowGeo = new THREE.PlaneGeometry(1, 1);
      const glowMat = new THREE.MeshBasicMaterial({
        map: glowTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.6,
      });
      floorDisposables.push(glowTexture, glowGeo, glowMat);
      const glowMesh = createFloorPlaneMesh(glowGeo, glowMat, 0.001);
      glowMesh.visible = false;
      scene.add(glowMesh);

      const contactTexture = createRadialFloorTexture("rgba(10,26,60,0.38)");
      const contactGeo = new THREE.PlaneGeometry(1, 1);
      const contactMat = new THREE.MeshBasicMaterial({
        map: contactTexture,
        transparent: true,
        depthWrite: false,
        opacity: Math.min(1, activePreset.shadowOpacity * 2.2),
      });
      floorDisposables.push(contactTexture, contactGeo, contactMat);
      const contactMesh = createFloorPlaneMesh(contactGeo, contactMat, 0.002);
      contactMesh.visible = false;
      scene.add(contactMesh);

      const ringGeo = new THREE.RingGeometry(0.96, 1.0, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff5b1a,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      });
      floorDisposables.push(ringGeo, ringMat);
      const ringMesh = createFloorPlaneMesh(ringGeo, ringMat, 0.003);
      ringMesh.visible = false;
      scene.add(ringMesh);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enablePan = false;
      controls.enableZoom = allowZoomRef.current;
      controls.maxPolarAngle = Math.PI * 0.52;
      controls.minPolarAngle = 0.12;
      controls.minDistance = 1.1;
      controls.maxDistance = 7;
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.3;

      controls.addEventListener("start", () => {
        effectState.isDragging = true;
        controls.autoRotate = false;
        setDaTuongTac(true);
      });

      controls.addEventListener("end", () => {
        effectState.isDragging = false;
        controls.autoRotate = autoRotateRef.current;
      });

      const initialView = {
        position: camera.position.clone(),
        target: new THREE.Vector3(0, 0.85, 0),
      };
      syncFrontalStudioLights(lights, camera, controls.target);

      sceneRigRef.current = {
        renderer,
        scene,
        camera,
        controls,
        hemiLight,
        keyLight,
        rimLight,
        fillLight,
        shadowMaterial: shadowFloorMat,
        contactMaterial: contactMat,
        resetView: () => {
          camera.position.copy(initialView.position);
          controls.target.copy(initialView.target);
          controls.update();
          syncFrontalStudioLights(lights, camera, controls.target);
        },
      };

      const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy() || 1, 8);
      const loader = new GLTFLoader();
      loader.setCrossOrigin("anonymous");

      loader.load(
        src,
        (gltf) => {
          if (effectState.cancelled) {
            disposeObjectTree(gltf.scene);
            return;
          }

          modelRoot = gltf.scene;

          const box = new THREE.Box3().setFromObject(modelRoot);
          const rawSize = new THREE.Vector3();
          box.getSize(rawSize);
          const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
          modelRoot.scale.multiplyScalar(1.8 / maxDim);
          modelRoot.updateMatrixWorld(true);

          const scaledBox = new THREE.Box3().setFromObject(modelRoot);
          const center = new THREE.Vector3();
          const finalSize = new THREE.Vector3();
          scaledBox.getCenter(center);
          scaledBox.getSize(finalSize);

          modelRoot.position.x -= center.x;
          modelRoot.position.z -= center.z;
          modelRoot.position.y -= scaledBox.min.y;
          modelRoot.updateMatrixWorld(true);

          tuneStudioGarmentMaterials(modelRoot, maxAniso);

          scene.add(modelRoot);

          const footprintX = Math.max(finalSize.x * 1.35, 0.95);
          const footprintZ = Math.max(finalSize.z * 1.45, 0.95);
          const ringRadius = Math.max(footprintX, footprintZ) * 0.56;

          glowMesh.scale.set(ringRadius * 3.6, ringRadius * 3.6, 1);
          glowMesh.visible = true;

          contactMesh.scale.set(footprintX, footprintZ, 1);
          contactMesh.visible = true;

          ringMesh.scale.set(ringRadius, ringRadius, 1);
          ringMesh.visible = true;

          const camSetup = tinhViTriCameraMacDinh(finalSize, 36, camera.aspect);
          camera.position.copy(camSetup.position);
          controls.target.copy(camSetup.target);
          controls.minDistance = Math.max(camSetup.radius * 0.45, 0.95);
          controls.maxDistance = Math.max(camSetup.radius * 2.2, 5.5);
          controls.update();
          syncFrontalStudioLights(lights, camera, controls.target);

          initialView.position.copy(camSetup.position);
          initialView.target.copy(camSetup.target);

          setLoadInfo({
            key: activeKey,
            trangThai: "ready",
            tienDo: 100,
            thongBaoLoi: "",
          });
        },
        (xhr) => {
          if (effectState.cancelled) return;
          if (xhr.lengthComputable && xhr.total > 0) {
            const pct = Math.min(
              99,
              Math.round((xhr.loaded / xhr.total) * 100),
            );
            setLoadInfo({
              key: activeKey,
              trangThai: "loading",
              tienDo: pct,
              thongBaoLoi: "",
            });
          }
        },
        (err) => {
          if (effectState.cancelled) return;
          setLoadInfo({
            key: activeKey,
            trangThai: "error",
            tienDo: 0,
            thongBaoLoi: err?.message
              ? "Không thể tải tệp mô hình 3D (.glb)."
              : "Đã xảy ra lỗi khi tải mô hình 3D.",
          });
        },
      );

      resizeObserver = new ResizeObserver((entries) => {
        if (effectState.cancelled || !renderer) return;
        const entry = entries[0];
        if (!entry) return;
        const width = Math.max(Math.round(entry.contentRect.width), 1);
        const height = Math.max(Math.round(entry.contentRect.height), 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      });
      resizeObserver.observe(mount);

      const animate = () => {
        if (effectState.cancelled || !effectState.inView) {
          effectState.animationFrameId = 0;
          return;
        }
        effectState.animationFrameId = requestAnimationFrame(animate);
        controls.autoRotate = !effectState.isDragging && autoRotateRef.current;
        controls.update();
        syncFrontalStudioLights(lights, camera, controls.target);
        renderer.render(scene, camera);
      };

      if (typeof IntersectionObserver !== "undefined") {
        viewObserver = new IntersectionObserver(
          (entries) => {
            effectState.inView = Boolean(entries[0]?.isIntersecting);
            if (
              effectState.inView &&
              !effectState.cancelled &&
              !effectState.animationFrameId
            ) {
              effectState.animationFrameId = requestAnimationFrame(animate);
            }
          },
          { rootMargin: "100px 0px" },
        );
        viewObserver.observe(mount);
      }

      effectState.animationFrameId = requestAnimationFrame(animate);
    } catch {
      Promise.resolve().then(() => {
        if (!effectState.cancelled) {
          setLoadInfo({
            key: activeKey,
            trangThai: "error",
            tienDo: 0,
            thongBaoLoi:
              "Trình duyệt không hỗ trợ WebGL để hiển thị mô hình 3D.",
          });
        }
      });
    }

    return () => {
      effectState.cancelled = true;
      sceneRigRef.current = null;
      if (effectState.animationFrameId) {
        cancelAnimationFrame(effectState.animationFrameId);
      }
      if (viewObserver) viewObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      if (controls) controls.dispose();
      if (modelRoot) disposeObjectTree(modelRoot);
      floorDisposables.forEach((item) => item.dispose());
      if (envRenderTarget) envRenderTarget.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      }
    };
  }, [src, lanThuLai]);

  function xuLyResetGocNhin() {
    sceneRigRef.current?.resetView();
  }

  async function xuLyFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on unsupported browsers
    }
  }

  const activePreset = STUDIO_PRESETS[presetKey] || STUDIO_PRESETS.studio;
  const controlBarClass = activePreset.dark
    ? "border-white/20 bg-[#0A1A3C]/68 text-[#FAFAF8]"
    : "border-line bg-[#FAFAF8]/70 text-ink shadow-subtle";

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`Trình xem mô hình 3D: ${title}`}
      className={`relative h-full w-full select-none overflow-hidden ${className}`}
      style={{ background: activePreset.backdrop }}
    >
      {/* WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Drag Hint (full mode) */}
      {!compact && trangThai === "ready" && !daTuongTac && (
        <div
          className={`pointer-events-none absolute left-3.5 top-3.5 rounded-pill border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm transition-opacity ${
            activePreset.dark
              ? "border-white/20 bg-[#060F26]/68 text-[#FF5B1A]"
              : "border-line bg-[#FAFAF8]/68 text-ink shadow-subtle"
          }`}
        >
          KÉO XOAY 360°{allowWheelZoom || isFullscreen ? " · CUỘN ZOOM" : ""}
        </div>
      )}

      {/* Loading Overlay */}
      {trangThai === "loading" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center">
          {posterUrl && (
            <img
              src={posterUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-md"
            />
          )}
          <div
            className={`relative z-10 flex flex-col items-center rounded-card border px-6 py-5 backdrop-blur-md ${
              activePreset.dark
                ? "border-white/20 bg-[#0A1A3C]/76 text-white"
                : "border-line bg-[#FAFAF8]/74 text-ink shadow-card"
            }`}
          >
            <div
              className={`h-8 w-8 animate-spin rounded-full border-2 ${
                activePreset.dark
                  ? "border-white/20 border-t-[#FF5B1A]"
                  : "border-line-strong border-t-cobalt"
              }`}
            />
            <p className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-wider">
              ĐANG TẢI 3D{tienDo > 0 ? ` · ${tienDo}%` : "..."}
            </p>
            {tienDo > 0 && (
              <div className="mt-2.5 h-1.5 w-32 overflow-hidden rounded-full bg-black/15">
                <div
                  className={`h-full transition-[width] duration-200 ${
                    activePreset.dark ? "bg-[#FF5B1A]" : "bg-cobalt"
                  }`}
                  style={{ width: `${tienDo}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error Overlay */}
      {trangThai === "error" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#FAFAF8]/80 p-6 text-center text-ink backdrop-blur-sm">
          <AlertTriangle size={28} className="text-danger" aria-hidden="true" />
          <p className="mt-3 font-display text-base font-bold text-ink-strong">
            Không thể hiển thị mô hình 3D
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted">{thongBaoLoi}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setLanThuLai((v) => v + 1)}
              className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#0A1A3C] px-4 text-xs font-semibold text-white hover:bg-[#060F26]"
            >
              <RefreshCcw size={13} aria-hidden="true" />
              Thử lại
            </button>
            {onFallback2D && (
              <button
                type="button"
                onClick={onFallback2D}
                className="fs-tactile inline-flex h-9 items-center rounded-pill border border-line-strong bg-surface px-4 text-xs font-semibold text-ink hover:border-[#0A1A3C] hover:text-[#0A1A3C]"
              >
                Xem ảnh 2D
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Studio Control Bar */}
      {trangThai === "ready" && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2">
          {!compact ? (
            <div
              role="group"
              aria-label="Chế độ ánh sáng studio"
              className={`pointer-events-auto inline-flex items-center gap-1 rounded-pill border p-1 backdrop-blur-md ${controlBarClass}`}
            >
              <span className="inline-flex items-center px-1.5 text-[11px] opacity-75">
                <Sun size={12} aria-hidden="true" />
              </span>
              {Object.values(STUDIO_PRESETS).map((preset) => {
                const active = presetKey === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPresetKey(preset.key)}
                    className={`fs-tactile rounded-pill px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      active
                        ? activePreset.dark
                          ? "bg-[#FF5B1A] text-white"
                          : "bg-[#0A1A3C] text-white"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span />
          )}

          <div
            className={`pointer-events-auto inline-flex items-center gap-1 rounded-pill border p-1 backdrop-blur-md ${controlBarClass}`}
          >
            <button
              type="button"
              aria-label={autoRotate ? "Tạm dừng tự xoay" : "Bật tự xoay"}
              aria-pressed={autoRotate}
              title={autoRotate ? "Tạm dừng tự xoay" : "Bật tự xoay"}
              onClick={() => setAutoRotate((v) => !v)}
              className="fs-tactile grid h-7 w-7 place-items-center rounded-full hover:bg-black/10"
            >
              {autoRotate ? (
                <Pause size={13} aria-hidden="true" />
              ) : (
                <RotateCw size={13} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label="Đặt lại góc nhìn"
              title="Đặt lại góc nhìn"
              onClick={xuLyResetGocNhin}
              className="fs-tactile grid h-7 w-7 place-items-center rounded-full hover:bg-black/10"
            >
              <RefreshCcw size={13} aria-hidden="true" />
            </button>
            {!compact && (
              <button
                type="button"
                aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                onClick={xuLyFullscreen}
                className="fs-tactile grid h-7 w-7 place-items-center rounded-full hover:bg-black/10"
              >
                {isFullscreen ? (
                  <Minimize2 size={13} aria-hidden="true" />
                ) : (
                  <Maximize2 size={13} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
