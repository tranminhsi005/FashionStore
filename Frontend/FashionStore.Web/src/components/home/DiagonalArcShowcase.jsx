import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Box,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

function formatPriceRange(item) {
  if (!item) return "";
  const min = Number(item.giaThapNhat || 0);
  const max = Number(item.giaCaoNhat || 0);
  if (!min && !max) return "Liên hệ";
  return min === max
    ? dinhDangTienVietNam(min)
    : `${dinhDangTienVietNam(min)} – ${dinhDangTienVietNam(max)}`;
}

export default function DiagonalArcShowcase({
  items = [],
  onInspect3D,
  onQuickAdd,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");

  if (!items.length) return null;

  const safeIndex = Math.min(activeIndex, items.length - 1);
  const activeItem = items[safeIndex];
  const sizes = activeItem.sizes?.length ? activeItem.sizes : DEFAULT_SIZES;
  const activeSize = sizes.includes(selectedSize) ? selectedSize : sizes[0];
  const detailHref = activeItem.isFallback
    ? "/san-pham"
    : `/san-pham/${activeItem.slug}`;

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % items.length);
  }

  return (
    <section
      aria-label="Không gian sản phẩm 3D theo đường cong chéo"
      className="relative overflow-x-clip py-16 md:py-24"
    >
      <div className="container-shell">
        <div className="bento-card relative overflow-hidden !bg-[#FCFCF2]/64 p-6 backdrop-blur-md sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr]">
            {/* LEFT: INSTANT ACTIVE PRODUCT SPECIFICATION */}
            <div className="relative z-20 flex flex-col items-start">
              <span className="eyebrow">
                <span>01 // DIAGONAL SHOWROOM</span>
              </span>

              <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C94D14]">
                {activeItem.tenDanhMuc || "Bộ sưu tập SS26"} ·{" "}
                {activeItem.tenThuongHieu || "FashionStore"}
              </p>

              <h2 className="mt-2 font-display text-3xl font-bold leading-[1.06] tracking-tight text-ink-strong sm:text-4xl lg:text-5xl">
                {activeItem.ten}
              </h2>

              <p className="mt-3 font-mono text-xl font-bold text-[#C94D14] tabular-nums sm:text-2xl">
                {formatPriceRange(activeItem)}
              </p>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                {activeItem.moTaNgan ||
                  "Thiết kế đương đại với phom dáng chuẩn mực, dễ dàng quan sát từng đường nét và xoay 3D 360°."}
              </p>

              {/* Quick Size Matrix */}
              <div className="mt-5">
                <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Chọn kích cỡ
                </p>
                <div
                  role="group"
                  aria-label="Chọn kích cỡ sản phẩm"
                  className="flex flex-wrap gap-2"
                >
                  {sizes.map((sz) => {
                    const selected = activeSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedSize(sz)}
                        className={`fs-tactile min-w-[44px] rounded-control border px-3 py-1.5 font-mono text-xs font-bold ${
                          selected
                            ? "border-[#162A45] bg-[#162A45] text-white shadow-subtle"
                            : "border-line-strong bg-surface text-ink hover:border-[#162A45]"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Controls */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onQuickAdd?.(activeItem)}
                  disabled={activeItem.conHang === false}
                  className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-[#C94D14] px-6 text-xs font-bold text-white shadow-glow-flame hover:bg-[#A63D0D] disabled:opacity-45"
                >
                  <ShoppingBag size={15} aria-hidden="true" />
                  <span>
                    {activeItem.isFallback ? "Khám phá cửa hàng" : "Thêm vào giỏ"}
                  </span>
                </button>

                {(activeItem.coMoHinh3D || activeItem.duongDanMoHinh3D) && (
                  <button
                    type="button"
                    onClick={() => onInspect3D?.(activeItem)}
                    className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill border border-[#162A45] bg-[#162A45] px-5 text-xs font-bold text-white shadow-subtle hover:bg-[#0E1C30]"
                  >
                    <Box size={15} aria-hidden="true" />
                    <span>Xoay 3D 360°</span>
                  </button>
                )}

                <Link
                  to={detailHref}
                  className="fs-tactile inline-flex h-11 items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-4 text-xs font-bold text-ink hover:border-[#162A45] hover:text-[#162A45]"
                >
                  <span>Xem chi tiết</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* RIGHT: 3D DIAGONAL PERSPECTIVE ARC */}
            <div className="relative">
              <div className="fs-arc-stage relative h-[360px] w-full overflow-hidden rounded-3xl border border-line bg-[#FCFCF2]/45 backdrop-blur-sm sm:h-[430px]">
                {items.map((item, idx) => {
                  let offset = idx - safeIndex;
                  if (offset < -1) offset += items.length;
                  if (offset > items.length - 2) offset -= items.length;

                  const isVisible = offset >= -1 && offset <= 3;
                  if (!isVisible) return null;

                  const isActive = offset === 0;
                  const photoUrl = layAnh2DChinh(item);

                  // Diagonal upward-right arc positioning from active center-left
                  const tx =
                    offset === -1
                      ? -145
                      : offset === 0
                        ? 0
                        : offset * 124;
                  const ty =
                    offset === -1
                      ? 125
                      : offset === 0
                        ? 0
                        : -offset * 52;
                  const tz = -Math.abs(offset) * 140;
                  const scale =
                    offset === 0
                      ? 1
                      : offset === -1
                        ? 0.72
                        : Math.max(0.56, 0.84 - offset * 0.12);
                  const rotateY = offset === 0 ? 0 : offset * -14;
                  const opacity =
                    offset === 0
                      ? 1
                      : offset === -1
                        ? 0.28
                        : Math.max(0.32, 0.84 - offset * 0.2);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        isActive ? onInspect3D?.(item) : setActiveIndex(idx)
                      }
                      aria-label={
                        isActive
                          ? `Mở xem 3D cho ${item.ten}`
                          : `Chọn ${item.ten}`
                      }
                      style={{
                        transform: `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, ${tz}px) scale(${scale}) rotateY(${rotateY}deg)`,
                        opacity,
                        zIndex: 20 - Math.abs(offset),
                      }}
                      className={`group absolute top-1/2 left-[34%] h-[250px] w-[200px] overflow-hidden rounded-3xl border text-left transition-all duration-500 ease-out sm:h-[300px] sm:w-[240px] ${
                        isActive
                          ? "border-[#162A45]/35 bg-[#FCFCF2] shadow-elevated"
                          : "border-line bg-[#FCFCF2]/68 shadow-card backdrop-blur-sm hover:border-[#C94D14]"
                      }`}
                    >
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={item.ten}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#162A45] via-[#0F2036] to-[#162A45] p-5 text-[#F6F7DF]">
                          <div className="flex items-center justify-between">
                            <span className="rounded-pill bg-[#C94D14] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                              3D READY
                            </span>
                            <Box
                              size={16}
                              className="text-[#F47C2C]"
                              aria-hidden="true"
                            />
                          </div>

                          <div className="my-auto flex flex-col items-center py-3 text-center">
                            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-[#F6F7DF]/20 bg-[#F6F7DF]/10 font-display text-2xl font-bold text-[#F47C2C]">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <p className="mt-3 line-clamp-2 font-display text-base font-bold text-white">
                              {item.ten}
                            </p>
                          </div>

                          <div className="flex items-center justify-between border-t border-[#F6F7DF]/15 pt-2.5 font-mono text-[10px] text-[#F6F7DF]/80">
                            <span>{item.tenDanhMuc || "STUDIO"}</span>
                            <span className="font-bold text-[#F47C2C]">
                              {formatPriceRange(item)}
                            </span>
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* BOTTOM ARC NAVIGATION BAR */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Sản phẩm trước"
                    className="fs-tactile grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-ink hover:border-[#162A45] hover:bg-[#162A45] hover:text-white"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Sản phẩm tiếp theo"
                    className="fs-tactile grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-ink hover:border-[#162A45] hover:bg-[#162A45] hover:text-white"
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                  <span className="ml-2 font-mono text-xs font-bold text-ink tabular-nums">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {items.map((item, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Chọn ${item.ten}`}
                        className={`fs-tactile h-2.5 rounded-pill transition-all ${
                          active
                            ? "w-8 bg-[#C94D14]"
                            : "w-2.5 bg-[#162A45]/25 hover:bg-[#162A45]/55"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
