import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  ImageOff,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";
import { Tilt3DCard } from "../ui";
import { layChiTietSanPham } from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh, tachMediaSanPham } from "../../utils/mediaType";
import ChunkErrorBoundary from "../common/ChunkErrorBoundary";
import { lazyWithRetry } from "../../utils/lazyWithRetry";

const ProductModelViewer = lazyWithRetry(() => import("./ProductModelViewer"));
const AddToCartModal = lazyWithRetry(() => import("./AddToCartModal"));

function dinhDangGiaSanPham(sanPham) {
  const giaThapNhat = Number(sanPham.giaThapNhat || 0);
  const giaCaoNhat = Number(sanPham.giaCaoNhat || 0);
  return giaThapNhat === giaCaoNhat
    ? dinhDangTienVietNam(giaThapNhat)
    : `${dinhDangTienVietNam(giaThapNhat)} – ${dinhDangTienVietNam(giaCaoNhat)}`;
}

function timSlideGanTamNhat(track) {
  if (!track || !track.children.length) return 0;
  const trackCenter = track.scrollLeft + track.clientWidth / 2;
  let bestIdx = 0;
  let bestDist = Infinity;

  for (let i = 0; i < track.children.length; i += 1) {
    const slide = track.children[i];
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const dist = Math.abs(slideCenter - trackCenter);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }

  return bestIdx;
}

