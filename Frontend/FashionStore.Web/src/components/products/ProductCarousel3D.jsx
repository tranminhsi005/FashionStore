import {
  Suspense,
  lazy,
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
} from "lucide-react";
import { Tilt3DCard } from "../ui";
import { layChiTietSanPham } from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh, tachMediaSanPham } from "../../utils/mediaType";

const ProductModelViewer = lazy(() => import("./ProductModelViewer"));
const AddToCartModal = lazy(() => import("./AddToCartModal"));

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

export default function ProductCarousel3D({ sanPhams = [] }) {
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
  const [modalSlug, setModalSlug] = useState("");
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

  // Nếu API danh sách chưa trả trực tiếp duongDanMoHinh3D (tương thích ngược),
  // tự lấy URL .glb 1 lần cho sản phẩm đang đứng ở trung tâm.
  useEffect(() => {
    if (
      !activeProduct ||
      !activeProduct.coMoHinh3D ||
      activeProduct.duongDanMoHinh3D ||
      resolved3DUrls[activeProduct.id] !== undefined
    ) {
      return undefined;
    }

    let cancelled = false;
    layChiTietSanPham(activeProduct.slug)
      .then((chiTiet) => {
        if (cancelled) return;
        const { danhSachMoHinh3D } = tachMediaSanPham(
          chiTiet?.anhSanPhams || [],
        );
        const url = danhSachMoHinh3D[0]?.duongDanAnh || "";
        setResolved3DUrls((prev) => ({ ...prev, [activeProduct.id]: url }));
      })
      .catch(() => {
        if (cancelled) return;
        setResolved3DUrls((prev) => ({ ...prev, [activeProduct.id]: "" }));
      });

    return () => {
      cancelled = true;
    };
  }, [activeProduct, resolved3DUrls]);

  // Căn giữa thanh marker thu nhỏ khi đổi slide mà không làm cuộn trang.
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
      aria-label="Trưng bày sản phẩm 3D cuộn ngang"
      className="space-y-5"
    >
      {/* HEADER BAR + CONTROLS (before track in DOM order) */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 font-mono text-[11px] font-semibold text-white tabular-nums">
            <Box size={12} aria-hidden="true" />
            <span>
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(sanPhams.length).padStart(2, "0")}
            </span>
          </span>
          <p className="text-xs text-muted">
            Cuộn ngang, kéo thẻ hoặc bấm mũi tên để lướt xem từng sản phẩm 3D
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            ref={prevBtnRef}
            type="button"
            disabled={safeIndex <= 0}
            aria-label="Sản phẩm trước"
            onClick={() => diChuyenDenSlide(safeIndex - 1)}
            className="grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            disabled={safeIndex >= sanPhams.length - 1}
            aria-label="Sản phẩm tiếp theo"
            onClick={() => diChuyenDenSlide(safeIndex + 1)}
            className="grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-35"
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
        className="fs-carousel-track relative gap-5 px-[5%] pb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:px-[8%]"
      >
        {sanPhams.map((sp, index) => {
          const isActive = index === safeIndex;
          const modelUrl = danhSachUrl3D[sp.id] || "";
          const isFetching3D =
            isActive &&
            sp.coMoHinh3D &&
            !sp.duongDanMoHinh3D &&
            resolved3DUrls[sp.id] === undefined;
          const is3DShowing =
            isActive && Boolean(modelUrl) && !force2DIds[sp.id];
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
              className={`fs-carousel-slide flex-none w-[88%] sm:w-[82%] xl:w-[78%] transition-all duration-300 ${
                isActive
                  ? "opacity-100 scale-100"
                  : "cursor-pointer opacity-60 scale-[0.97] hover:opacity-85"
              }`}
            >
              <div
                className={`surface-card grid h-full grid-cols-1 overflow-hidden md:grid-cols-[1.12fr_0.88fr] ${
                  isActive ? "border-ink/35 shadow-elevated" : "shadow-card"
                }`}
              >
                {/* MEDIA / 3D STAGE */}
                <div className="relative aspect-[4/5] min-h-[340px] w-full overflow-hidden border-b border-line bg-paper-dark md:aspect-auto md:h-[500px] md:border-b-0 md:border-r">
                  {isActive && sp.coMoHinh3D && anh2D && (modelUrl || isFetching3D) && (
                    <div
                      role="group"
                      aria-label="Chế độ xem"
                      className="absolute right-3.5 top-3.5 z-20 inline-flex items-center gap-1 rounded-full border border-line bg-white/92 p-1 shadow-subtle backdrop-blur-sm"
                    >
                      <button
                        type="button"
                        aria-pressed={!is3DShowing}
                        onClick={() =>
                          setForce2DIds((prev) => ({ ...prev, [sp.id]: true }))
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          !is3DShowing
                            ? "bg-ink text-white"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        <ImageIcon size={12} aria-hidden="true" />
                        Ảnh 2D
                      </button>
                      <button
                        type="button"
                        aria-pressed={is3DShowing}
                        onClick={() =>
                          setForce2DIds((prev) => ({ ...prev, [sp.id]: false }))
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          is3DShowing
                            ? "bg-ink text-white"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        <Box size={12} aria-hidden="true" />
                        3D
                      </button>
                    </div>
                  )}

                  {!isActive && sp.coMoHinh3D && (
                    <span className="absolute right-3.5 top-3.5 z-10 inline-flex items-center gap-1 rounded-full border border-line bg-surface/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink shadow-subtle backdrop-blur-xs">
                      <Box size={11} aria-hidden="true" />
                      3D · Bấm để xoay
                    </span>
                  )}

                  {is3DShowing ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full flex-col items-center justify-center bg-paper-dark p-6 text-center">
                          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-ink" />
                          <p className="mt-3 text-xs font-semibold text-ink">
                            Đang khởi tạo không gian 3D...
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
                  ) : isFetching3D ? (
                    <div className="flex h-full flex-col items-center justify-center bg-paper-dark p-6 text-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-ink" />
                      <p className="mt-3 text-xs font-semibold text-ink">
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
                    <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-white to-paper-dark px-6 text-center">
                      <div className="grid h-16 w-16 place-items-center rounded-full border border-line bg-white shadow-subtle">
                        <Box size={28} className="text-ink" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-ink">
                        Mô hình 3D tương tác
                      </p>
                      <p className="mt-1.5 text-xs text-muted">
                        Chọn sản phẩm này để xoay xem 360° trực tiếp
                      </p>
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-light">
                      <ImageOff size={28} strokeWidth={1.4} aria-hidden="true" />
                      <span className="text-xs uppercase tracking-[0.14em]">
                        Chưa có hình ảnh
                      </span>
                    </div>
                  )}
                </div>

                {/* PRODUCT INFO PANEL */}
                <div className="flex flex-col justify-between p-5 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {sp.tenThuongHieu || "FashionStore"}
                        {sp.tenDanhMuc ? ` · ${sp.tenDanhMuc}` : ""}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {sp.coMoHinh3D && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-paper-dark px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink">
                            <Box size={10} aria-hidden="true" />
                            3D Studio
                          </span>
                        )}
                        {sp.noiBat && (
                          <span className="rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                            Nổi bật
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/san-pham/${sp.slug}`}
                      state={linkState}
                      className="mt-3 block group"
                    >
                      <h2 className="font-display text-2xl font-semibold leading-tight text-ink-strong transition-colors group-hover:text-accent sm:text-3xl">
                        {sp.ten}
                      </h2>
                    </Link>

                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-y border-line py-4">
                      <p className="text-xl font-bold text-ink-strong tabular-nums sm:text-2xl">
                        {dinhDangGiaSanPham(sp)}
                      </p>
                      <span
                        className={`text-xs font-semibold ${
                          sp.conHang ? "text-success" : "text-danger"
                        }`}
                      >
                        {sp.conHang ? "Còn hàng" : "Tạm hết hàng"}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 rounded-control border border-line bg-paper-dark/60 p-3.5 text-xs">
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          Chất liệu
                        </dt>
                        <dd className="mt-1 font-medium text-ink">
                          {sp.chatLieu || "Đang cập nhật"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          Đối tượng
                        </dt>
                        <dd className="mt-1 font-medium text-ink">
                          {sp.doiTuong || "Đang cập nhật"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      disabled={!sp.conHang}
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalSlug(sp.slug);
                      }}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-ink px-5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {addedIds[sp.id] ? (
                        <>
                          <Check size={15} aria-hidden="true" />
                          <span>Đã thêm vào giỏ</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={15} aria-hidden="true" />
                          <span>
                            {sp.conHang ? "Thêm vào giỏ hàng" : "Tạm hết hàng"}
                          </span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/san-pham/${sp.slug}`}
                      state={linkState}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-control border border-line-strong bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-ink"
                    >
                      <span>Xem chi tiết đầy đủ</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* LIVE STATUS REGION (visually hidden) */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusText}
      </p>

      {/* BOTTOM FILMSTRIP / MARKER NAVIGATION */}
      {sanPhams.length > 1 && (
        <nav
          ref={markerNavRef}
          aria-label="Chọn sản phẩm"
          className="relative flex items-center gap-2.5 overflow-x-auto pb-2 pt-1"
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
                className={`group relative flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-control border-2 bg-surface p-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  isCurrent
                    ? "border-ink shadow-card"
                    : "border-line opacity-65 hover:border-line-strong hover:opacity-100"
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-paper-dark">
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
                    <span className="absolute bottom-1 right-1 rounded bg-ink/90 px-1 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white">
                      3D
                    </span>
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-1 h-1 rounded-full transition-all ${
                    isCurrent ? "w-full bg-ink" : "w-3 bg-line-strong"
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}

      {modalSlug && (
        <Suspense fallback={null}>
          <AddToCartModal
            isOpen={Boolean(modalSlug)}
            onClose={() => setModalSlug("")}
            sanPhamSlug={modalSlug}
            onSuccess={() => {
              const target = sanPhams.find((x) => x.slug === modalSlug);
              if (target) danhDauDaThem(target.id);
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
