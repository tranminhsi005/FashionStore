import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Moon,
  ShoppingBag,
  Sun,
} from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

function formatPriceShort(item) {
  if (!item) return "";
  return dinhDangTienVietNam(Number(item.giaThapNhat || 0));
}

export default function HangingRailShowcase({
  items = [],
  onInspect3D,
  onQuickAdd,
}) {
  const [darkMood, setDarkMood] = useState(false);
  const [inspectedItem, setInspectedItem] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");

  if (!items.length) return null;

  const railItems = items.slice(0, 6);
  const activeDetail = inspectedItem;
  const activeSizes = activeDetail?.sizes?.length
    ? activeDetail.sizes
    : DEFAULT_SIZES;
  const currentSize = activeSizes.includes(selectedSize)
    ? selectedSize
    : activeSizes[0];

  return (
    <section
      aria-label="Giá treo bộ sưu tập tương tác"
      className="relative py-16 md:py-24"
    >
      <div className="container-shell">
        <div
          className={`relative overflow-hidden rounded-bento border p-6 transition-colors duration-500 sm:p-10 lg:p-12 ${
            darkMood
              ? "border-[#F6F7DF]/20 bg-[#162A45] text-[#F6F7DF] shadow-elevated"
              : "border-line bg-[#FDFEF7]/95 text-ink shadow-bento"
          }`}
        >
          {/* TOP HEADER & STUDIO BACKDROP TOGGLE */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p
                className={`font-mono text-[11px] font-bold uppercase tracking-[0.14em] ${
                  darkMood ? "text-[#F47C2C]" : "text-[#C94D14]"
                }`}
              >
                02 // BỘ SƯU TẬP TREO XÀ STUDIO
              </p>
              <h2
                className={`mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl ${
                  darkMood ? "text-white" : "text-ink-strong"
                }`}
              >
                Phom dáng chuẩn từng nếp vải.
              </h2>
              <p
                className={`mt-2 max-w-xl text-sm ${
                  darkMood ? "text-[#F6F7DF]/75" : "text-muted"
                }`}
              >
                Chạm vào từng móc treo để xem nhanh thông số, chuyển nền ánh sáng
                hoặc mở xoay 3D 360°.
              </p>
            </div>

            {/* STUDIO IVORY / LOOKBOOK NAVY TOGGLE */}
            <div
              role="group"
              aria-label="Chế độ ánh sáng giá treo"
              className={`inline-flex shrink-0 items-center gap-1 rounded-pill border p-1 ${
                darkMood
                  ? "border-[#F6F7DF]/20 bg-[#0F2036]"
                  : "border-line-strong bg-[#EEEFCF]"
              }`}
            >
              <button
                type="button"
                aria-pressed={!darkMood}
                onClick={() => setDarkMood(false)}
                className={`fs-tactile inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 font-mono text-[11px] font-bold ${
                  !darkMood
                    ? "bg-[#162A45] text-white shadow-subtle"
                    : "text-[#F6F7DF]/80 hover:text-white"
                }`}
              >
                <Sun size={13} aria-hidden="true" />
                <span>Studio Kem</span>
              </button>
              <button
                type="button"
                aria-pressed={darkMood}
                onClick={() => setDarkMood(true)}
                className={`fs-tactile inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 font-mono text-[11px] font-bold ${
                  darkMood
                    ? "bg-[#C94D14] text-white shadow-subtle"
                    : "text-ink-secondary hover:text-[#162A45]"
                }`}
              >
                <Moon size={13} aria-hidden="true" />
                <span>Lookbook Navy</span>
              </button>
            </div>
          </div>

          {/* VIEW 1: HANGING CLOTHING RAIL */}
          {!activeDetail ? (
            <div className="mt-10">
              {/* Metallic horizontal bar */}
              <div
                aria-hidden="true"
                className={`h-1.5 w-full rounded-full ${
                  darkMood
                    ? "bg-gradient-to-r from-[#F47C2C]/40 via-[#F6F7DF]/80 to-[#F47C2C]/40"
                    : "bg-gradient-to-r from-[#162A45]/25 via-[#162A45] to-[#162A45]/25"
                }`}
              />

              <div className="flex gap-4 overflow-x-auto pt-1 pb-4 lg:grid lg:grid-cols-6 lg:overflow-visible">
                {railItems.map((item, idx) => {
                  const photoUrl = layAnh2DChinh(item);
                  const garmentBg =
                    idx % 2 === 0
                      ? darkMood
                        ? "#0F2036"
                        : "#162A45"
                      : darkMood
                        ? "#223959"
                        : "#262626";

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      className="fs-hanger-item group flex min-w-[168px] flex-1 flex-col items-center text-center focus-visible:outline-none lg:min-w-0"
                    >
                      {/* Hanger hook & triangular shoulder bar */}
                      <svg
                        width="86"
                        height="34"
                        viewBox="0 0 86 34"
                        fill="none"
                        aria-hidden="true"
                        className="-mt-0.5 shrink-0"
                      >
                        <path
                          d="M43 2C43 7 47 9 43 13V17"
                          stroke={darkMood ? "#F47C2C" : "#162A45"}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M43 17L7 32H79L43 17Z"
                          stroke={darkMood ? "#F6F7DF" : "#162A45"}
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                        />
                      </svg>

                      {/* Hanging garment card */}
                      <div
                        className={`relative -mt-1 w-full overflow-hidden rounded-2xl border p-2.5 transition-shadow duration-300 ${
                          darkMood
                            ? "border-[#F6F7DF]/20 bg-[#0F2036] group-hover:border-[#F47C2C] group-hover:shadow-elevated"
                            : "border-line-strong bg-[#F6F7DF] group-hover:border-[#C94D14] group-hover:shadow-elevated"
                        }`}
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl">
                          {photoUrl ? (
                            <img
                              src={photoUrl}
                              alt={item.ten}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div
                              style={{ backgroundColor: garmentBg }}
                              className="flex h-full flex-col items-center justify-between p-3 text-[#F6F7DF]"
                            >
                              <span className="self-end rounded-pill bg-[#C94D14] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                                3D
                              </span>
                              <div className="my-auto grid h-12 w-12 place-items-center rounded-xl border border-[#F6F7DF]/20 bg-white/10 font-display text-lg font-bold text-[#F47C2C]">
                                {String(idx + 1).padStart(2, "0")}
                              </div>
                              <span className="font-mono text-[9px] tracking-wider uppercase text-[#F6F7DF]/75">
                                {item.tenDanhMuc || "STUDIO"}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="mt-2.5 px-1 pb-1 text-left">
                          <p
                            className={`line-clamp-1 font-display text-sm font-bold ${
                              darkMood ? "text-white" : "text-ink-strong"
                            }`}
                          >
                            {item.ten}
                          </p>
                          <p
                            className={`mt-0.5 font-mono text-xs font-bold tabular-nums ${
                              darkMood ? "text-[#F47C2C]" : "text-[#C94D14]"
                            }`}
                          >
                            {formatPriceShort(item)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-center">
                <Link
                  to="/san-pham"
                  className={`fs-tactile inline-flex h-11 items-center gap-2 rounded-pill px-6 text-xs font-bold ${
                    darkMood
                      ? "bg-[#C94D14] text-white hover:bg-[#A63D0D]"
                      : "bg-[#162A45] text-white hover:bg-[#0E1C30]"
                  }`}
                >
                  <span>Xem toàn bộ bộ sưu tập</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            /* VIEW 2: INLINE SPLIT STUDIO INSPECT PANEL (MATCHING VIDEO 2 00:06 & 00:12) */
            <div className="fs-fade-in mt-8 grid items-center gap-8 rounded-3xl border border-line bg-[#F6F7DF] p-5 text-ink sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-line bg-[#FDFEF7] p-6">
                {layAnh2DChinh(activeDetail) ? (
                  <img
                    src={layAnh2DChinh(activeDetail)}
                    alt={activeDetail.ten}
                    className="h-full max-h-[340px] w-auto rounded-xl object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#162A45] p-6 text-center text-[#F6F7DF]">
                    <Box
                      size={36}
                      className="text-[#F47C2C]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 font-display text-2xl font-bold text-white">
                      {activeDetail.ten}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#F47C2C]">
                      SẴN SÀNG XOAY 3D 360°
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onInspect3D?.(activeDetail)}
                  className="fs-tactile absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-pill bg-[#C94D14] px-4 py-2 text-xs font-bold text-white shadow-card hover:bg-[#A63D0D]"
                >
                  <Box size={14} aria-hidden="true" />
                  <span>Mở mô hình 3D</span>
                </button>
              </div>

              <div className="flex flex-col items-start">
                <button
                  type="button"
                  onClick={() => setInspectedItem(null)}
                  className="fs-tactile inline-flex items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-bold text-ink hover:border-[#162A45] hover:text-[#162A45]"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Quay lại giá treo</span>
                </button>

                <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#C94D14]">
                  {activeDetail.tenDanhMuc || "STUDIO SELECTION"}
                </p>

                <h3 className="mt-1 font-display text-2xl font-bold text-ink-strong sm:text-3xl">
                  {activeDetail.ten}
                </h3>

                <p className="mt-2 font-mono text-xl font-bold text-ink tabular-nums">
                  {formatPriceShort(activeDetail)}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {activeDetail.moTaNgan ||
                    "Thiết kế được cắt may theo chuẩn phom Studio, cân đối tỷ lệ vai và thân áo."}
                </p>

                <div className="mt-5">
                  <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Kích cỡ khả dụng
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeSizes.map((sz) => {
                      const active = currentSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`fs-tactile min-w-[44px] rounded-control border px-3 py-1.5 font-mono text-xs font-bold ${
                            active
                              ? "border-[#162A45] bg-[#162A45] text-white"
                              : "border-line-strong bg-surface text-ink hover:border-[#162A45]"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onQuickAdd?.(activeDetail)}
                    className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-[#162A45] px-6 text-xs font-bold text-white hover:bg-[#0E1C30]"
                  >
                    <ShoppingBag size={15} aria-hidden="true" />
                    <span>
                      {activeDetail.isFallback
                        ? "Xem trong cửa hàng"
                        : "Thêm vào giỏ"}
                    </span>
                  </button>

                  <Link
                    to={
                      activeDetail.isFallback
                        ? "/san-pham"
                        : `/san-pham/${activeDetail.slug}`
                    }
                    className="fs-tactile inline-flex h-11 items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-4 text-xs font-bold text-ink hover:border-[#162A45]"
                  >
                    <span>Xem chi tiết</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
