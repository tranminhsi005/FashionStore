import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Box, Check, ImageOff, ShoppingBag } from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { Tilt3DCard } from "../ui";

const AddToCartModal = lazy(() => import("./AddToCartModal"));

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

  const linkState = { previewProduct: sanPham };
  const isLcp = loadMode === "lcp";
  const isEager = loadMode === "lcp" || loadMode === "eager";

  return (
    <>
      <Tilt3DCard maxTilt={6} className="rounded-card">
        <article
          style={{ transformStyle: "preserve-3d" }}
          className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow duration-300 hover:border-line-strong hover:shadow-elevated"
        >
          <Link
            ref={imageBoxRef}
            to={`/san-pham/${sanPham.slug}`}
            state={linkState}
            className="relative block aspect-[3/4] overflow-hidden bg-paper-dark"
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
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  onError={(event) => {
                    event.currentTarget.style.opacity = "0";
                  }}
                />
              ) : (
                <div className="h-full w-full bg-paper-dark" aria-hidden="true" />
              )
            ) : sanPham.coMoHinh3D ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-white to-paper-dark px-4 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white shadow-subtle">
                  <Box size={22} className="text-ink" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                  Mô hình 3D
                </span>
                <span className="text-[10px] text-muted">Xem xoay 360°</span>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-light">
                <ImageOff size={24} strokeWidth={1.4} aria-hidden="true" />
                <span className="text-[11px] uppercase tracking-[0.14em]">
                  Chưa có hình ảnh
                </span>
              </div>
            )}

            <div className="absolute left-3 top-3 flex flex-col gap-1.5">
              {sanPham.noiBat && (
                <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-subtle">
                  Nổi bật
                </span>
              )}
              {!sanPham.conHang && (
                <span className="rounded-full border border-line bg-surface/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted backdrop-blur-xs">
                  Hết hàng
                </span>
              )}
            </div>

            {sanPham.coMoHinh3D && (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-line bg-surface/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink shadow-subtle backdrop-blur-xs">
                <Box size={11} aria-hidden="true" />
                3D
              </span>
            )}

            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-control bg-surface/95 py-2 text-xs font-semibold text-ink opacity-0 shadow-subtle backdrop-blur-xs transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <span>Xem chi tiết</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </div>
          </Link>

          <div
            style={{ transform: "translateZ(12px)" }}
            className="flex flex-1 flex-col p-4"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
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
              <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-ink transition-colors group-hover:text-accent">
                {sanPham.ten}
              </h3>
            </Link>

            <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
              <p className="text-sm font-bold text-ink-strong tabular-nums">
                {hienThiGia}
              </p>
              <span
                className={`shrink-0 text-[11px] font-medium ${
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
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-control border border-ink bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:opacity-55 disabled:hover:bg-surface disabled:hover:text-muted"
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
                    {sanPham.conHang ? "Thêm vào giỏ hàng" : "Tạm hết hàng"}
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
