import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Box,
  Layers3,
  MoveHorizontal,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Modal from "../../components/common/Modal";
import ScrollStage3D from "../../components/home/ScrollStage3D";
import DiagonalArcShowcase from "../../components/home/DiagonalArcShowcase";
import HangingRailShowcase from "../../components/home/HangingRailShowcase";
import TryTheLookShowcase from "../../components/home/TryTheLookShowcase";
import {
  HERO_STAGE_MODELS,
  SHOWCASE_FALLBACK_ITEMS,
} from "../../data/showcaseCatalog";
import {
  layChiTietSanPham,
  layDanhSachSanPham,
} from "../../services/productService";
import { layAnh2DChinh, tachMediaSanPham } from "../../utils/mediaType";
import { lazyWithRetry } from "../../utils/lazyWithRetry";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ProductModelViewer = lazyWithRetry(
  () => import("../../components/products/ProductModelViewer"),
);
const AddToCartModal = lazyWithRetry(
  () => import("../../components/products/AddToCartModal"),
);

export default function HomePage() {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const dragRotationRef = useRef({ yaw: 0, pitch: 0 });
  const dragPointerRef = useRef(null);

  const [apiItems, setApiItems] = useState([]);
  const [resolvedUrls, setResolvedUrls] = useState({});
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const [inspect3DProduct, setInspect3DProduct] = useState(null);
  const [quickAddProduct, setQuickAddProduct] = useState(null);
  const [isDraggingStage, setIsDraggingStage] = useState(false);

  // Fetch live API products (3D-enabled prioritized), falling back seamlessly to curated studio items
  useEffect(() => {
    const state = { cancelled: false };

    Promise.allSettled([
      layDanhSachSanPham({
        trang: 1,
        kichThuocTrang: 6,
        coMoHinh3D: true,
        sapXep: "moi-nhat",
      }),
      layDanhSachSanPham({
        trang: 1,
        kichThuocTrang: 8,
        sapXep: "moi-nhat",
      }),
    ])
      .then(([res3D, resAll]) => {
        if (state.cancelled) return;
        const list3D =
          res3D.status === "fulfilled" ? res3D.value?.items || [] : [];
        const listAll =
          resAll.status === "fulfilled" ? resAll.value?.items || [] : [];

        const seen = new Set();
        const combined = [];
        for (const item of [...list3D, ...listAll]) {
          if (!item || seen.has(item.id)) continue;
          seen.add(item.id);
          combined.push(item);
          if (combined.length >= 8) break;
        }

        if (combined.length > 0) {
          setApiItems(combined);
        }

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      })
      .catch(() => {
        // Fallback catalog remains active automatically
      });

    return () => {
      state.cancelled = true;
    };
  }, []);

  const showcaseItems = useMemo(() => {
    if (apiItems.length >= 3) {
      return apiItems.map((item, idx) => ({
        ...SHOWCASE_FALLBACK_ITEMS[idx % SHOWCASE_FALLBACK_ITEMS.length],
        ...item,
        duongDanMoHinh3D:
          item.duongDanMoHinh3D || resolvedUrls[item.id] || "",
        isFallback: false,
      }));
    }
    return SHOWCASE_FALLBACK_ITEMS;
  }, [apiItems, resolvedUrls]);

  const stageProductCards = useMemo(
    () =>
      showcaseItems.map((item) => ({
        id: item.id,
        title: item.ten,
        category: item.tenDanhMuc,
        imageUrl: layAnh2DChinh(item),
      })),
    [showcaseItems],
  );

  // Resolve .glb URL if an API 3D item omitted inline duongDanMoHinh3D
  useEffect(() => {
    const targets = apiItems
      .filter(
        (item) =>
          item.coMoHinh3D &&
          !item.duongDanMoHinh3D &&
          resolvedUrls[item.id] === undefined,
      )
      .slice(0, 3);

    if (!targets.length) return undefined;

    const state = { cancelled: false };
    targets.forEach((item) => {
      layChiTietSanPham(item.slug)
        .then((detail) => {
          if (state.cancelled) return;
          const { danhSachMoHinh3D } = tachMediaSanPham(
            detail?.anhSanPhams || [],
          );
          const url = danhSachMoHinh3D[0]?.duongDanAnh || "";
          setResolvedUrls((prev) => ({ ...prev, [item.id]: url }));
        })
        .catch(() => {
          if (state.cancelled) return;
          setResolvedUrls((prev) => ({ ...prev, [item.id]: "" }));
        });
    });

    return () => {
      state.cancelled = true;
    };
  }, [apiItems, resolvedUrls]);

  // Select switchable 3D models for the persistent ScrollStage3D background
  const stageModels = useMemo(() => {
    const liveWith3D = showcaseItems
      .filter((item) => item.duongDanMoHinh3D)
      .slice(0, 3)
      .map((item) => ({
        id: `stage-${item.id}`,
        label: item.ten,
        subtitle: item.tenDanhMuc || "Bộ sưu tập 3D",
        url: item.duongDanMoHinh3D,
      }));

    return liveWith3D.length > 0 ? liveWith3D : HERO_STAGE_MODELS;
  }, [showcaseItems]);

  const safeStageIdx = Math.min(selectedStageIdx, stageModels.length - 1);
  const activeStageModel = stageModels[safeStageIdx] || HERO_STAGE_MODELS[0];

  // Continuous GSAP ScrollTrigger scrub driving ScrollStage3D + chapter parallax reveals
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      ScrollTrigger.create({
        trigger: pageRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".js-spatial-hero", {
          y: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.set(".js-collage-card", { opacity: 0, y: 24 });
        ScrollTrigger.batch(".js-collage-card", {
          start: "top 86%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform",
            });
          },
        });
      });

      return () => mm.revert();
    },
    { scope: pageRef },
  );

  // Interactive drag-to-spin handlers for Hero & Center 3D Sculptural Reveal
  const handleDragStart = useCallback((event) => {
    dragPointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      yaw0: dragRotationRef.current.yaw,
      pitch0: dragRotationRef.current.pitch,
    };
    setIsDraggingStage(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }, []);

  const handleDragMove = useCallback((event) => {
    const start = dragPointerRef.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    dragRotationRef.current.yaw = start.yaw0 + dx * 0.011;
    dragRotationRef.current.pitch = Math.max(
      -0.45,
      Math.min(0.45, start.pitch0 + dy * 0.005),
    );
  }, []);

  const handleDragEnd = useCallback(() => {
    dragPointerRef.current = null;
    setIsDraggingStage(false);
  }, []);

  const handleInspect3D = useCallback((item) => {
    const glb = item?.duongDanMoHinh3D || activeStageModel.url;
    setInspect3DProduct({
      ...item,
      resolvedGlb: glb,
    });
  }, [activeStageModel.url]);

  const handleQuickAdd = useCallback(
    (item) => {
      if (!item || item.isFallback) {
        navigate("/san-pham");
        return;
      }
      setQuickAddProduct(item);
    },
    [navigate],
  );

  return (
    <div ref={pageRef} className="relative bg-paper text-ink">
      {/* PERSISTENT SCROLL-DRIVEN & INTERACTIVE 3D BACKGROUND CANVAS */}
      <ScrollStage3D
        scrollProgressRef={scrollProgressRef}
        dragRotationRef={dragRotationRef}
        modelUrl={activeStageModel?.url}
        productCards={stageProductCards}
        paused={Boolean(inspect3DProduct)}
      />

      {/* FOREGROUND SPATIAL STORYTELLING CHAPTERS */}
      <div className="relative z-10">
        {/* =========================================================
            CHAPTER 1: CENTERED EDITORIAL 3D HERO (Video 1 00:00-00:02)
            ========================================================= */}
        <section
          aria-label="Giới thiệu FashionStore 3D"
          className="relative flex min-h-[calc(100vh-88px)] flex-col items-center justify-between overflow-x-clip px-4 pt-10 pb-8 text-center sm:pt-14 sm:pb-10"
        >
          <div className="container-shell relative z-20 flex flex-col items-center">
            <p className="eyebrow js-spatial-hero">
              <span>SS26 · BỘ SƯU TẬP ĐƯƠNG ĐẠI</span>
            </p>

            {/* Keep H1 opacity 1 immediately for instant LCP */}
            <h1 className="editorial-title mt-5 max-w-4xl text-ink-strong">
              Định hình phong cách
              <br />
              <span className="text-[#C94D14]">cùng góc nhìn đa chiều.</span>
            </h1>

            <p className="js-spatial-hero mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Khám phá phom dáng, đường cắt và chất liệu trang phục trên nền 3D
              chuyển động mượt mà theo từng thao tác cuộn trang của bạn.
            </p>

            <div className="js-spatial-hero mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/san-pham"
                className="fs-tactile inline-flex h-12 items-center gap-2.5 rounded-pill bg-[#C94D14] px-7 text-sm font-bold text-white shadow-glow-flame hover:bg-[#A63D0D]"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <a
                href="#about"
                className="fs-tactile inline-flex h-12 items-center gap-2 rounded-pill border border-[#162A45]/35 bg-[#FCFCF2]/65 px-6 text-sm font-bold text-[#162A45] backdrop-blur-md hover:border-[#C94D14] hover:bg-[#C94D14] hover:text-white"
              >
                <Box size={16} aria-hidden="true" />
                <span>Trải nghiệm nền 3D</span>
              </a>
            </div>
          </div>

          {/* Center interactive drag zone revealing the rising orb + 3D garment behind */}
          <div
            role="region"
            aria-label="Vùng kéo xoay trực tiếp mô hình 3D nền"
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            className={`relative z-10 my-4 flex min-h-[210px] w-full max-w-xl touch-pan-y select-none flex-col items-center justify-end rounded-3xl transition-colors sm:min-h-[270px] ${isDraggingStage ? "cursor-grabbing" : "cursor-grab"
              }`}
          >
            <span className="inline-flex items-center gap-2 rounded-pill border border-line-strong bg-[#FCFCF2]/65 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-ink shadow-subtle backdrop-blur-md">
              <MoveHorizontal
                size={14}
                className="text-[#C94D14]"
                aria-hidden="true"
              />
              <span>
                {activeStageModel?.label} · Kéo ngang để xoay 3D trực tiếp
              </span>
            </span>
          </div>

          <div className="relative z-20 flex flex-wrap items-center justify-center gap-2">
            {stageModels.map((mod, idx) => {
              const active = idx === safeStageIdx;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedStageIdx(idx)}
                  aria-pressed={active}
                  className={`fs-tactile rounded-pill px-3.5 py-1.5 font-mono text-[11px] font-bold ${active
                    ? "bg-[#C94D14] text-white shadow-subtle"
                    : "border border-line-strong bg-[#FCFCF2]/62 text-ink backdrop-blur-md hover:border-[#C94D14]"
                    }`}
                >
                  {String(idx + 1).padStart(2, "0")} · {mod.label}
                </button>
              );
            })}
            <span className="hidden items-center gap-1.5 pl-2 font-mono text-[11px] font-semibold text-muted sm:inline-flex">
              <ArrowDown size={13} aria-hidden="true" />
              CUỘN KHÁM PHÁ
            </span>
          </div>
        </section>

        {/* =========================================================
            CHAPTER 2: DIAGONAL 3D PRODUCT ARC (Video 2 00:00-00:04)
            ========================================================= */}
        <DiagonalArcShowcase
          items={showcaseItems}
          onInspect3D={handleInspect3D}
          onQuickAdd={handleQuickAdd}
        />

        {/* =========================================================
            CHAPTER 3: INTERACTIVE HANGING RAIL (Video 2 00:05-00:13)
            ========================================================= */}
        <HangingRailShowcase
          items={showcaseItems}
          onInspect3D={handleInspect3D}
          onQuickAdd={handleQuickAdd}
        />

        {/* =========================================================
            CHAPTER 4: ASYMMETRIC COLLAGE + CENTER 3D REVEAL (Video 1 00:03-00:05)
            ========================================================= */}
        <section
          id="about"
          aria-label="Không gian trình diễn 3D trung tâm"
          className="relative scroll-mt-24 py-16 md:py-24"
        >
          <div className="container-shell">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="eyebrow">
                  <span>03 // KHÔNG GIAN CHIỀU SÂU 3D</span>
                </span>
                <h2 className="section-heading mt-3">
                  Tâm điểm trình diễn.{" "}
                  <span className="text-[#C94D14]">Tương tác đa góc.</span>
                </h2>
              </div>

              <p className="max-w-md text-sm text-muted">
                Khi cuộn tới đây, mô hình trang phục 3D tiến sát tiền cảnh giúp
                bạn kiểm tra phom dáng trực tiếp ngay giữa bố cục tạp chí.
              </p>
            </div>

            <div className="grid items-stretch gap-5 lg:grid-cols-[0.88fr_1.24fr_0.88fr]">
              {/* LEFT COLLAGE COLUMN */}
              <div className="flex flex-col justify-between gap-5">
                <div className="js-collage-card bento-card !bg-[#FCFCF2]/64 p-6 backdrop-blur-md">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#162A45] font-mono text-sm font-bold text-[#F47C2C]">
                    360°
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-ink-strong">
                    Quan sát chân thực
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Tự động xoay nhẹ theo nhịp cuộn và cho phép bạn kéo giữ trực
                    tiếp để soi từng mặt vải.
                  </p>
                </div>

                <div className="js-collage-card bento-dark !bg-[#162A45]/86 p-6 backdrop-blur-md">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#F47C2C]">
                    CHẤT LƯỢNG STUDIO
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
                    40+ Phom chuẩn
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#FCFCF2]/80">
                    Đầy đủ kích cỡ S – XL, kiểm soát tồn kho chính xác và cập
                    nhật liên tục theo mùa.
                  </p>
                </div>
              </div>

              {/* CENTER OPEN WINDOW REVEALING THE PERSISTENT 3D MODEL */}
              <div
                role="region"
                aria-label="Sân khấu trung tâm tương tác mô hình 3D"
                onPointerDown={handleDragStart}
                onPointerMove={handleDragMove}
                onPointerUp={handleDragEnd}
                onPointerCancel={handleDragEnd}
                className={`relative flex min-h-[430px] touch-pan-y select-none flex-col justify-between rounded-bento border border-[#162A45]/15 bg-transparent p-5 ${isDraggingStage ? "cursor-grabbing" : "cursor-grab"
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-pill bg-[#162A45] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    CENTER STAGE · 3D LIVE
                  </span>
                  <span className="rounded-pill border border-line bg-[#FCFCF2]/66 px-3 py-1 font-mono text-[10px] font-bold text-[#C94D14] backdrop-blur-md">
                    KÉO ĐỂ XOAY
                  </span>
                </div>

                <div className="my-auto py-16 text-center pointer-events-none">
                  <span className="sr-only">{activeStageModel?.label}</span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {stageModels.map((mod, idx) => {
                    const active = idx === safeStageIdx;
                    return (
                      <button
                        key={`center-${mod.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStageIdx(idx);
                        }}
                        aria-pressed={active}
                        className={`fs-tactile rounded-pill px-3 py-1.5 font-mono text-[10px] font-bold ${active
                          ? "bg-[#C94D14] text-white shadow-subtle"
                          : "border border-line-strong bg-[#FCFCF2]/66 text-ink backdrop-blur-md hover:border-[#C94D14]"
                          }`}
                      >
                        {mod.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT COLLAGE COLUMN */}
              <div className="flex flex-col justify-between gap-5">
                <div className="js-collage-card bento-card !border-[#162A45]/20 !bg-[#FCFCF2]/60 p-6 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#C94D14] text-white">
                      <Layers3 size={18} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-bold text-[#162A45]">
                      DRAPING 3D
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink-strong">
                    Layering linh hoạt cho mọi vóc dáng
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    Dễ dàng phối áo khoác, sơ mi và giày sneaker theo cùng một
                    bảng màu 60–30–10 thanh lịch.
                  </p>
                </div>

                <div className="js-collage-card bento-card !bg-[#FCFCF2]/64 p-6 backdrop-blur-md">
                  <div className="flex items-center gap-2.5 text-[#162A45]">
                    <ShieldCheck size={19} aria-hidden="true" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider">
                      AN TÂM ĐẶT HÀNG
                    </span>
                  </div>
                  <p className="mt-3 font-display text-lg font-bold text-ink-strong">
                    Đổi size miễn phí & Giao hàng toàn quốc
                  </p>
                  <Link
                    to="/san-pham"
                    className="fs-tactile mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#C94D14] hover:underline"
                  >
                    <span>Vào trang sản phẩm</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            CHAPTER 5: SPATIAL TRY THE LOOK LINEUP (Video 2 00:14-00:21)
            ========================================================= */}
        <TryTheLookShowcase
          items={showcaseItems}
          onInspect3D={handleInspect3D}
          onQuickAdd={handleQuickAdd}
        />

        {/* =========================================================
            CHAPTER 6: GIANT TYPOGRAPHIC FINALE (Video 1 00:09)
            ========================================================= */}
        <section
          aria-label="Khám phá toàn bộ cửa hàng FashionStore"
          className="relative overflow-hidden py-20 md:py-28"
        >
          <div className="container-shell relative">
            <div className="relative flex min-h-[340px] flex-col items-center justify-center sm:min-h-[420px]">
              {/* Edge-to-edge oversized black typography */}
              <p
                aria-hidden="true"
                className="fs-giant-wordmark pointer-events-none select-none text-center text-[#0A0A0A]/90 uppercase"
              >
                FASHION
                <br className="sm:hidden" />
                STORE
              </p>

              {/* Floating Vibrant Orange Studio Card centered over massive wordmark */}
              <div className="relative z-20 -mt-12 w-full max-w-md rounded-bento border border-white/20 bg-[#C94D14] p-7 text-center text-white shadow-elevated sm:-mt-20 sm:p-9">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#162A45] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#F6F7DF]">
                  <Sparkles size={12} aria-hidden="true" />
                  <span>READY TO WEAR · SS26</span>
                </span>

                <h2 className="mt-4 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                  Sẵn sàng nâng cấp tủ đồ của bạn ngay hôm nay?
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-white/90">
                  Khám phá trọn bộ sản phẩm, kiểm tra mô hình 3D và đặt hàng chỉ
                  trong vài thao tác.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/san-pham"
                    className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-[#162A45] px-6 text-xs font-bold text-white shadow-subtle hover:bg-[#0E1C30]"
                  >
                    <span>Khám phá cửa hàng</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>

                  <span className="inline-flex h-11 items-center gap-1.5 rounded-pill border border-white/30 bg-black/15 px-4 text-xs font-semibold text-white">
                    <Truck size={14} aria-hidden="true" />
                    <span>Giao toàn quốc</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FOREGROUND 3D INSPECTOR MODAL (PAUSES BACKGROUND SCROLLSTAGE3D) */}
      <Modal
        isOpen={Boolean(inspect3DProduct)}
        onClose={() => setInspect3DProduct(null)}
        title={inspect3DProduct?.ten || "Trình xem 3D sản phẩm"}
        description="Kéo để xoay 360°, cuộn để thu phóng và chọn ánh sáng Studio."
        size="large"
      >
        {inspect3DProduct && (
          <div className="space-y-4">
            <div className="h-[420px] w-full overflow-hidden rounded-2xl border border-line bg-[#FCFCF2]">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono text-xs font-semibold text-muted">
                    Đang tải trình xem 3D...
                  </div>
                }
              >
                <ProductModelViewer
                  src={inspect3DProduct.resolvedGlb}
                  title={inspect3DProduct.ten}
                  posterUrl={layAnh2DChinh(inspect3DProduct)}
                  allowWheelZoom
                  className="h-full w-full"
                />
              </Suspense>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                {inspect3DProduct.tenDanhMuc || "Bộ sưu tập SS26"} ·{" "}
                {inspect3DProduct.tenThuongHieu || "FashionStore"}
              </p>
              <Link
                to={
                  inspect3DProduct.isFallback
                    ? "/san-pham"
                    : `/san-pham/${inspect3DProduct.slug}`
                }
                onClick={() => setInspect3DProduct(null)}
                className="fs-tactile inline-flex h-10 items-center gap-1.5 rounded-pill bg-[#C94D14] px-5 text-xs font-bold text-white shadow-glow-flame hover:bg-[#A63D0D]"
              >
                <span>Đi tới trang chi tiết</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </Modal>

      {/* QUICK ADD TO CART MODAL (FOR LIVE API PRODUCTS) */}
      <Suspense fallback={null}>
        <AddToCartModal
          isOpen={Boolean(quickAddProduct)}
          onClose={() => setQuickAddProduct(null)}
          sanPhamSlug={quickAddProduct?.slug}
          sanPhamData={quickAddProduct}
        />
      </Suspense>
    </div>
  );
}
