import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SHOWCASE_FALLBACK_ITEMS } from "../../data/showcaseCatalog";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

gsap.registerPlugin(ScrollTrigger);

export default function Carousel360Stage({ products = [] }) {
  const sectionRef = useRef(null);
  const cylinderRef = useRef(null);
  const wordRef = useRef(null);

  const items = useMemo(() => {
    const source = products.length >= 4 ? products : SHOWCASE_FALLBACK_ITEMS;
    return source.slice(0, 4);
  }, [products]);

  useEffect(() => {
    const section = sectionRef.current;
    const cylinder = cylinderRef.current;
    const word = wordRef.current;
    if (!section || !cylinder || !word) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=2200",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      tl.fromTo(
        cylinder,
        { rotationY: 0, rotationX: -8 },
        { rotationY: -360, rotationX: -8, ease: "none" },
        0,
      ).fromTo(
        word,
        { scale: 0.74 },
        { scale: 1.24, ease: "none" },
        0,
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="carousel-360"
      ref={sectionRef}
      aria-label="Vòng xoay trình diễn 360 độ"
      className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-[#FAFAF8] px-6 py-20 text-[#0A1A3C]"
      style={{ "--cyl-z": "clamp(195px, 24vw, 355px)" }}
    >
      {/* Giant Faint Outlined 360° Backdrop */}
      <span
        ref={wordRef}
        aria-hidden="true"
        className="fs-stroke-text font-display pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 uppercase leading-[0.84] opacity-[0.075] select-none"
        style={{ fontSize: "clamp(8rem, 30vw, 28rem)", paddingTop: "0.08em" }}
      >
        360°
      </span>

      <div className="relative z-10 mb-8 text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FF5B1A]">
          XOAY TOÀN CẢNH · CUỘN ĐỂ QUAN SÁT
        </p>
        <h2
          className="font-display mt-2 uppercase leading-[0.9] text-[#0A1A3C]"
          style={{ fontSize: "clamp(2.4rem, 5.2vw, 4.4rem)", paddingTop: "0.06em" }}
        >
          VÒNG XOAY 360°
        </h2>
      </div>

      {/* 3D Cylinder Stage */}
      <div className="fs-360-scene relative z-10 flex h-[390px] w-full max-w-4xl items-center justify-center sm:h-[440px]">
        <div
          ref={cylinderRef}
          className="fs-360-cylinder relative h-[340px] w-[230px] sm:h-[385px] sm:w-[260px]"
        >
          {items.map((item, idx) => {
            const imgUrl = layAnh2DChinh(item);
            const detailLink = item.isFallback
              ? "/san-pham"
              : `/san-pham/${item.slug}`;

            return (
              <Link
                key={item.id || idx}
                to={detailLink}
                className="fs-360-face group absolute inset-0 flex flex-col items-center justify-between"
                style={{
                  transform: `rotateY(${idx * 90}deg) translateZ(var(--cyl-z))`,
                }}
              >
                <div
                  className="fs-arch fs-arch-ring relative aspect-[9/13] w-full bg-white transition-transform duration-300 group-hover:scale-[1.03]"
                  style={{ "--arch-gap-bg": "#FAFAF8" }}
                >
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={item.ten}
                      className="h-full w-full bg-white object-contain p-2"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0A1A3C] to-[#1C3468] p-5 text-center text-[#FAFAF8]">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FF5B1A]">
                        LOOK 0{idx + 1}
                      </span>
                      <p className="font-display mt-3 text-2xl uppercase leading-tight">
                        {item.ten}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4 text-center">
                  <p className="font-display uppercase leading-none text-lg text-[#0A1A3C] group-hover:text-[#FF5B1A] sm:text-xl">
                    {item.ten}
                  </p>
                  <p className="mt-1 font-mono text-xs font-bold text-[#FF5B1A] tabular-nums">
                    {item.giaThapNhat != null
                      ? dinhDangTienVietNam(item.giaThapNhat)
                      : "Liên hệ"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
