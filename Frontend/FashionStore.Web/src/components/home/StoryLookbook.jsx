import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

const STORY_CHAPTERS = [
  {
    step: "01",
    backdrop: "SÁNG",
    title: "Áo kiểu tối giản & Linen",
    subtitle: "Chất liệu linen Ý thoáng nhẹ, tôn phom tự nhiên cho buổi sáng phố thị.",
    isDark: false,
    bg: "#FAFAF8",
    fallbackAccent: "#0A1A3C",
  },
  {
    step: "02",
    backdrop: "NGỌT",
    title: "Thiết kế xếp ly hiện đại",
    subtitle: "Đường cắt bất đối xứng giữ phom chuẩn chỉnh suốt cả ngày dài.",
    isDark: false,
    bg: "#FAFAF8",
    fallbackAccent: "#FF5B1A",
  },
  {
    step: "03",
    backdrop: "BIỂN",
    title: "Sắc xanh Navy & Tơ tằm",
    subtitle: "Độ rũ mềm mại bắt trọn ánh hoàng hôn cùng sắc xanh chiều sâu.",
    isDark: true,
    bg: "#0A1A3C",
    fallbackAccent: "#2E54B8",
  },
  {
    step: "04",
    backdrop: "ĐÊM",
    title: "Blazer & Dáng 3D nổi bật",
    subtitle: "Tuyên ngôn cá tính sắc nét với điểm nhấn cam trên nền đêm tối giản.",
    isDark: true,
    bg: "#060F26",
    fallbackAccent: "#FF5B1A",
  },
];

const FLOATING_TAGS = [
  { label: "Mới 2026", posClass: "top-[16%] left-[6%] hidden sm:inline-flex" },
  { label: "Size S đến XL", posClass: "top-[24%] right-[7%] hidden md:inline-flex" },
  { label: "Đổi trả 30 ngày", posClass: "bottom-[20%] right-[8%] hidden sm:inline-flex" },
];

