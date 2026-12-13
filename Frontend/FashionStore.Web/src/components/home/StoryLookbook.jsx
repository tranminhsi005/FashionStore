import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ShoppingBag, Sparkles } from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

const STORY_CHAPTERS = [
  {
    step: "01",
    backdrop: "SÁNG",
    timeTag: "9H · CÀ PHÊ SÁNG",
    fabricTag: "LINEN Ý · TINH KHÔI",
    title: "Áo kiểu tối giản & Linen",
    subtitle: "Chào ngày mới nhẹ bẫng với sợi linen tuyển chọn, phom dáng thanh thoát và thoáng khí tuyệt đối.",
    isDark: false,
    bg: "#FAFAF8",
    fallbackAccent: "#0A1A3C",
  },
  {
    step: "02",
    backdrop: "NGỌT",
    timeTag: "14H · STUDIO CHIỀU",
    fabricTag: "TAFFETA · PHOM CHUẨN",
    title: "Thiết kế xếp ly hiện đại",
    subtitle: "Đường cắt bất đối xứng tinh tế giữ phom vững vàng, uyển chuyển theo từng sải bước phố thị.",
    isDark: false,
    bg: "#FAFAF8",
    fallbackAccent: "#FF5B1A",
  },
  {
    step: "03",
    backdrop: "BIỂN",
    timeTag: "17H · HOÀNG HÔN",
    fabricTag: "LỤA TƠ · ÁNH XANH",
    title: "Sắc xanh Navy & Tơ tằm",
    subtitle: "Mát dịu như làn gió biển chiều, bắt trọn ánh nắng cuối ngày với độ rũ tự nhiên mềm mại.",
    isDark: true,
    bg: "#0A1A3C",
    fallbackAccent: "#2E54B8",
  },
  {
    step: "04",
    backdrop: "ĐÊM",
    timeTag: "21H · DẠ TIỆC ĐÊM",
    fabricTag: "SẮC CAM · SẮC NÉT",
    title: "Blazer & Dáng 3D nổi bật",
    subtitle: "Tuyên ngôn cá tính đầy khí chất dưới ánh đèn đêm, tôn lên đường nét mạnh mẽ và hiện đại.",
    isDark: true,
    bg: "#060F26",
    fallbackAccent: "#FF5B1A",
  },
];

function ArchFallbackArt({ index, title, category, accent }) {
  const paletteBg =
    index >= 2
      ? `linear-gradient(155deg, ${accent} 0%, #060F26 100%)`
      : `linear-gradient(155deg, #EAE9E3 0%, #D9D7CE 52%, ${accent}22 100%)`;

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-8 text-center"
      style={{ background: paletteBg }}
    >
      <span
        className={`rounded-pill px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${
          index >= 2 ? "bg-white/15 text-[#FAFAF8]" : "bg-[#0A1A3C]/10 text-[#0A1A3C]"
        }`}
      >
        {category || "SS26 ARCHIVE"}
      </span>
      <p
        className={`font-display mt-5 uppercase leading-[0.95] text-4xl sm:text-5xl ${
          index >= 2 ? "text-[#FAFAF8]" : "text-[#0A1A3C]"
        }`}
      >
        {title}
      </p>
      <div
        className="mt-6 h-1.5 w-12 rounded-full"
        style={{ backgroundColor: "#FF5B1A" }}
      />
    </div>
  );
}

