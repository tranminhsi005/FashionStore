import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

gsap.registerPlugin(ScrollTrigger);

const STORY_CHAPTERS = [
  {
    step: "01",
    backdrop: "GU",
    title: "Set Sáng Be",
    subtitle: "Sơ mi oversize kẻ sọc, áo hai dây, chân váy xếp ly.",
    bg: "#FAFAF8",
    imgBg: "#FFFFFF",
    isDark: false,
  },
  {
    step: "02",
    backdrop: "CHẤT",
    title: "Set Ngọt Ngào",
    subtitle: "Cardigan mỏng nhẹ, áo gân ôm dáng, quần cargo ống rộng.",
    bg: "#FAFAF8",
    imgBg: "#EAEAE6",
    isDark: false,
  },
  {
    step: "03",
    backdrop: "SẮC",
    title: "Set Kẻ Navy",
    subtitle: "Áo len kẻ ngang trễ vai, jeans ống rộng, túi tote.",
    bg: "#0A1A3C",
    imgBg: "#FFFFFF",
    isDark: true,
  },
  {
    step: "04",
    backdrop: "FASHION",
    title: "Set Đêm Xám",
    subtitle: "Áo gân cổ rộng màu kem, jeans đen wash ống suông.",
    bg: "#060F26",
    imgBg: "#FFFFFF",
    isDark: true,
  },
];