export default function ProductCarousel3D({
  sanPhams = [],
  enableWebGL = true,
}) {
  const trackRef = useRef(null);
  const markerNavRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const pendingIndexRef = useRef(null);
  const lastSettledRef = useRef(0);
  const hasInteractedRef = useRef(false);
  const timerMapRef = useRef({});

  const [activeIndex, setActiveIndex] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [resolved3DUrls, setResolved3DUrls] = useState({});
  const [force2DIds, setForce2DIds] = useState({});
  const [modalConfig, setModalConfig] = useState(null); // { slug, mode: "cart" | "buy" }
  const [addedIds, setAddedIds] = useState({});

  const safeIndex =
    sanPhams.length > 0 ? Math.min(activeIndex, sanPhams.length - 1) : 0;
  const activeProduct = sanPhams[safeIndex] || null;

  const danhSachUrl3D = useMemo(() => {
    const map = {};
    for (const sp of sanPhams) {
      map[sp.id] = sp.duongDanMoHinh3D || resolved3DUrls[sp.id] || "";
    }
    return map;
  }, [sanPhams, resolved3DUrls]);

  useEffect(() => {
    const timers = timerMapRef.current;
    return () => {
      Object.values(timers).forEach((t) => clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    if (
      !enableWebGL ||
      !activeProduct ||
      !activeProduct.coMoHinh3D ||
      activeProduct.duongDanMoHinh3D ||
      resolved3DUrls[activeProduct.id] !== undefined
    ) {
      return undefined;
    }

    const fetchState = { cancelled: false };
    layChiTietSanPham(activeProduct.slug)
      .then((chiTiet) => {
        if (fetchState.cancelled) return;
        const { danhSachMoHinh3D } = tachMediaSanPham(
          chiTiet?.anhSanPhams || [],
        );
        const url = danhSachMoHinh3D[0]?.duongDanAnh || "";
        setResolved3DUrls((prev) => ({ ...prev, [activeProduct.id]: url }));
      })
      .catch(() => {
        if (fetchState.cancelled) return;
        setResolved3DUrls((prev) => ({ ...prev, [activeProduct.id]: "" }));
      });

    return () => {
      fetchState.cancelled = true;
    };
  }, [enableWebGL, activeProduct, resolved3DUrls]);

  useEffect(() => {
    const nav = markerNavRef.current;
    if (!nav) return;
    const marker = nav.children[safeIndex];
    if (!marker) return;
    const targetLeft =
      marker.offsetLeft - (nav.clientWidth - marker.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [safeIndex]);

  const xuLyScrollSettled = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const settled = timSlideGanTamNhat(track);
    pendingIndexRef.current = null;

    setActiveIndex(settled);
    if (hasInteractedRef.current && settled !== lastSettledRef.current) {
      lastSettledRef.current = settled;
      const item = sanPhams[settled];
      if (item) {
        setStatusText(
          `Sản phẩm ${settled + 1} / ${sanPhams.length}: ${item.ten}`,
        );
      }
    }
  }, [sanPhams]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const scrollTimers = { rafId: 0, fallbackTimer: 0 };
    const supportsScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      hasInteractedRef.current = true;
      if (!scrollTimers.rafId) {
        scrollTimers.rafId = requestAnimationFrame(() => {
          scrollTimers.rafId = 0;
          if (pendingIndexRef.current !== null) return;
          const nearest = timSlideGanTamNhat(track);
          setActiveIndex((prev) => (prev === nearest ? prev : nearest));
        });
      }

      if (!supportsScrollEnd) {
        clearTimeout(scrollTimers.fallbackTimer);
        scrollTimers.fallbackTimer = setTimeout(() => {
          xuLyScrollSettled();
        }, 140);
      }
    };

    const onScrollEnd = () => {
      xuLyScrollSettled();
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", onScrollEnd);
    }

    return () => {
      if (scrollTimers.rafId) cancelAnimationFrame(scrollTimers.rafId);
      clearTimeout(scrollTimers.fallbackTimer);
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", onScrollEnd);
      }
    };
  }, [xuLyScrollSettled]);

  function diChuyenDenSlide(targetIdx) {
    const track = trackRef.current;
    if (!track || sanPhams.length === 0) return;

    const nextIdx = Math.max(0, Math.min(sanPhams.length - 1, targetIdx));
    const slide = track.children[nextIdx];
    if (!slide) return;

    hasInteractedRef.current = true;
    pendingIndexRef.current = nextIdx;
    setActiveIndex(nextIdx);

    if (nextIdx === 0 && document.activeElement === prevBtnRef.current) {
      nextBtnRef.current?.focus();
    } else if (
      nextIdx === sanPhams.length - 1 &&
      document.activeElement === nextBtnRef.current
    ) {
      prevBtnRef.current?.focus();
    }

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const targetLeft =
      slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;

    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function xuLyPhimTrack(e) {
    if (e.target !== trackRef.current) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      diChuyenDenSlide(safeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      diChuyenDenSlide(safeIndex - 1);
    }
  }

  function danhDauDaThem(sanPhamId) {
    setAddedIds((prev) => ({ ...prev, [sanPhamId]: true }));
    if (timerMapRef.current[sanPhamId]) {
      clearTimeout(timerMapRef.current[sanPhamId]);
    }
    timerMapRef.current[sanPhamId] = setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [sanPhamId]: false }));
    }, 1800);
  }

  if (!sanPhams.length) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Danh sách sản phẩm lướt ngang"
      className="space-y-5"
    >
      {/* RUNWAY CONTROL BAR */}
      <div className="bento-card flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#0A1A3C] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#FF5B1A] tabular-nums">
            <Box size={13} aria-hidden="true" />
            <span>
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(sanPhams.length).padStart(2, "0")}
            </span>
          </span>
          <p className="text-xs font-medium text-muted">
            Lướt ngang hoặc bấm mũi tên để xem từng sản phẩm
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            ref={prevBtnRef}
            type="button"
            disabled={safeIndex <= 0}
            aria-label="Sản phẩm trước"
            onClick={() => diChuyenDenSlide(safeIndex - 1)}
            className="fs-tactile grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-line-strong bg-surface text-ink hover:border-[#0A1A3C] hover:text-[#0A1A3C] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            disabled={safeIndex >= sanPhams.length - 1}
            aria-label="Sản phẩm tiếp theo"
            onClick={() => diChuyenDenSlide(safeIndex + 1)}
            className="fs-tactile grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-line-strong bg-surface text-ink hover:border-[#0A1A3C] hover:text-[#0A1A3C] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* HORIZONTAL SCROLL-SNAP SHOWROOM TRACK */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Danh sách sản phẩm trưng bày"
        onKeyDown={xuLyPhimTrack}
        className="fs-carousel-track relative gap-5 px-[4%] pb-4 sm:px-[7%]"
      >
        {sanPhams.map((sp, index) => {
          const isActive = index === safeIndex;
          const modelUrl = danhSachUrl3D[sp.id] || "";
          const isFetching3D =
            enableWebGL &&
            isActive &&
            sp.coMoHinh3D &&
            !sp.duongDanMoHinh3D &&
            resolved3DUrls[sp.id] === undefined;
          const is3DShowing =
            enableWebGL &&
            isActive &&
            Boolean(modelUrl) &&
            !force2DIds[sp.id];
          const anh2D = layAnh2DChinh(sp);
          const linkState = {
            previewProduct: sp,
            initialView: sp.coMoHinh3D ? "3d" : "2d",
          };

          return (
            <article
              key={sp.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${sanPhams.length} — ${sp.ten}`}
              onClick={!isActive ? () => diChuyenDenSlide(index) : undefined}
              className={`fs-carousel-slide w-[90%] flex-none transition-all duration-300 sm:w-[84%] xl:w-[78%] ${
                isActive
                  ? "scale-100 opacity-100"
                  : "scale-[0.97] cursor-pointer opacity-60 hover:opacity-85"
              }`}
            >
              <div
                className={`bento-card grid h-full grid-cols-1 overflow-hidden md:grid-cols-[1.14fr_0.86fr] ${
                  isActive
                    ? "!border-[#0A1A3C]/35 shadow-elevated"
                    : "shadow-card"
                }`}
              >
                {/* MEDIA / 3D STAGE */}
                <div className="relative aspect-[4/5] min-h-[340px] w-full overflow-hidden border-b border-line bg-surface-muted md:aspect-auto md:h-[510px] md:border-r md:border-b-0">
                  {isActive && sp.coMoHinh3D && anh2D && (modelUrl || isFetching3D) && (
                    <div
                      role="group"
                      aria-label="Chế độ xem"
                      className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1 rounded-pill border border-line bg-[#FAFAF8]/70 p-1 shadow-subtle backdrop-blur-md"
                    >
                      <button
                        type="button"
                        aria-pressed={!is3DShowing}
                        onClick={() =>
                          setForce2DIds((prev) => ({ ...prev, [sp.id]: true }))
                        }
                        className={`fs-tactile inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                          !is3DShowing
                            ? "bg-[#0A1A3C] text-white"
                            : "text-ink-secondary hover:text-[#0A1A3C]"
                        }`}
                      >
                        <ImageIcon size={11} aria-hidden="true" />
                        2D
                      </button>
                      <button
                        type="button"
                        aria-pressed={is3DShowing}
                        onClick={() =>
                          setForce2DIds((prev) => ({ ...prev, [sp.id]: false }))
                        }
                        className={`fs-tactile inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                          is3DShowing
                            ? "bg-[#0A1A3C] text-white"
                            : "text-ink-secondary hover:text-[#0A1A3C]"
                        }`}
                      >
                        <Box size={11} aria-hidden="true" />
                        3D
                      </button>
                    </div>
                  )}

                  {!isActive && sp.coMoHinh3D && (
                    <span className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 rounded-pill bg-cobalt px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow-glow-cobalt">
                      <Box size={11} aria-hidden="true" />
                      3D · Bấm để xem
                    </span>
                  )}

                  {is3DShowing ? (
                    <ChunkErrorBoundary compact>
                      <Suspense
                        fallback={
                          <div className="flex h-full flex-col items-center justify-center bg-surface-muted p-6 text-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-cobalt" />
                            <p className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
                              Đang tải trình xem 3D...
                            </p>
                          </div>
                        }
                      >
                        <ProductModelViewer
                          src={modelUrl}
                          title={sp.ten}
                          posterUrl={anh2D}
                          allowWheelZoom={false}
                          onFallback2D={
                            anh2D
                              ? () =>
                                  setForce2DIds((prev) => ({
                                    ...prev,
                                    [sp.id]: true,
                                  }))
                              : null
                          }
                        />
                      </Suspense>
                    </ChunkErrorBoundary>
                  ) : isFetching3D ? (
                    <div className="flex h-full flex-col items-center justify-center bg-surface-muted p-6 text-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-cobalt" />
                      <p className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
                        Đang chuẩn bị mô hình 3D...
                      </p>
                    </div>
                  ) : anh2D ? (
                    isActive ? (
                      <Tilt3DCard maxTilt={5} glare={false} className="h-full w-full">
                        <img
                          src={anh2D}
                          alt={sp.ten}
                          width={720}
                          height={900}
                          loading={index <= 1 ? "eager" : "lazy"}
                          decoding={index === 0 ? "sync" : "async"}
                          fetchPriority={index === 0 ? "high" : undefined}
                          className="h-full w-full object-cover"
                        />
                      </Tilt3DCard>
                    ) : (
                      <img
                        src={anh2D}
                        alt={sp.ten}
                        width={720}
                        height={900}
                        loading={index <= 1 ? "eager" : "lazy"}
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : sp.coMoHinh3D ? (
                    <div className="flex h-full flex-col items-center justify-center bg-surface-dark px-6 text-center text-white">
                      <div className="grid h-16 w-16 place-items-center rounded-2xl border border-white/15 bg-white/10 text-lime">
                        <Box size={28} aria-hidden="true" />
                      </div>
                      <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-lime">
                        Mô hình 3D tương tác
                      </p>
                      <p className="mt-1.5 text-xs text-white/70">
                        Chọn sản phẩm này để xoay xem 360° trực tiếp
                      </p>
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-light">
                      <ImageOff size={28} strokeWidth={1.4} aria-hidden="true" />
                      <span className="font-mono text-xs uppercase tracking-[0.12em]">
                        Chưa có hình ảnh
                      </span>
                    </div>
                  )}
                </div>

                {/* PRODUCT INFO PANEL */}
                <div className="flex flex-col justify-between p-5 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                        {sp.tenThuongHieu || "FashionStore"}
                        {sp.tenDanhMuc ? ` // ${sp.tenDanhMuc}` : ""}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {sp.coMoHinh3D && (
                          <span className="inline-flex items-center gap-1 rounded-pill bg-cobalt-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cobalt">
                            <Box size={10} aria-hidden="true" />
                            3D
                          </span>
                        )}
                        {sp.noiBat && (
                          <span className="inline-flex items-center gap-1 rounded-pill bg-[#FF5B1A] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                            <Sparkles size={10} aria-hidden="true" />
                            HOT DROP
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/san-pham/${sp.slug}`}
                      state={linkState}
                      className="group mt-3 block"
                    >
                      <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-ink-strong transition-colors group-hover:text-accent sm:text-3xl">
                        {sp.ten}
                      </h3>
                    </Link>

                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-y border-line py-4">
                      <p className="font-mono text-xl font-bold text-[#FF5B1A] tabular-nums sm:text-2xl">
                        {dinhDangGiaSanPham(sp)}
                      </p>
                      <span
                        className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${
                          sp.conHang
                            ? "bg-success-bg text-success"
                            : "bg-danger-bg text-danger"
                        }`}
                      >
                        {sp.conHang ? "Còn hàng" : "Tạm hết"}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface-muted p-3.5 text-xs">
                      <div>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                          Chất liệu
                        </dt>
                        <dd className="mt-1 font-semibold text-ink">
                          {sp.chatLieu || "Tuyển chọn"}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                          Phân khúc
                        </dt>
                        <dd className="mt-1 font-semibold text-ink">
                          {sp.doiTuong || "Unisex / Modern"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={!sp.conHang}
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalConfig({ slug: sp.slug, mode: "cart" });
                        }}
                        className="fs-tactile inline-flex h-11.5 w-full items-center justify-center gap-1.5 rounded-pill border border-[#0A1A3C] bg-[#0A1A3C] px-3 text-xs font-bold text-white shadow-subtle hover:bg-[#060F26] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {addedIds[sp.id] ? (
                          <>
                            <Check size={15} className="text-white" aria-hidden="true" />
                            <span>Đã thêm</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={15} aria-hidden="true" />
                            <span>{sp.conHang ? "Thêm vào giỏ" : "Hết hàng"}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={!sp.conHang}
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalConfig({ slug: sp.slug, mode: "buy" });
                        }}
                        className="fs-tactile inline-flex h-11.5 w-full items-center justify-center gap-1.5 rounded-pill bg-[#FF5B1A] px-3 text-xs font-bold text-white shadow-glow-flame hover:bg-[#E0480C] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Zap size={15} aria-hidden="true" />
                        <span>Mua ngay</span>
                      </button>
                    </div>

                    <Link
                      to={`/san-pham/${sp.slug}`}
                      state={linkState}
                      onClick={(e) => e.stopPropagation()}
                      className="fs-tactile inline-flex h-10.5 w-full items-center justify-center gap-1.5 rounded-pill border border-[#0A1A3C]/35 bg-surface px-4 text-xs font-semibold text-[#0A1A3C] hover:bg-[#0A1A3C] hover:text-white"
                    >
                      <span>Xem chi tiết sản phẩm</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* LIVE STATUS REGION */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusText}
      </p>

      {/* BOTTOM FILMSTRIP / MARKER NAVIGATION */}
      {sanPhams.length > 1 && (
        <nav
          ref={markerNavRef}
          aria-label="Chọn sản phẩm"
          className="relative flex items-center gap-2.5 overflow-x-auto pt-1 pb-2"
        >
          {sanPhams.map((sp, index) => {
            const isCurrent = index === safeIndex;
            const thumb = layAnh2DChinh(sp);
            return (
              <button
                key={sp.id}
                type="button"
                aria-label={`Đi tới sản phẩm ${index + 1}: ${sp.ten}`}
                aria-current={isCurrent ? "true" : undefined}
                onClick={() => diChuyenDenSlide(index)}
                className={`fs-tactile group relative flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-2xl border-2 bg-surface p-1 ${
                  isCurrent
                    ? "border-surface-dark shadow-card"
                    : "border-line opacity-65 hover:border-line-strong hover:opacity-100"
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface-muted">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt=""
                      width={64}
                      height={85}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-ink-secondary">
                      <Box size={18} aria-hidden="true" />
                    </div>
                  )}
                  {sp.coMoHinh3D && (
                    <span className="absolute right-1 bottom-1 rounded-md bg-cobalt px-1 py-0.5 font-mono text-[8px] font-bold uppercase text-white">
                      3D
                    </span>
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-1 h-1 rounded-full transition-all ${
                    isCurrent ? "w-full bg-accent" : "w-3 bg-line-strong"
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}

      {modalConfig?.slug && (
        <Suspense fallback={null}>
          <AddToCartModal
            isOpen={Boolean(modalConfig?.slug)}
            onClose={() => setModalConfig(null)}
            sanPhamSlug={modalConfig.slug}
            mode={modalConfig.mode || "cart"}
            onSuccess={() => {
              if (modalConfig.mode === "cart") {
                const target = sanPhams.find((x) => x.slug === modalConfig.slug);
                if (target) danhDauDaThem(target.id);
              }
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
