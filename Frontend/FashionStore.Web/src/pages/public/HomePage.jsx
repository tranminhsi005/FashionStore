import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Cpu,
  Layers3,
  Orbit,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import { Tilt3DCard } from "../../components/ui";
import ProductCarousel3D from "../../components/products/ProductCarousel3D";
import {
  layChiTietSanPham,
  layDanhSachSanPham,
} from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh, tachMediaSanPham } from "../../utils/mediaType";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ProductModelViewer = lazy(
  () => import("../../components/products/ProductModelViewer"),
);

const TICKER_ITEMS = [
  "360° REALTIME GLB",
  "NEO-STREETWEAR SS26",
  "PBR STUDIO LIGHTING",
  "HORIZONTAL 3D RUNWAY",
  "TACTILE BENTO UI",
  "CURATED SILHOUETTES",
];

function dinhDangGiaNgan(sanPham) {
  if (!sanPham) return "";
  const min = Number(sanPham.giaThapNhat || 0);
  const max = Number(sanPham.giaCaoNhat || 0);
  return min === max
    ? dinhDangTienVietNam(min)
    : `${dinhDangTienVietNam(min)} – ${dinhDangTienVietNam(max)}`;
}

export default function HomePage() {
  const pageRef = useRef(null);
  const heroSectionRef = useRef(null);
  const runwaySectionRef = useRef(null);

  const [catalogItems, setCatalogItems] = useState([]);
  const [heroCandidates, setHeroCandidates] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [resolvedHeroUrls, setResolvedHeroUrls] = useState({});
  const [heroForceFallback, setHeroForceFallback] = useState({});
  const [dangTaiCatalog, setDangTaiCatalog] = useState(true);
  const [active3DZone, setActive3DZone] = useState("hero");

  // Fetch featured 3D products for Hero + catalog slice for Homepage 3D Runway
  useEffect(() => {
    const fetchState = { cancelled: false };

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
        if (fetchState.cancelled) return;

        const raw3D =
          res3D.status === "fulfilled" ? res3D.value?.items || [] : [];
        const rawAll =
          resAll.status === "fulfilled" ? resAll.value?.items || [] : [];

        const only3D = raw3D.filter((x) => x.coMoHinh3D);
        const fallback3DFromAll = rawAll.filter((x) => x.coMoHinh3D);
        const merged3D = only3D.length > 0 ? only3D : fallback3DFromAll;

        // Prioritize 3D products first in the Homepage Runway
        const seenIds = new Set();
        const combinedRunway = [];
        for (const item of [...merged3D, ...rawAll]) {
          if (!item || seenIds.has(item.id)) continue;
          seenIds.add(item.id);
          combinedRunway.push(item);
          if (combinedRunway.length >= 8) break;
        }

        setHeroCandidates(merged3D.slice(0, 4));
        setCatalogItems(combinedRunway);
        setDangTaiCatalog(false);

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      })
      .catch(() => {
        if (fetchState.cancelled) return;
        setDangTaiCatalog(false);
      });

    return () => {
      fetchState.cancelled = true;
    };
  }, []);

  const safeHeroIdx =
    heroCandidates.length > 0
      ? Math.min(heroIndex, heroCandidates.length - 1)
      : 0;
  const heroProduct = heroCandidates[safeHeroIdx] || null;

  // Backward-compatible .glb URL resolver if list DTO lacks inline duongDanMoHinh3D
  useEffect(() => {
    if (
      !heroProduct ||
      !heroProduct.coMoHinh3D ||
      heroProduct.duongDanMoHinh3D ||
      resolvedHeroUrls[heroProduct.id] !== undefined
    ) {
      return undefined;
    }

    const resolveState = { cancelled: false };
    layChiTietSanPham(heroProduct.slug)
      .then((detail) => {
        if (resolveState.cancelled) return;
        const { danhSachMoHinh3D } = tachMediaSanPham(
          detail?.anhSanPhams || [],
        );
        const glbUrl = danhSachMoHinh3D[0]?.duongDanAnh || "";
        setResolvedHeroUrls((prev) => ({ ...prev, [heroProduct.id]: glbUrl }));
      })
      .catch(() => {
        if (resolveState.cancelled) return;
        setResolvedHeroUrls((prev) => ({ ...prev, [heroProduct.id]: "" }));
      });

    return () => {
      resolveState.cancelled = true;
    };
  }, [heroProduct, resolvedHeroUrls]);

  // Strict 1-WebGL-context budget between Hero 3D Stage & Runway 3D Carousel
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;

    const heroEl = heroSectionRef.current;
    const runwayEl = runwaySectionRef.current;
    if (!heroEl && !runwayEl) return undefined;

    const vis = { hero: true, runway: false };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroEl) {
            vis.hero = entry.isIntersecting;
          } else if (entry.target === runwayEl) {
            vis.runway = entry.isIntersecting;
          }
        }

        if (vis.runway && !vis.hero) {
          setActive3DZone("runway");
        } else if (vis.hero) {
          setActive3DZone("hero");
        }
      },
      { threshold: 0.16 },
    );

    if (heroEl) observer.observe(heroEl);
    if (runwayEl) observer.observe(runwayEl);

    return () => observer.disconnect();
  }, [catalogItems.length]);

  // GSAP Kinetic Entrance & ScrollTrigger Bento Choreography (respecting reduced-motion)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".js-hero-stagger", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.set(".js-bento-card", { opacity: 0, y: 26 });
        ScrollTrigger.batch(".js-bento-card", {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.09,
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

  const heroModelUrl = useMemo(() => {
    if (!heroProduct) return "";
    return (
      heroProduct.duongDanMoHinh3D || resolvedHeroUrls[heroProduct.id] || ""
    );
  }, [heroProduct, resolvedHeroUrls]);

  const heroPoster = heroProduct ? layAnh2DChinh(heroProduct) : "";
  const isResolvingHero3D =
    Boolean(heroProduct) &&
    !heroProduct.duongDanMoHinh3D &&
    resolvedHeroUrls[heroProduct.id] === undefined;
  const canRenderHeroWebGL =
    active3DZone === "hero" &&
    Boolean(heroProduct) &&
    Boolean(heroModelUrl) &&
    !heroForceFallback[heroProduct.id];

  const featuredFallbackProduct = heroProduct || catalogItems[0] || null;

  return (
    <div ref={pageRef} className="bg-paper text-ink">
      {/* =========================================================
          1. SPLIT ASYMMETRIC NEO-STREETWEAR 3D HERO
          ========================================================= */}
      <section
        ref={heroSectionRef}
        className="fs-studio-grid overflow-x-clip py-8 md:py-12 lg:py-14"
      >
        <div className="container-shell grid items-center gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
          {/* LEFT: KINETIC HEADLINE & TACTILE CTAS */}
          <div className="flex flex-col items-start">
            <p className="eyebrow js-hero-stagger">
              <span>SS26 · NEO-STREETWEAR 3D STUDIO</span>
            </p>

            {/* Keep H1 immediately visible at opacity: 1 for sub-second LCP */}
            <h1 className="editorial-title mt-5">
              Chạm chiều sâu.
              <br />
              Xoay chất riêng
              <br />
              <span className="text-accent">không giới hạn.</span>
            </h1>

            <p className="js-hero-stagger mt-5 max-w-xl text-base leading-relaxed text-muted">
              Đập tan trải nghiệm mua sắm 2D phẳng lặng. Tương tác mô hình{" "}
              <strong className="font-semibold text-ink">.glb 3D thời gian thực</strong>,
              soi từng đường cắt, nếp vải và phom dáng Streetwear trước khi lên đồ.
            </p>

            <div className="js-hero-stagger mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/san-pham"
                className="fs-tactile inline-flex h-12 items-center gap-2.5 rounded-pill bg-surface-dark px-6 text-sm font-bold text-white shadow-card hover:bg-primary-hover"
              >
                <span>Vào 3D Showroom</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <Link
                to="/san-pham?coMoHinh3D=true"
                className="fs-tactile inline-flex h-12 items-center gap-2 rounded-pill border border-cobalt/30 bg-cobalt-soft px-5 text-sm font-bold text-cobalt hover:bg-cobalt hover:text-white"
              >
                <Box size={16} aria-hidden="true" />
                <span>Bộ sưu tập 3D</span>
              </Link>
            </div>

            {/* Tactile Feature Micro-Pills */}
            <div className="js-hero-stagger mt-8 grid w-full max-w-xl grid-cols-3 gap-2.5 border-t border-line pt-6">
              <div className="rounded-2xl border border-line bg-surface p-3 shadow-subtle">
                <p className="font-mono text-xs font-bold text-cobalt">360° GLB</p>
                <p className="mt-0.5 text-xs font-medium text-muted">
                  Xoay trực tiếp
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-3 shadow-subtle">
                <p className="font-mono text-xs font-bold text-ink">PBR LIGHT</p>
                <p className="mt-0.5 text-xs font-medium text-muted">
                  3 chế độ Studio
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-3 shadow-subtle">
                <p className="font-mono text-xs font-bold text-accent">FAST SHIP</p>
                <p className="mt-0.5 text-xs font-medium text-muted">
                  Toàn quốc
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE .GLB 3D HERO STAGE (WITH SCULPTURAL FALLBACK) */}
          <div className="w-full">
            <div className="bento-dark relative overflow-hidden p-4 sm:p-5">
              {/* Stage Top HUD */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                  <span
                    className="fs-live-dot h-2 w-2 rounded-full bg-lime"
                    aria-hidden="true"
                  />
                  <span>STAGE // 360° GLB</span>
                </div>

                {heroCandidates.length > 1 ? (
                  <div
                    role="group"
                    aria-label="Chuyển đổi mẫu 3D nổi bật"
                    className="inline-flex items-center gap-1 rounded-pill border border-white/15 bg-white/5 p-0.5"
                  >
                    {heroCandidates.map((cand, idx) => {
                      const active = idx === safeHeroIdx;
                      return (
                        <button
                          key={cand.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={`Xem mẫu 3D ${idx + 1}: ${cand.ten}`}
                          onClick={() => setHeroIndex(idx)}
                          className={`fs-tactile rounded-pill px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            active
                              ? "bg-lime text-ink"
                              : "text-white/70 hover:text-white"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="rounded-pill bg-lime px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                    INTERACTIVE
                  </span>
                )}
              </div>

              {/* 3D Viewport Container */}
              <div className="relative h-[370px] w-full overflow-hidden rounded-2xl border border-white/12 bg-surface-dark-elevated sm:h-[430px]">
                {canRenderHeroWebGL ? (
                  <Suspense
                    fallback={
                      <div className="fs-studio-grid-dark flex h-full flex-col items-center justify-center p-6 text-center">
                        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-lime" />
                        <p className="mt-3 font-mono text-xs font-semibold uppercase tracking-wider text-lime">
                          KHỞI TẠO SÂN KHẤU 3D...
                        </p>
                      </div>
                    }
                  >
                    <ProductModelViewer
                      src={heroModelUrl}
                      title={heroProduct.ten}
                      posterUrl={heroPoster}
                      defaultPreset="cyber"
                      allowWheelZoom={false}
                      onFallback2D={() =>
                        setHeroForceFallback((prev) => ({
                          ...prev,
                          [heroProduct.id]: true,
                        }))
                      }
                    />
                  </Suspense>
                ) : (dangTaiCatalog || isResolvingHero3D) && active3DZone === "hero" ? (
                  <Tilt3DCard maxTilt={8} glare={false} className="h-full w-full">
                    <div className="fs-studio-grid-dark relative flex h-full flex-col items-center justify-center overflow-hidden p-6 text-center">
                      <div
                        aria-hidden="true"
                        className="fs-spin-slow pointer-events-none absolute h-64 w-64 rounded-full border border-dashed border-lime/30"
                      />
                      <div
                        aria-hidden="true"
                        className="fs-spin-slow-reverse pointer-events-none absolute h-48 w-48 rounded-full border border-cobalt/40"
                      />
                      <div className="relative z-10 grid h-16 w-16 place-items-center rounded-2xl border border-white/15 bg-white/10 text-lime shadow-glow-cobalt">
                        <Orbit size={30} className="animate-spin" aria-hidden="true" />
                      </div>
                      <p className="relative z-10 mt-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-lime">
                        ĐANG KẾT NỐI KHO MÔ HÌNH 3D...
                      </p>
                      <p className="relative z-10 mt-1 max-w-xs text-xs text-white/65">
                        Đang nạp tệp .glb với ánh sáng PBR Studio thời gian thực
                      </p>
                    </div>
                  </Tilt3DCard>
                ) : heroPoster ? (
                  <Tilt3DCard maxTilt={8} className="h-full w-full">
                    <div className="relative h-full w-full overflow-hidden">
                      <img
                        src={heroPoster}
                        alt={featuredFallbackProduct?.ten || "Sản phẩm nổi bật"}
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
                      {heroProduct && heroModelUrl && active3DZone !== "hero" && (
                        <span className="absolute bottom-3 left-3 rounded-pill border border-white/20 bg-black/60 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-lime backdrop-blur-sm">
                          3D ĐANG CHUYỂN XUỐNG RUNWAY
                        </span>
                      )}
                    </div>
                  </Tilt3DCard>
                ) : (
                  /* Interactive 3D Sculptural Studio Fallback when 0 .glb products or offline */
                  <Tilt3DCard maxTilt={10} perspective={1100} className="h-full w-full">
                    <div
                      style={{ transformStyle: "preserve-3d" }}
                      className="fs-studio-grid-dark relative flex h-full flex-col items-center justify-center overflow-hidden px-6 text-center"
                    >
                      <div
                        aria-hidden="true"
                        className="fs-spin-slow pointer-events-none absolute h-72 w-72 rounded-full border border-dashed border-lime/35"
                      />
                      <div
                        aria-hidden="true"
                        className="fs-spin-slow-reverse pointer-events-none absolute h-52 w-52 rounded-full border border-cobalt/45"
                      />
                      <div
                        style={{ transform: "translateZ(38px)" }}
                        className="fs-float-slow relative grid h-28 w-28 place-items-center rounded-3xl border border-white/20 bg-gradient-to-br from-cobalt/35 via-white/10 to-flame/35 shadow-glow-cobalt backdrop-blur-md"
                      >
                        <span className="font-display text-4xl font-bold tracking-tight text-white">
                          3D
                        </span>
                      </div>
                      <p
                        style={{ transform: "translateZ(24px)" }}
                        className="mt-5 font-display text-xl font-bold text-white"
                      >
                        FashionStore 3D Engine
                      </p>
                      <p
                        style={{ transform: "translateZ(18px)" }}
                        className="mt-1.5 max-w-xs text-xs leading-relaxed text-white/70"
                      >
                        Sẵn sàng hiển thị mô hình .glb tương tác 360° từ kho lưu trữ
                        đám mây với ánh sáng PBR sắc nét.
                      </p>
                    </div>
                  </Tilt3DCard>
                )}
              </div>

              {/* Stage Bottom Docked Product HUD (Never overlaps 3D Viewer controls) */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/6 px-4 py-3">
                {featuredFallbackProduct ? (
                  <>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-lime">
                          {featuredFallbackProduct.coMoHinh3D
                            ? "MẪU 3D NỔI BẬT"
                            : "DROP MỚI NHẤT"}
                        </span>
                        {featuredFallbackProduct.tenThuongHieu && (
                          <span className="truncate font-mono text-[10px] text-white/55">
                            // {featuredFallbackProduct.tenThuongHieu}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-display text-sm font-bold text-white sm:text-base">
                        {featuredFallbackProduct.ten}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-lime tabular-nums">
                        {dinhDangGiaNgan(featuredFallbackProduct)}
                      </span>
                      <Link
                        to={`/san-pham/${featuredFallbackProduct.slug}`}
                        state={{
                          previewProduct: featuredFallbackProduct,
                          initialView: featuredFallbackProduct.coMoHinh3D
                            ? "3d"
                            : "2d",
                        }}
                        className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-white px-3.5 text-xs font-bold text-ink hover:bg-lime"
                      >
                        <span>Xem & Lên đồ</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-lime">
                        WEBGL PBR · GLTF 2.0
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold text-white">
                        Khám phá trọn bộ sản phẩm trên 3D Runway
                      </p>
                    </div>
                    <Link
                      to="/san-pham"
                      className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-lime px-4 text-xs font-bold text-ink hover:bg-lime-strong"
                    >
                      <span>Mở Showroom</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. KINETIC STREETWEAR TICKER
          ========================================================= */}
      <div
        className="overflow-hidden border-y border-surface-dark-border bg-surface-dark text-white"
        aria-hidden="true"
      >
        <div className="marquee-track items-center py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em]">
          {[0, 1].map((loopIdx) => (
            <div key={loopIdx} className="flex items-center">
              {TICKER_ITEMS.map((item) => (
                <span key={`${loopIdx}-${item}`} className="inline-flex items-center">
                  <span className="px-5 text-white/90">{item}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* =========================================================
          3. LIVE HORIZONTAL 3D PRODUCT RUNWAY
          ========================================================= */}
      {catalogItems.length > 0 && (
        <section
          id="home-3d-runway"
          ref={runwaySectionRef}
          className="section-spacing border-b border-line bg-paper"
        >
          <div className="container-shell">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">LIVE 3D RUNWAY</p>
                <h2 className="section-heading mt-3">
                  Lướt ngang từng thiết kế.{" "}
                  <span className="text-cobalt">Xoay trực tiếp.</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/san-pham?coMoHinh3D=true"
                  className="fs-tactile inline-flex h-10 items-center gap-1.5 rounded-pill border border-cobalt/30 bg-cobalt-soft px-4 text-xs font-bold text-cobalt hover:bg-cobalt hover:text-white"
                >
                  <Box size={14} aria-hidden="true" />
                  <span>Xem riêng mẫu 3D</span>
                </Link>
                <Link
                  to="/san-pham"
                  className="fs-tactile inline-flex h-10 items-center gap-1.5 rounded-pill bg-surface-dark px-4 text-xs font-bold text-white hover:bg-primary-hover"
                >
                  <span>Tất cả sản phẩm</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <ProductCarousel3D
              sanPhams={catalogItems}
              enableWebGL={active3DZone === "runway"}
            />
          </div>
        </section>
      )}

      {/* =========================================================
          4. ASYMMETRIC BENTO BOX GRID — DNA THIẾT KẾ & CÔNG NGHỆ 3D
          ========================================================= */}
      <section id="about" className="scroll-mt-24 section-spacing">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">DNA // NEO-STREETWEAR 3D</p>
              <h2 className="section-heading mt-3 max-w-2xl">
                Không chỉ là nhìn ảnh tĩnh.
                <br />
                <span className="text-accent">Trải nghiệm chiều sâu thật.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Kết hợp kỹ thuật dựng hình 3D chuẩn PBR với tư duy thời trang Streetwear
              hiện đại — giúp bạn tự tin chọn đúng phom dáng ngay từ cái nhìn đầu tiên.
            </p>
          </div>

          {/* 4-Column Asymmetric Bento Grid */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {/* Tile 1 (2x2): Obsidian 3D Studio Core */}
            <div className="js-bento-card lg:col-span-2 lg:row-span-2">
              <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
                <div className="bento-dark fs-studio-grid-dark flex h-full flex-col justify-between p-7 sm:p-9">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-lime px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                        <Cpu size={12} aria-hidden="true" />
                        <span>3D PBR ENGINE</span>
                      </span>
                      <span className="font-mono text-xs text-white/50">01 // 04</span>
                    </div>

                    <h3 className="mt-6 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                      Ánh sáng Studio chân thực, soi rõ từng chi tiết phom cắt.
                    </h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
                      Chuyển đổi tức thì giữa 3 môi trường ánh sáng{" "}
                      <strong className="text-white">Studio</strong>,{" "}
                      <strong className="text-white">Obsidian</strong> và{" "}
                      <strong className="text-white">Warm</strong>. Tối ưu GPU với
                      ACES Filmic Tone Mapping và bóng đổ mềm tự nhiên.
                    </p>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                      <span className="rounded-pill border border-white/15 bg-white/6 px-3 py-1 text-white/85">
                        GLB / GLTF 2.0
                      </span>
                      <span className="rounded-pill border border-white/15 bg-white/6 px-3 py-1 text-white/85">
                        1-WEBGL BUDGET
                      </span>
                      <span className="rounded-pill border border-white/15 bg-white/6 px-3 py-1 text-lime">
                        60FPS SMOOTH
                      </span>
                    </div>

                    <Link
                      to="/san-pham?coMoHinh3D=true"
                      className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-white px-5 text-xs font-bold text-ink hover:bg-lime"
                    >
                      <span>Trải nghiệm mẫu 3D ngay</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Tilt3DCard>
            </div>

            {/* Tile 2 (2x1): Cyber Cobalt Runway Experience */}
            <div className="js-bento-card lg:col-span-2">
              <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
                <div className="bento-card flex h-full flex-col justify-between bg-gradient-to-br from-surface via-surface to-cobalt-soft p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cobalt text-white shadow-glow-cobalt">
                      <Layers3 size={20} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-cobalt">
                      02 // RUNWAY UX
                    </span>
                  </div>

                  <div className="mt-6">
                    <h3 className="font-display text-xl font-bold text-ink-strong sm:text-2xl">
                      Cuộn ngang Runway 3D mượt mà như chọn trang phục trong Studio
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Lướt từng sản phẩm với cơ chế tự động kích hoạt 3D cho thiết kế ở
                      trung tâm — nhanh, nhẹ, không giật lag trên cả điện thoại lẫn máy
                      tính.
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            </div>

            {/* Tile 3 (1x1): Acid Lime Streetwear Silhouette */}
            <div className="js-bento-card">
              <Tilt3DCard maxTilt={6} className="h-full rounded-bento">
                <div className="bento-card flex h-full flex-col justify-between !border-ink/15 !bg-lime p-6 text-ink">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-surface-dark text-lime">
                      <Zap size={18} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-bold">03</span>
                  </div>

                  <div className="mt-6">
                    <h3 className="font-display text-lg font-bold leading-snug text-ink-strong">
                      Phom dáng năng động, chuẩn tỷ lệ
                    </h3>
                    <p className="mt-2 text-xs font-medium leading-relaxed text-ink/80">
                      Đầy đủ biến thể kích cỡ & bảng màu thực tế, kiểm soát tồn kho
                      chính xác theo thời gian thực.
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            </div>

            {/* Tile 4 (1x1): Crisp White Delivery & Guarantee */}
            <div className="js-bento-card">
              <Tilt3DCard maxTilt={6} className="h-full rounded-bento">
                <div className="bento-card flex h-full flex-col justify-between p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl border border-line bg-surface-muted text-accent">
                      <ShieldCheck size={19} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted">
                      04
                    </span>
                  </div>

                  <div className="mt-6">
                    <h3 className="font-display text-lg font-bold leading-snug text-ink-strong">
                      Đặt hàng minh bạch & Giao toàn quốc
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      Theo dõi trạng thái đơn hàng trực tuyến rõ ràng từ lúc xác nhận
                      đến khi trao tận tay.
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. FINAL HIGH-ENERGY DROP CTA BANNER
          ========================================================= */}
      <section className="pb-12 pt-4 md:pb-16">
        <div className="container-shell">
          <div className="js-bento-card bento-card fs-studio-grid relative overflow-hidden px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="mx-auto flex max-w-2xl flex-col items-center">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent-soft px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
                <Sparkles size={13} aria-hidden="true" />
                <span>READY TO WEAR · SS26</span>
              </span>
              <h2 className="section-heading mt-4">
                Sẵn sàng nâng cấp tủ đồ theo cách{" "}
                <span className="text-cobalt">trực quan nhất?</span>
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                Bước vào 3D Showroom để xoay 360°, chọn phân loại yêu thích và đặt hàng
                chỉ trong vài thao tác chạm.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/san-pham"
                  className="fs-tactile inline-flex h-12 items-center gap-2.5 rounded-pill bg-surface-dark px-7 text-sm font-bold text-white shadow-card hover:bg-primary-hover"
                >
                  <span>Khám phá ngay</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <span className="inline-flex h-12 items-center gap-2 rounded-pill border border-line bg-surface px-5 text-xs font-semibold text-ink-secondary">
                  <Truck size={15} className="text-accent" aria-hidden="true" />
                  <span>Hỗ trợ giao hàng toàn quốc</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
