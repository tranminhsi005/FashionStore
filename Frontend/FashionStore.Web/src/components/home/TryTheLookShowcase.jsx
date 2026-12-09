import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Box, Check, Layers3, ShoppingBag } from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

function formatPrice(value) {
  return dinhDangTienVietNam(Number(value || 0));
}

export default function TryTheLookShowcase({
  items = [],
  onInspect3D,
  onQuickAdd,
}) {
  const looks = items.slice(0, 5);
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!looks.length) return null;

  const safeIdx = Math.min(selectedIdx, looks.length - 1);
  const activeLook = looks[safeIdx];
  const pieces =
    activeLook.lookPieces?.length > 0
      ? activeLook.lookPieces
      : [
          {
            label: activeLook.ten,
            price: Number(activeLook.giaThapNhat || 0),
          },
          {
            label: activeLook.tenDanhMuc || "Phụ kiện đồng bộ Studio",
            price: 390000,
          },
        ];

  return (
    <section
      aria-label="Phối đồ theo chiều sâu không gian"
      className="relative overflow-x-clip py-16 md:py-24"
    >
      <div className="container-shell">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">
              <span>04 // PHỐI ĐỒ ĐA LỚP</span>
            </span>
            <h2 className="section-heading mt-3">
              Thử Phối Đồ.{" "}
              <span className="text-[#C94D14]">Chọn phong cách của bạn.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm text-muted">
            Chạm vào từng dáng người bên dưới để kéo lên lớp tiền cảnh, xem chi
            tiết từng món đồ hoặc xoay mô hình 3D trực tiếp.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1.22fr_0.78fr]">
          {/* LEFT / CENTER: PERSPECTIVE DEPTH LINEUP */}
          <div className="relative h-[410px] overflow-hidden rounded-bento border border-line bg-[#FCFCF2]/58 p-4 shadow-card backdrop-blur-md sm:h-[460px]">
            <div className="relative h-full w-full rounded-2xl">
              {looks.map((look, idx) => {
                const offset = idx - safeIdx;
                const isActive = offset === 0;
                const photoUrl = layAnh2DChinh(look);
                const absOff = Math.abs(offset);
                const translateX = offset * 135;
                const translateY = absOff * 16;
                const scale =
                  offset === 0 ? 1 : absOff === 1 ? 0.84 : 0.68;
                const opacity =
                  offset === 0 ? 1 : absOff === 1 ? 0.82 : 0.45;
                const zIndex = 30 - absOff * 6;

                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={isActive}
                    aria-label={`Chọn ${look.ten}`}
                    style={{
                      transform: `translate(-50%, -50%) translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
                      opacity,
                      zIndex,
                    }}
                    className={`absolute top-1/2 left-1/2 h-[310px] w-[210px] overflow-hidden rounded-3xl border text-left transition-all duration-500 ease-out sm:h-[360px] sm:w-[245px] ${
                      isActive
                        ? "border-[#162A45]/40 bg-[#FCFCF2] shadow-elevated"
                        : "border-line bg-[#FCFCF2]/72 shadow-card backdrop-blur-sm hover:border-[#C94D14]"
                    }`}
                  >
                    {photoUrl ? (
                      <div className="relative h-full w-full">
                        <img
                          src={photoUrl}
                          alt={look.ten}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A0A0A]/80 via-[#0A0A0A]/35 to-transparent p-4 text-white">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F47C2C]">
                            {look.lookTag || `LOOK 0${idx + 1}`}
                          </span>
                          <p className="mt-0.5 line-clamp-1 font-display text-sm font-bold">
                            {look.ten}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`flex h-full flex-col justify-between p-5 ${
                          isActive
                            ? "bg-[#162A45] text-[#F6F7DF]"
                            : "bg-[#EEEFCF] text-ink"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`rounded-pill px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              isActive
                                ? "bg-[#C94D14] text-white"
                                : "bg-[#162A45] text-white"
                            }`}
                          >
                            LOOK 0{idx + 1}
                          </span>
                          <Layers3
                            size={15}
                            className={isActive ? "text-[#F47C2C]" : "text-[#162A45]"}
                            aria-hidden="true"
                          />
                        </div>

                        <div className="my-auto flex flex-col items-center text-center">
                          <div
                            className={`grid h-16 w-16 place-items-center rounded-2xl border font-display text-2xl font-bold ${
                              isActive
                                ? "border-[#F6F7DF]/20 bg-[#0F2036] text-[#F47C2C]"
                                : "border-line-strong bg-[#FDFEF7] text-[#162A45]"
                            }`}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <p
                            className={`mt-4 line-clamp-2 font-display text-base font-bold ${
                              isActive ? "text-white" : "text-ink-strong"
                            }`}
                          >
                            {look.ten}
                          </p>
                          <p
                            className={`mt-1 font-mono text-xs font-bold ${
                              isActive ? "text-[#F47C2C]" : "text-[#C94D14]"
                            }`}
                          >
                            {formatPrice(look.giaThapNhat)}
                          </p>
                        </div>

                        <div
                          className={`border-t pt-2.5 font-mono text-[10px] ${
                            isActive
                              ? "border-[#F6F7DF]/15 text-[#F6F7DF]/75"
                              : "border-line text-muted"
                          }`}
                        >
                          {look.tenDanhMuc || "CURATED LOOKBOOK"}
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: ACTIVE OUTFIT BREAKDOWN SIDEBAR */}
          <aside className="bento-card !bg-[#FCFCF2]/66 p-6 backdrop-blur-md sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-pill bg-[#162A45] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                {activeLook.lookTag || `LOOK 0${safeIdx + 1}`}
              </span>
              <span className="font-mono text-xs font-bold text-[#C94D14]">
                PHỐI SẴN 3D
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold text-ink-strong">
              {activeLook.ten}
            </h3>

            <p className="mt-1 font-mono text-lg font-bold text-[#C94D14] tabular-nums">
              {formatPrice(activeLook.giaThapNhat)}
            </p>

            <div className="mt-5 space-y-2.5 border-y border-line py-4">
              {pieces.map((piece) => (
                <div
                  key={piece.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-[#FCFCF2]/72 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#162A45] text-[#F47C2C]">
                      <Check size={12} aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-ink-strong">
                      {piece.label}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#C94D14] tabular-nums">
                    {formatPrice(piece.price)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onQuickAdd?.(activeLook)}
                className="fs-tactile inline-flex h-11 items-center justify-center gap-2 rounded-pill bg-[#C94D14] px-5 text-xs font-bold text-white shadow-glow-flame hover:bg-[#A63D0D]"
              >
                <ShoppingBag size={15} aria-hidden="true" />
                <span>
                  {activeLook.isFallback
                    ? "Khám phá trọn bộ sản phẩm"
                    : "Thêm set vào giỏ"}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspect3D?.(activeLook)}
                  className="fs-tactile inline-flex h-10 items-center justify-center gap-1.5 rounded-pill bg-[#162A45] px-3 text-xs font-bold text-white hover:bg-[#0E1C30]"
                >
                  <Box size={14} aria-hidden="true" />
                  <span>Xoay 3D</span>
                </button>

                <Link
                  to={
                    activeLook.isFallback
                      ? "/san-pham"
                      : `/san-pham/${activeLook.slug}`
                  }
                  className="fs-tactile inline-flex h-10 items-center justify-center gap-1 rounded-pill border border-line-strong bg-surface px-3 text-xs font-bold text-ink hover:border-[#162A45]"
                >
                  <span>Chi tiết</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
