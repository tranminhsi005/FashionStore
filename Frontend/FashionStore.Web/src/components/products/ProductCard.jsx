import { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Box, Check, ImageOff, ShoppingBag, Zap } from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { Tilt3DCard } from "../ui";
import { lazyWithRetry } from "../../utils/lazyWithRetry";

const AddToCartModal = lazyWithRetry(() => import("./AddToCartModal"));

export default function ProductCard({ sanPham, loadMode = "deferred" }) {
  const [cheDoModal, setCheDoModal] = useState(null); // null | "cart" | "buy"
  const [daThemNhanh, setDaThemNhanh] = useState(false);
  const [choPhepTaiAnh, setChoPhepTaiAnh] = useState(
    () =>
      loadMode !== "deferred" || typeof IntersectionObserver === "undefined",
  );
  const imageBoxRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (choPhepTaiAnh || !imageBoxRef.current) return undefined;
    const node = imageBoxRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setChoPhepTaiAnh(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [choPhepTaiAnh]);

  const giaThapNhat = Number(sanPham.giaThapNhat || 0);
  const giaCaoNhat = Number(sanPham.giaCaoNhat || 0);
  const hienThiGia =
    giaThapNhat === giaCaoNhat
      ? dinhDangTienVietNam(giaThapNhat)
      : `${dinhDangTienVietNam(giaThapNhat)} – ${dinhDangTienVietNam(giaCaoNhat)}`;

  function xuLyThanhCong() {
    setDaThemNhanh(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setDaThemNhanh(false);
    }, 1800);
  }

  const linkState = {
    previewProduct: sanPham,
    initialView: sanPham.coMoHinh3D ? "3d" : "2d",
  };
  const isLcp = loadMode === "lcp";
  const isEager = loadMode === "lcp" || loadMode === "eager";

  return (
    <>
      <Tilt3DCard maxTilt={5} className="rounded-bento">
        <article
          style={{ transformStyle: "preserve-3d" }}
          className="group flex h-full flex-col rounded-bento border border-[#0A1A3C]/10 bg-white/85 p-3 shadow-card backdrop-blur-sm transition-all duration-300 hover:border-[#FF5B1A]/35 hover:shadow-elevated"
        >
          <Link
            ref={imageBoxRef}
            to={`/san-pham/${sanPham.slug}`}
            state={linkState}
            className="fs-arch relative block aspect-[3/4] overflow-hidden bg-[#ECEBE4]"
          >
            {sanPham.duongDanAnhChinh ? (
              choPhepTaiAnh ? (
                <img
                  src={sanPham.duongDanAnhChinh}
                  alt={sanPham.ten}
                  width={600}
                  height={800}
                  loading={isEager ? "eager" : "lazy"}
                  decoding={isLcp ? "sync" : "async"}
                  fetchPriority={isLcp ? "high" : undefined}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  onError={(event) => {
                    event.currentTarget.style.opacity = "0";
                  }}
                />
              ) : (
                <div className="h-full w-full bg-surface-muted" aria-hidden="true" />
              )
            ) : sanPham.coMoHinh3D ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#060F26] px-4 text-center text-[#FAFAF8]">
                <div className="grid h-13 w-13 place-items-center rounded-2xl border border-white/15 bg-[#0A1A3C] text-[#FF5B1A]">
                  <Box size={22} aria-hidden="true" />
                </div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF5B1A]">
                  Mô hình 3D
                </span>
                <span className="text-[11px] text-[#FAFAF8]/80">Bấm để xoay 360°</span>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-light">
                <ImageOff size={24} strokeWidth={1.5} aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                  Chưa có ảnh
                </span>
              </div>
            )}

            <div className="absolute top-4 left-1/2 z-10 flex w-[70%] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5">
              {sanPham.noiBat && (
                <span className="rounded-pill bg-[#FF5B1A] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFAF8] shadow-subtle">
                  HOT DROP
                </span>
              )}
              {sanPham.coMoHinh3D && (
                <span className="fs-glass inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A1A3C]">
                  <Box size={11} className="text-[#FF5B1A]" aria-hidden="true" />
                  3D
                </span>
              )}
              {!sanPham.conHang && (
                <span className="rounded-pill border border-line bg-[#FAFAF8]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted backdrop-blur-sm">
                  HẾT HÀNG
                </span>
              )}
            </div>

            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-pill bg-[#0A1A3C]/85 py-2 text-xs font-semibold text-[#FAFAF8] opacity-0 shadow-subtle backdrop-blur-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <span>Xem chi tiết</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </div>
          </Link>

          <div
            style={{ transform: "translateZ(12px)" }}
            className="flex flex-1 flex-col px-2 pt-3.5 pb-1.5"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              <span className="truncate">
                {sanPham.tenThuongHieu || "FashionStore"}
              </span>
              {sanPham.tenDanhMuc && (
                <span className="truncate text-muted-light">
                  {sanPham.tenDanhMuc}
                </span>
              )}
            </div>

            <Link
              to={`/san-pham/${sanPham.slug}`}
              state={linkState}
              className="mt-1.5 block"
            >
              <h3 className="line-clamp-2 min-h-[2.6rem] font-display text-lg font-normal uppercase leading-[1.15] text-[#0A1A3C] transition-colors group-hover:text-[#FF5B1A]">
                {sanPham.ten}
              </h3>
            </Link>

            <div className="mt-auto flex items-baseline justify-between gap-2 pt-2.5">
              <p className="font-mono text-sm font-bold text-[#FF5B1A] tabular-nums">
                {hienThiGia}
              </p>
              <span
                className={`shrink-0 text-[11px] font-semibold ${
                  sanPham.conHang ? "text-success" : "text-danger"
                }`}
              >
                {sanPham.conHang ? "Còn hàng" : "Hết hàng"}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!sanPham.conHang}
                onClick={() => setCheDoModal("cart")}
                className="fs-tactile inline-flex h-9.5 w-full items-center justify-center gap-1 rounded-pill border border-[#0A1A3C] bg-[#0A1A3C] px-2.5 text-[11px] font-bold text-[#FAFAF8] shadow-subtle hover:border-[#060F26] hover:bg-[#060F26] disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-muted disabled:text-muted disabled:opacity-55"
              >
                {daThemNhanh ? (
                  <>
                    <Check size={13} className="text-white" aria-hidden="true" />
                    <span>Đã thêm</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={13} aria-hidden="true" />
                    <span>
                      {sanPham.conHang ? "Thêm giỏ" : "Hết hàng"}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!sanPham.conHang}
                onClick={() => setCheDoModal("buy")}
                className="fs-tactile inline-flex h-9.5 w-full items-center justify-center gap-1 rounded-pill border border-[#FF5B1A] bg-[#FF5B1A] px-2.5 text-[11px] font-bold text-white shadow-subtle hover:border-[#E0480C] hover:bg-[#E0480C] disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-muted disabled:text-muted disabled:opacity-55"
              >
                <Zap size={13} aria-hidden="true" />
                <span>Mua ngay</span>
              </button>
            </div>
          </div>
        </article>
      </Tilt3DCard>

      {Boolean(cheDoModal) && (
        <Suspense fallback={null}>
          <AddToCartModal
            isOpen={Boolean(cheDoModal)}
            onClose={() => setCheDoModal(null)}
            sanPhamSlug={sanPham.slug}
            mode={cheDoModal || "cart"}
            onSuccess={() => {
              if (cheDoModal === "cart") xuLyThanhCong();
            }}
          />
        </Suspense>
      )}
    </>
  );
}
