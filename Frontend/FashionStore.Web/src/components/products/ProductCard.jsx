import { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Box, Check, ImageOff, ShoppingBag } from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { Tilt3DCard } from "../ui";
import { lazyWithRetry } from "../../utils/lazyWithRetry";

const AddToCartModal = lazyWithRetry(() => import("./AddToCartModal"));

export default function ProductCard({ sanPham, loadMode = "deferred" }) {
  const [moModalThemGio, setMoModalThemGio] = useState(false);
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
      <Tilt3DCard maxTilt={6} className="rounded-card">
        <article
          style={{ transformStyle: "preserve-3d" }}
          className="surface-card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:border-[#162A45]/35 hover:shadow-elevated"
        >
          <Link
            ref={imageBoxRef}
            to={`/san-pham/${sanPham.slug}`}
            state={linkState}
            className="fs-studio-grid relative block aspect-[3/4] overflow-hidden bg-surface-muted"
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
              <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#162A45] px-4 text-center text-[#F6F7DF]">
                <div className="grid h-13 w-13 place-items-center rounded-2xl border border-[#F6F7DF]/20 bg-[#0F2036] text-[#F47C2C]">
                  <Box size={22} aria-hidden="true" />
                </div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F47C2C]">
                  Mô hình 3D
                </span>
                <span className="text-[11px] text-[#F6F7DF]/80">Bấm để xoay 360°</span>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-light">
                <ImageOff size={24} strokeWidth={1.5} aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                  Chưa có ảnh
                </span>
              </div>
            )}

            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {sanPham.noiBat && (
                <span className="rounded-pill bg-[#C94D14] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-subtle">
                  HOT DROP
                </span>
              )}
              {!sanPham.conHang && (
                <span className="rounded-pill border border-line bg-[#FDFEF7]/92 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted backdrop-blur-xs">
                  HẾT HÀNG
                </span>
              )}
            </div>

            {sanPham.coMoHinh3D && (
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-pill bg-[#162A45] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-subtle">
                <Box size={11} aria-hidden="true" />
                3D
              </span>
            )}

            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-pill bg-[#162A45]/92 py-2 text-xs font-semibold text-white opacity-0 shadow-subtle backdrop-blur-xs transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <span>{sanPham.coMoHinh3D ? "Xem chi tiết" : "Xem chi tiết"}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </div>
          </Link>

          <div
            style={{ transform: "translateZ(12px)" }}
            className="flex flex-1 flex-col p-4"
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
              <h3 className="line-clamp-2 min-h-[2.6rem] font-display text-[15px] font-bold leading-[1.3] text-ink-strong transition-colors group-hover:text-accent">
                {sanPham.ten}
              </h3>
            </Link>

            <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
              <p className="font-mono text-sm font-bold text-ink-strong tabular-nums">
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

            <button
              type="button"
              disabled={!sanPham.conHang}
              onClick={() => setMoModalThemGio(true)}
              className="fs-tactile mt-3 inline-flex h-9.5 w-full items-center justify-center gap-1.5 rounded-pill border border-[#162A45] bg-surface px-3 text-xs font-bold text-[#162A45] hover:bg-[#162A45] hover:text-white disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:opacity-55 disabled:hover:bg-surface disabled:hover:text-muted"
            >
              {daThemNhanh ? (
                <>
                  <Check size={14} className="text-success" aria-hidden="true" />
                  <span>Đã thêm vào giỏ</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={14} aria-hidden="true" />
                  <span>
                    {sanPham.conHang ? "Thêm vào giỏ" : "Tạm hết hàng"}
                  </span>
                </>
              )}
            </button>
          </div>
        </article>
      </Tilt3DCard>

      {moModalThemGio && (
        <Suspense fallback={null}>
          <AddToCartModal
            isOpen={moModalThemGio}
            onClose={() => setMoModalThemGio(false)}
            sanPhamSlug={sanPham.slug}
            onSuccess={xuLyThanhCong}
          />
        </Suspense>
      )}
    </>
  );
}