function ArchFallbackArt({ index, title, category, accent }) {
  const paletteBg =
    index >= 2
      ? `linear-gradient(155deg, ${accent} 0%, #060F26 100%)`
      : `linear-gradient(155deg, #F3F2EC 0%, #E5E3DA 54%, ${accent}20 100%)`;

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
  const backdropRef = useRef(null);
  const infoCardRef = useRef(null);
  const tagRefs = useRef([]);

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
        displayTag: product?.tenDanhMuc || "LOOKBOOK SS26",
        price: product?.giaThapNhat ?? null,
      };
    });
  }, [products]);

  // Infinite gentle horizontal drift for the 3 floating glass tags
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      tagRefs.current.forEach((tag, idx) => {
        if (!tag) return;
        gsap.to(tag, {
          x: idx % 2 === 0 ? 12 : -12,
          duration: 3.2 + idx * 0.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Scroll sentinel across 520vh + quickTo arch tilt & multi-speed tag scrub
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rotYTo = archRef.current
      ? gsap.quickTo(archRef.current, "rotationY", { duration: 0.45, ease: "power2.out" })
      : null;
    const rotXTo = archRef.current
      ? gsap.quickTo(archRef.current, "rotationX", { duration: 0.45, ease: "power2.out" })
      : null;

    const rafState = { id: 0 };

    const updateOnScroll = () => {
      rafState.id = 0;
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / total));

      const actFloat = progress * STORY_CHAPTERS.length * 0.999;
      const nextIndex = Math.min(
        STORY_CHAPTERS.length - 1,
        Math.floor(actFloat),
      );
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));

      if (!prefersReduced) {
        const localProgress = actFloat - Math.floor(actFloat);
        rotYTo?.((localProgress - 0.5) * 32);
        rotXTo?.(Math.sin(localProgress * Math.PI) * 5);

        const speeds = [-54, 42, -68];
        tagRefs.current.forEach((tag, idx) => {
          if (!tag) return;
          const speed = speeds[idx] || -40;
          gsap.set(tag, { y: progress * speed });
        });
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

  // Scene-transition choreography: split keyword chars flip, arch 3D rotate, info card lift
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        const chars = backdropRef.current.querySelectorAll(".fs-char");
        if (chars.length > 0) {
          gsap.fromTo(
            chars,
            { rotationX: -90, yPercent: 78, opacity: 0 },
            {
              rotationX: 0,
              yPercent: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.07,
              ease: "expo.out",
            },
          );
        }
      }

      if (archRef.current) {
        gsap.fromTo(
          archRef.current,
          { rotationY: -75, scale: 0.88 },
          {
            rotationY: 0,
            scale: 1,
            duration: 0.95,
            ease: "expo.out",
            transformPerspective: 1200,
          },
        );
      }

      if (infoCardRef.current) {
        gsap.fromTo(
          infoCardRef.current,
          { y: 34, rotationX: 16, opacity: 0 },
          {
            y: 0,
            rotationX: 0,
            opacity: 1,
            duration: 0.85,
            ease: "expo.out",
            transformPerspective: 900,
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIndex]);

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
      className="relative z-10 h-[520vh]"
    >
      <div
        className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden transition-colors duration-700"
        style={{
          backgroundColor: current.bg,
          color: current.isDark ? "#FAFAF8" : "#0A1A3C",
        }}
      >
        {/* Giant Anton split-character keyword behind the arch */}
        <div
          ref={backdropRef}
          aria-label={current.backdrop}
          className="font-display pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap uppercase leading-[0.84] select-none"
          style={{
            fontSize: "min(44vw, 56svh)",
            paddingTop: "0.1em",
            color: current.isDark
              ? "rgba(255, 91, 26, 0.1)"
              : "rgba(10, 26, 60, 0.055)",
          }}
        >
          {current.backdrop.split("").map((ch, idx) => (
            <span key={`${current.step}-${idx}`} className="fs-char-mask">
              <span className="fs-char">{ch}</span>
            </span>
          ))}
        </div>

        {/* 3 Floating Glass Tags moving at independent speeds */}
        {FLOATING_TAGS.map((tag, idx) => (
          <div
            key={tag.label}
            ref={(el) => {
              tagRefs.current[idx] = el;
            }}
            className={`pointer-events-none absolute z-20 items-center gap-2 rounded-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 ${tag.posClass} ${
              current.isDark ? "fs-glass-dark text-[#FAFAF8]" : "fs-glass text-[#0A1A3C]"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5B1A]" aria-hidden="true" />
            <span>{tag.label}</span>
          </div>
        ))}

        {/* Center Dome Arch Frame with Offset Orange Double Ring */}
        <div
          ref={archRef}
          className={`fs-arch relative z-10 aspect-[9/14] w-[min(68vw,325px)] bg-white transition-shadow duration-700 ${
            current.isDark ? "fs-arch-ring-glow" : "fs-arch-ring"
          }`}
          style={{ "--arch-gap-bg": current.bg }}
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
                  className="h-full w-full bg-white object-contain p-2"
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
            </div>
          ))}
        </div>

        {/* Bottom-left frosted glass info card */}
        <div
          ref={infoCardRef}
          className={`absolute bottom-5 left-4 right-14 z-20 max-w-sm p-5 transition-colors duration-500 sm:right-auto sm:bottom-9 sm:left-9 sm:p-6 ${
            current.isDark ? "fs-glass-dark text-[#FAFAF8]" : "fs-glass text-[#0A1A3C]"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF5B1A]">
              {current.step} / PHỐI ĐỒ
            </span>
            {current.price !== null && (
              <span className="font-mono text-xs font-bold text-[#FF5B1A] tabular-nums">
                {dinhDangTienVietNam(current.price)}
              </span>
            )}
          </div>

          <h3 className="font-display mt-2 uppercase leading-[1.02] text-2xl sm:text-[1.8rem]">
            {current.displayTitle}
          </h3>
          <p
            className={`mt-1.5 line-clamp-1 text-[13px] leading-relaxed ${
              current.isDark ? "text-[#FAFAF8]/78" : "text-[#0A1A3C]/72"
            }`}
          >
            {current.displaySubtitle}
          </p>

          {current.product && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {onQuickAdd && (
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={() => onQuickAdd(current.product)}
                  className="fs-pill-cta inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#FF5B1A] px-4 text-xs font-semibold text-[#FAFAF8] hover:bg-[#E0480C]"
                >
                  <ShoppingBag size={13} aria-hidden="true" />
                  <span>Thêm vào giỏ</span>
                </button>
              )}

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
                  {current.product.isFallback ? "Bộ sưu tập" : "Xem chi tiết"}
                </span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* Clickable vertical progress pills on right */}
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
                aria-label={`Chuyển tới cảnh ${slide.backdrop}`}
                onClick={() => jumpToStep(idx)}
                className="transition-all duration-300"
                style={{
                  width: 6,
                  height: active ? 28 : 8,
                  borderRadius: 999,
                  backgroundColor: active
                    ? "#FF5B1A"
                    : current.isDark
                      ? "rgba(250, 250, 248, 0.32)"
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