export default function StoryLookbook({ products = [], onQuickAdd }) {
  const sectionRef = useRef(null);
  const archRef = useRef(null);
  const tag1Ref = useRef(null);
  const tag2Ref = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(() => {
    return STORY_CHAPTERS.map((chapter, idx) => {
      const product = products[idx] || null;
      const imageUrl = product ? layAnh2DChinh(product) : "";
      return {
        ...chapter,
        product,
        imageUrl,
        displayTitle: product?.ten || chapter.title,
        displaySubtitle: product?.moTaNgan || chapter.subtitle,
        displayTag: product?.tenDanhMuc || chapter.fabricTag,
        price: product?.giaThapNhat ?? null,
      };
    });
  }, [products]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rafState = { id: 0 };

    const updateOnScroll = () => {
      rafState.id = 0;
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / total));

      const nextIndex = Math.min(
        STORY_CHAPTERS.length - 1,
        Math.floor(progress * STORY_CHAPTERS.length * 0.999),
      );
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));

      if (!prefersReduced) {
        if (archRef.current) {
          const rot = Math.sin(progress * Math.PI * 3) * 3.5;
          const lift = (0.5 - (progress % 0.25) * 4) * 8;
          archRef.current.style.transform = `perspective(1200px) rotateY(${rot.toFixed(2)}deg) translate3d(0, ${lift.toFixed(1)}px, 0)`;
        }
        if (tag1Ref.current) {
          tag1Ref.current.style.transform = `translate3d(0, ${(-38 * progress).toFixed(1)}px, 0)`;
        }
        if (tag2Ref.current) {
          tag2Ref.current.style.transform = `translate3d(0, ${(42 * progress).toFixed(1)}px, 0)`;
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafState.id) {
        rafState.id = requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafState.id) cancelAnimationFrame(rafState.id);
    };
  }, []);

  function jumpToStep(index) {
    const section = sectionRef.current;
    if (!section) return;
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const total = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetProgress = (index + 0.35) / STORY_CHAPTERS.length;
    window.scrollTo({
      top: sectionTop + total * targetProgress,
      behavior: "smooth",
    });
  }

  const current = slides[activeIndex] || slides[0];

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Câu chuyện phối đồ theo dịp"
      className="relative z-10 h-[420vh]"
    >
      <div
        className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden transition-colors duration-700"
        style={{
          backgroundColor: current.bg,
          color: current.isDark ? "#FAFAF8" : "#0A1A3C",
        }}
      >
        {/* Giant Anton backdrop word */}
        <span
          aria-hidden="true"
          className="font-display pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap uppercase leading-[0.82] transition-colors duration-700 select-none"
          style={{
            fontSize: "clamp(6rem, 23vw, 22rem)",
            color: current.isDark
              ? "rgba(255, 91, 26, 0.085)"
              : "rgba(10, 26, 60, 0.045)",
          }}
        >
          {current.backdrop}
        </span>

        {/* Floating frosted glass tags */}
        <div
          ref={tag1Ref}
          className={`pointer-events-none absolute top-[18%] left-[7%] z-20 hidden rounded-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 md:inline-flex md:items-center md:gap-2 ${
            current.isDark ? "fs-glass-dark text-[#FAFAF8]" : "fs-glass text-[#0A1A3C]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5B1A]" aria-hidden="true" />
          <span>{current.timeTag}</span>
        </div>

        <div
          ref={tag2Ref}
          className={`pointer-events-none absolute right-[8%] bottom-[22%] z-20 hidden rounded-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 md:inline-flex md:items-center md:gap-2 ${
            current.isDark ? "fs-glass-dark text-[#FAFAF8]" : "fs-glass text-[#0A1A3C]"
          }`}
        >
          <Sparkles size={12} className="text-[#FF5B1A]" aria-hidden="true" />
          <span>{current.displayTag}</span>
        </div>

        {/* Center Arch Frame */}
        <div
          ref={archRef}
          className={`fs-arch relative z-10 aspect-[9/14] w-[min(72vw,340px)] bg-[#E8E7E1] transition-shadow duration-700 ${
            current.isDark ? "fs-arch-ring-glow" : "fs-arch-ring"
          }`}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.step}
              className={`absolute inset-0 transition-opacity duration-500 ${
                idx === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {slide.imageUrl ? (
                <img
                  src={slide.imageUrl}
                  alt={slide.displayTitle}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <ArchFallbackArt
                  index={idx}
                  title={slide.backdrop}
                  category={slide.displayTag}
                  accent={slide.fallbackAccent}
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060F26]/55 to-transparent"
              />
            </div>
          ))}
        </div>

        {/* Bottom-left frosted glass editorial info card */}
        <div
          className={`absolute bottom-6 left-4 right-14 z-20 max-w-sm rounded-[22px] p-5 transition-colors duration-500 sm:right-auto sm:bottom-9 sm:left-9 sm:p-6 ${
            current.isDark ? "fs-glass-dark text-[#FAFAF8]" : "fs-glass text-[#0A1A3C]"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF5B1A]">
              {current.step} / PHỐI ĐỒ THEO DỊP
            </span>
            {current.price !== null && (
              <span className="font-mono text-xs font-bold text-[#FF5B1A] tabular-nums">
                {dinhDangTienVietNam(current.price)}
              </span>
            )}
          </div>

          <h3 className="font-display mt-2 uppercase leading-[1.02] text-2xl sm:text-[1.75rem]">
            {current.displayTitle}
          </h3>
          <p
            className={`mt-2 line-clamp-2 text-[13px] leading-relaxed ${
              current.isDark ? "text-[#FAFAF8]/75" : "text-[#0A1A3C]/72"
            }`}
          >
            {current.displaySubtitle}
          </p>

          {current.product && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                to={
                  current.product.isFallback
                    ? "/san-pham"
                    : `/san-pham/${current.product.slug}`
                }
                className={`fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill px-4 text-xs font-semibold ${
                  current.isDark
                    ? "bg-[#FAFAF8] text-[#0A1A3C] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
                    : "bg-[#0A1A3C] text-[#FAFAF8] hover:bg-[#FF5B1A]"
                }`}
              >
                <span>
                  {current.product.isFallback ? "Mở bộ sưu tập" : "Xem chi tiết"}
                </span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>

              {!current.product.isFallback && onQuickAdd && (
                <button
                  type="button"
                  onClick={() => onQuickAdd(current.product)}
                  className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border border-[#FF5B1A]/45 bg-[#FF5B1A]/12 px-3.5 text-xs font-semibold text-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
                >
                  <ShoppingBag size={13} aria-hidden="true" />
                  <span>Chọn size</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right vertical step pills */}
        <div
          className="absolute top-1/2 right-4 z-20 flex -translate-y-1/2 flex-col gap-2 sm:right-7"
          role="tablist"
          aria-label="Chọn bối cảnh phối đồ"
        >
          {slides.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.step}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Chuyển tới ${slide.backdrop}`}
                onClick={() => jumpToStep(idx)}
                className="transition-all duration-300"
                style={{
                  width: 6,
                  height: active ? 28 : 8,
                  borderRadius: 999,
                  backgroundColor: active
                    ? "#FF5B1A"
                    : current.isDark
                      ? "rgba(250, 250, 248, 0.3)"
                      : "rgba(10, 26, 60, 0.22)",
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