export default function StoryLookbook({
  products = [],
  onQuickAdd,
  onQuickBuy,
}) {
  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const innerRef = useRef(null);
  const wordRef = useRef(null);
  const infoRef = useRef(null);
  const ft1Ref = useRef(null);
  const ft2Ref = useRef(null);
  const ft3Ref = useRef(null);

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
        price: product?.giaThapNhat ?? null,
      };
    });
  }, [products]);

  // Continuous infinite horizontal float on .ft tags + scrubbed vertical drift
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const floatEls = [ft1Ref.current, ft2Ref.current, ft3Ref.current].filter(Boolean);
      if (floatEls.length > 0) {
        gsap.to(floatEls, {
          x: "+=14",
          duration: 2.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          stagger: 0.5,
        });
      }

      const fl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });
      if (ft1Ref.current) fl.to(ft1Ref.current, { y: -85, rotation: -6, ease: "none" }, 0);
      if (ft2Ref.current) fl.to(ft2Ref.current, { y: 95, rotation: 6, ease: "none" }, 0);
      if (ft3Ref.current) fl.to(ft3Ref.current, { y: -75, rotation: 4, ease: "none" }, 0);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Sentinel progress across 520vh + quickTo continuous 3D tilt of center frame
  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (frame) {
      gsap.set(frame, { transformPerspective: 1200 });
    }
    const qy = frame ? gsap.quickTo(frame, "rotationY", { duration: 0.8, ease: "power3" }) : null;
    const qx = frame ? gsap.quickTo(frame, "rotationX", { duration: 0.8, ease: "power3" }) : null;

    const rafState = { id: 0, inView: true };

    const updateOnScroll = () => {
      rafState.id = 0;
      if (!rafState.inView) return;
      const r = section.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(0.999, Math.max(0, -r.top / span));
      const nextIndex = Math.min(STORY_CHAPTERS.length - 1, Math.floor(p * 4));
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));

      if (!prefersReduced && qy && qx) {
        const q = p * 4;
        const l = q - Math.min(3, Math.floor(q));
        qy((l - 0.5) * 36);
        qx(Math.sin(l * Math.PI) * -7);
      }
    };

    const schedule = () => {
      if (!rafState.inView) return;
      if (!rafState.id) rafState.id = requestAnimationFrame(updateOnScroll);
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              rafState.inView = Boolean(entries[0]?.isIntersecting);
              if (rafState.inView) schedule();
            },
            { rootMargin: "150px 0px" },
          )
        : null;
    if (observer) {
      observer.observe(section);
    }

    updateOnScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafState.id) cancelAnimationFrame(rafState.id);
    };
  }, []);

  // Scene-transition choreography: split backdrop chars + inner arch flip + info card flip
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      if (wordRef.current) {
        const chars = wordRef.current.querySelectorAll(".fs-char");
        if (chars.length > 0) {
          gsap.fromTo(
            chars,
            {
              rotationX: -110,
              yPercent: 70,
              opacity: 0,
              transformOrigin: "50% 100%",
              transformPerspective: 800,
            },
            {
              rotationX: 0,
              yPercent: 0,
              opacity: 1,
              duration: 1.1,
              stagger: 0.07,
              ease: "expo.out",
              overwrite: true,
            },
          );
        }
      }

      if (innerRef.current) {
        gsap.fromTo(
          innerRef.current,
          { rotationY: -80, scale: 0.88, transformPerspective: 1000 },
          { rotationY: 0, scale: 1, duration: 1.1, ease: "expo.out" },
        );
      }

      if (infoRef.current) {
        gsap.fromTo(
          infoRef.current,
          { y: 40, rotationX: -30, transformPerspective: 800, opacity: 0 },
          { y: 0, rotationX: 0, opacity: 1, duration: 0.9, ease: "expo.out" },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIndex]);

  function jumpToStep(index) {
    const section = sectionRef.current;
    if (!section) return;
    const top = window.scrollY + section.getBoundingClientRect().top;
    const span = Math.max(1, section.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + (index / 4 + 0.01) * span,
      behavior: "smooth",
    });
  }

  const current = slides[activeIndex] || slides[0];

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Phối đồ theo dịp"
      className="relative z-10 h-[520vh]"
    >
      <div
        data-i={activeIndex}
        className="sticky top-0 h-svh overflow-hidden transition-colors duration-700"
        style={{
          perspective: "1400px",
          backgroundColor: current.bg,
          color: current.isDark ? "#FFFFFF" : "#0A1A3C",
        }}
      >
        {/* 3 Floating Glass Tags */}
        <span
          ref={ft1Ref}
          className={`pointer-events-none absolute top-[24%] left-[3vw] z-[3] rounded-[22px] border px-4.5 py-2.5 text-sm font-medium backdrop-blur-[18px] backdrop-saturate-150 transition-colors duration-500 sm:top-[27%] sm:left-[7vw] ${
            current.isDark
              ? "border-white/35 bg-white/10 shadow-[0_0_24px_rgba(255,91,26,0.25)]"
              : "border-[#0A1A3C]/16 bg-white/55"
          }`}
        >
          Mới 2026
        </span>

        <span
          ref={ft2Ref}
          className={`pointer-events-none absolute top-[62%] right-[3vw] z-[3] rounded-[22px] border px-4.5 py-2.5 text-sm font-medium backdrop-blur-[18px] backdrop-saturate-150 transition-colors duration-500 sm:top-[24%] sm:right-[8vw] ${
            current.isDark
              ? "border-white/35 bg-white/10 shadow-[0_0_24px_rgba(255,91,26,0.25)]"
              : "border-[#0A1A3C]/16 bg-white/55"
          }`}
        >
          Size S đến XL
        </span>

        <span
          ref={ft3Ref}
          className={`pointer-events-none absolute right-[9vw] bottom-[17%] z-[3] hidden rounded-[22px] border px-4.5 py-2.5 text-sm font-medium backdrop-blur-[18px] backdrop-saturate-150 transition-colors duration-500 md:inline-block ${
            current.isDark
              ? "border-white/35 bg-white/10 shadow-[0_0_24px_rgba(255,91,26,0.25)]"
              : "border-[#0A1A3C]/16 bg-white/55"
          }`}
        >
          Đổi trả 30 ngày
        </span>

        {/* Top-left hint */}
        <p className="pointer-events-none absolute top-[92px] left-[4vw] z-10 text-sm opacity-70">
          Cuộn xuống để đổi set
        </p>

        {/* Giant Full-Color Anton Backdrop Word behind arch */}
        <div
          ref={wordRef}
          aria-label={current.backdrop}
          className="font-display pointer-events-none absolute inset-0 z-0 grid place-items-center whitespace-nowrap uppercase leading-none select-none"
          style={{
            fontSize:
              current.backdrop.length >= 6
                ? "min(28vw, 44svh)"
                : "min(46vw, 60svh)",
            paddingTop: "0.06em",
          }}
        >
          <span>
            {current.backdrop.split("").map((ch, idx) => (
              <span key={`${current.step}-${idx}`} className="fs-char-mask">
                <span className="fs-char">{ch}</span>
              </span>
            ))}
          </span>
        </div>

        {/* Center Arch Frame */}
        <div
          ref={frameRef}
          className="fs-story-frame absolute top-1/2 left-1/2 z-[2] aspect-[9/14] max-w-[74vw]"
          style={{
            height: "min(72svh, 150vw)",
            transform: "translate(-50%, -50%)",
          }}
        >
          <div
            ref={innerRef}
            className="absolute inset-0 overflow-hidden rounded-[inherit]"
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.step}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === activeIndex ? "opacity-100" : "opacity-0"
                }`}
                style={{ background: slide.imgBg }}
              >
                {slide.imageUrl ? (
                  <img
                    src={slide.imageUrl}
                    alt={slide.displayTitle}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0A1A3C] to-[#1D356B] p-6 text-center text-[#FAFAF8]">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#FF5B1A] uppercase">
                      LOOK {slide.step}
                    </span>
                    <p className="font-display mt-3 text-4xl uppercase leading-none">
                      {slide.displayTitle}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom-left Glass Info Card */}
        <div
          ref={infoRef}
          className={`absolute left-[4vw] z-10 w-[min(340px,92vw)] rounded-[22px] border p-5 backdrop-blur-[18px] backdrop-saturate-150 transition-colors duration-500 ${
            current.isDark
              ? "border-white/30 bg-white/10 text-white"
              : "border-[#0A1A3C]/16 bg-white/50 text-[#0A1A3C]"
          }`}
          style={{ bottom: "calc(4svh + env(safe-area-inset-bottom, 0px))" }}
        >
          <Link
            to={
              current.product && !current.product.isFallback
                ? `/san-pham/${current.product.slug}`
                : "/san-pham"
            }
            className="block hover:text-[#FF5B1A]"
          >
            <h3 className="font-display text-[28px] leading-[1.1] tracking-[0.02em] uppercase">
              {current.displayTitle}
            </h3>
          </Link>
          <p className="mt-1.5 mb-3.5 line-clamp-2 text-sm opacity-85">
            {current.displaySubtitle}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <strong className="text-[17px] tabular-nums">
              {current.price !== null
                ? dinhDangTienVietNam(current.price)
                : "Liên hệ"}
            </strong>
            <div className="flex items-center gap-1.5">
              {onQuickAdd && (
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={(e) =>
                    onQuickAdd(current.product || current, e.currentTarget)
                  }
                  className={`rounded-pill px-3.5 py-2 text-xs font-bold transition-colors ${
                    current.isDark
                      ? "border border-white/30 bg-white/12 text-white hover:bg-white/22"
                      : "bg-[#0A1A3C] text-white hover:bg-[#060F26]"
                  }`}
                >
                  Thêm giỏ
                </button>
              )}
              {onQuickBuy && (
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={() => onQuickBuy(current.product || current)}
                  className="rounded-pill bg-[#FF5B1A] px-3.5 py-2 text-xs font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#E0480C]"
                >
                  Mua ngay
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Vertical Dots */}
        <div
          className="absolute top-1/2 right-[3vw] z-10 flex -translate-y-1/2 flex-col gap-3"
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
                aria-label={`Set ${slide.backdrop}`}
                onClick={() => jumpToStep(idx)}
                className="w-2.5 rounded-pill transition-all duration-400"
                style={{
                  height: active ? 34 : 10,
                  backgroundColor: active ? "#FF5B1A" : "currentColor",
                  opacity: active ? 1 : 0.3,
                  boxShadow:
                    active && current.isDark ? "0 0 14px #FF5B1A" : "none",
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
