import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import StoryLookbook from "../../components/home/StoryLookbook";
import StudioRunway3D from "../../components/home/StudioRunway3D";
import AddToCartModal from "../../components/products/AddToCartModal";
import { GlassToast } from "../../components/ui";
import { SHOWCASE_FALLBACK_ITEMS } from "../../data/showcaseCatalog";
import {
  layChiTietSanPham,
  layDanhSachSanPham,
} from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { triggerFlyToCart } from "../../utils/flyToCart";
import { layAnh2DChinh, tachMediaSanPham } from "../../utils/mediaType";

gsap.registerPlugin(ScrollTrigger);

function formatCompactPrice(gia) {
  if (gia === null || gia === undefined) return "Liên hệ";
  return dinhDangTienVietNam(gia);
}

function SplitTextChars({ text, className = "" }) {
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">
        {text.split("").map((ch, idx) =>
          ch === " " ? (
            <i key={`${text}-sp-${idx}`} className="inline-block w-[0.22em] not-italic">
              {" "}
            </i>
          ) : (
            <i
              key={`${text}-ch-${idx}`}
              className="ch inline-block not-italic will-change-transform"
            >
              {ch}
            </i>
          ),
        )}
      </span>
    </span>
  );
}

function HomePage() {
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroArchRef = useRef(null);
  const heroFooterRef = useRef(null);
  const marqueeRef = useRef(null);
  const marqueeInnerRef = useRef(null);

  // Lower-stage seamless curtain & choreography refs
  const shopSectionRef = useRef(null);
  const shopCurtainRef = useRef(null);
  const shopBlobOrangeRef = useRef(null);
  const shopBlobCobaltRef = useRef(null);
  const shopLine1Ref = useRef(null);
  const shopLine2Ref = useRef(null);
  const shopRuleRef = useRef(null);
  const shopGridRef = useRef(null);
  const shopCtaRef = useRef(null);

  const [sanPhams, setSanPhams] = useState([]);
  const [sanPhams3D, setSanPhams3D] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangTai3D, setDangTai3D] = useState(true);
  const [modalProduct, setModalProduct] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [addedIds, setAddedIds] = useState(() => ({}));

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      layDanhSachSanPham({
        trang: 1,
        kichThuocTrang: 12,
        sapXep: "moi-nhat",
      }),
      layDanhSachSanPham({
        trang: 1,
        kichThuocTrang: 8,
        coMoHinh3D: true,
        sapXep: "moi-nhat",
      }),
    ])
      .then(async ([listRes, list3DRes]) => {
        if (!active) return;

        const items2D =
          listRes.status === "fulfilled" ? listRes.value?.items || [] : [];
        const items3DRaw =
          list3DRes.status === "fulfilled"
            ? list3DRes.value?.items || []
            : items2D.filter((i) => i.coMoHinh3D);

        setSanPhams(items2D);
        setDangTai(false);

        if (items3DRaw.length > 0) {
          const top5 = items3DRaw.slice(0, 5);
          const resolved3D = await Promise.all(
            top5.map(async (item) => {
              if (item.duongDanMoHinh3D) return item;
              try {
                const detail = await layChiTietSanPham(item.slug);
                const { danhSachMoHinh3D } = tachMediaSanPham(
                  detail?.anhSanPhams || [],
                );
                const modelUrl = danhSachMoHinh3D[0]?.duongDanAnh || "";
                return modelUrl
                  ? { ...item, duongDanMoHinh3D: modelUrl, coMoHinh3D: true }
                  : item;
              } catch {
                return item;
              }
            }),
          );
          if (active) {
            setSanPhams3D(resolved3D.filter((i) => Boolean(i.duongDanMoHinh3D)));
            setDangTai3D(false);
          }
        } else if (active) {
          setDangTai3D(false);
        }
      })
      .catch(() => {
        if (active) {
          setDangTai(false);
          setDangTai3D(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const collectionItems = useMemo(() => {
    if (sanPhams.length > 0) {
      return sanPhams.slice(0, 4);
    }
    return SHOWCASE_FALLBACK_ITEMS.slice(0, 4);
  }, [sanPhams]);

  const heroImageUrl = useMemo(() => {
    for (const item of sanPhams) {
      const img = layAnh2DChinh(item);
      if (img) return img;
    }
    return "";
  }, [sanPhams]);

  // Core GSAP + ScrollTrigger Choreography (Hero + Marquee)
  useEffect(() => {
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rm) return undefined;

    const ctx = gsap.context(() => {
      // Hero Intro: split char flip + arch reveal + footer row slide-up
      if (heroTitleRef.current && heroArchRef.current && heroFooterRef.current) {
        const heroChars = heroTitleRef.current.querySelectorAll(".ch");
        gsap.set(heroChars, {
          yPercent: 110,
          rotationX: -90,
          transformOrigin: "50% 100%",
          transformPerspective: 700,
        });
        gsap.set(heroArchRef.current, {
          scale: 0.6,
          opacity: 0,
          rotationY: 40,
          transformPerspective: 900,
        });

        const introTl = gsap.timeline({ delay: 0.15 });
        introTl
          .to(heroChars, {
            yPercent: 0,
            rotationX: 0,
            duration: 1.2,
            stagger: 0.06,
            ease: "expo.out",
          })
          .to(
            heroArchRef.current,
            {
              scale: 1,
              opacity: 1,
              rotationY: 0,
              duration: 1.2,
              ease: "expo.out",
            },
            "<0.25",
          )
          .from(
            heroFooterRef.current.children,
            {
              y: 40,
              opacity: 0,
              stagger: 0.1,
              duration: 0.9,
              ease: "power3.out",
            },
            "-=0.8",
          );
      }

      // Outlined Marquee + velocity timeScale + ticker damped skewX
      let tickerFn = null;
      if (marqueeInnerRef.current && marqueeRef.current) {
        const mqTween = gsap.to(marqueeInnerRef.current, {
          xPercent: -50,
          duration: 24,
          ease: "none",
          repeat: -1,
        });
        const state = { sk: 0 };

        ScrollTrigger.create({
          trigger: marqueeRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (s) => {
            const v = s.getVelocity();
            state.sk = Math.max(-14, Math.min(14, v / -120));
            mqTween.timeScale(1 + v / -250);
          },
        });

        tickerFn = () => {
          state.sk *= 0.92;
          mqTween.timeScale(mqTween.timeScale() + (1 - mqTween.timeScale()) * 0.08);
          if (marqueeInnerRef.current) {
            gsap.set(marqueeInnerRef.current, { skewX: state.sk });
          }
        };
        gsap.ticker.add(tickerFn);
      }

      return () => {
        if (tickerFn) gsap.ticker.remove(tickerFn);
      };
    }, pageRef);

    // Hero mouse 3D tilt + counter-parallax on arch
    const hero = heroRef.current;
    const onHeroMove = (e) => {
      if (window.innerWidth < 768) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      if (heroTitleRef.current) {
        gsap.to(heroTitleRef.current, {
          rotationY: x * 8,
          rotationX: -y * 6,
          transformPerspective: 1200,
          duration: 0.8,
        });
      }
      if (heroArchRef.current) {
        gsap.to(heroArchRef.current, {
          x: x * -40,
          y: y * -30,
          duration: 0.8,
        });
      }
    };

    hero?.addEventListener("pointermove", onHeroMove);

    const rafRefresh = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafRefresh);
      hero?.removeEventListener("pointermove", onHeroMove);
      ctx.revert();
    };
  }, []);

  // Seamless Curtain Stage Below #studio (#shop): First -> Mid-Parallax -> Last Scrubbed Finale
  useEffect(() => {
    if (dangTai) return undefined;
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) return undefined;

    const ctx = gsap.context(() => {
      const sec = shopSectionRef.current;
      const curtain = shopCurtainRef.current;

      // 1. Curtain smooth GPU expand on enter + contract on exit
      if (sec && curtain) {
        const curtainTl = gsap.timeline({
          scrollTrigger: {
            trigger: sec,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
          },
        });

        curtainTl
          .fromTo(
            curtain,
            { scale: 0.94, opacity: 0.72 },
            { scale: 1, opacity: 1, duration: 0.16, ease: "power2.out" },
          )
          .to(curtain, { scale: 1, opacity: 1, duration: 0.68 })
          .to(curtain, {
            scale: 0.95,
            opacity: 0.88,
            duration: 0.16,
            ease: "power2.in",
          });
      }

      // 2. Ambient counter-drifting Navy Cobalt & Neon Orange blurs inside Dark Curtain
      if (sec && shopBlobOrangeRef.current && shopBlobCobaltRef.current) {
        gsap.fromTo(
          shopBlobOrangeRef.current,
          { xPercent: -12, yPercent: -16 },
          {
            xPercent: 18,
            yPercent: 26,
            ease: "none",
            scrollTrigger: {
              trigger: sec,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
        gsap.fromTo(
          shopBlobCobaltRef.current,
          { xPercent: 14, yPercent: 18 },
          {
            xPercent: -18,
            yPercent: -24,
            ease: "none",
            scrollTrigger: {
              trigger: sec,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
      }

      // 3. Counter-Sliding Oversized Split Title + Expanding Orange Hairline Rule
      if (shopLine1Ref.current && shopLine2Ref.current && sec) {
        const headTl = gsap.timeline({
          scrollTrigger: {
            trigger: shopLine1Ref.current,
            start: "top 95%",
            end: "bottom -25%",
            scrub: 0.35,
          },
        });

        headTl
          .fromTo(
            shopLine1Ref.current,
            { xPercent: -7, opacity: 0.2 },
            { xPercent: 0, opacity: 1, duration: 0.22, ease: "power2.out" },
            0,
          )
          .fromTo(
            shopLine2Ref.current,
            { xPercent: 7, opacity: 0.2 },
            { xPercent: 0, opacity: 1, duration: 0.22, ease: "power2.out" },
            0,
          )
          .to([shopLine1Ref.current, shopLine2Ref.current], {
            opacity: 1,
            duration: 0.54,
          })
          .to(
            shopLine1Ref.current,
            { xPercent: 4, opacity: 0.3, duration: 0.24, ease: "power2.in" },
            0.76,
          )
          .to(
            shopLine2Ref.current,
            { xPercent: -4, opacity: 0.3, duration: 0.24, ease: "power2.in" },
            0.76,
          );
      }

      if (shopRuleRef.current) {
        gsap.fromTo(
          shopRuleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: shopRuleRef.current,
              start: "top 92%",
              end: "top 45%",
              scrub: 0.35,
            },
          },
        );
      }

      // 4. Staggered 3D Perspective Frosted Arch Cards (First -> Mid Parallax -> Last Exit)
      if (shopGridRef.current) {
        const cards = shopGridRef.current.querySelectorAll(".fs-shop-card");
        cards.forEach((card, idx) => {
          const delayShift = idx * 0.025;
          const enterRotY = idx % 2 === 0 ? -9 : 9;
          const midDriftY = idx % 2 === 0 ? -12 : 14;

          const cardTl = gsap.timeline({
            scrollTrigger: {
              trigger: shopGridRef.current,
              start: "top 95%",
              end: "bottom -25%",
              scrub: 0.35,
            },
          });

          cardTl
            .fromTo(
              card,
              {
                y: 82,
                rotationY: enterRotY,
                rotationX: 12,
                scale: 0.93,
                opacity: 0,
                transformPerspective: 1100,
              },
              {
                y: 0,
                rotationY: 0,
                rotationX: 0,
                scale: 1,
                opacity: 1,
                duration: 0.18,
                ease: "power2.out",
              },
              delayShift,
            )
            .to(card, {
              y: midDriftY,
              scale: 1,
              opacity: 1,
              duration: 0.62 - delayShift,
              ease: "none",
            })
            .to(card, {
              y: -36,
              scale: 0.96,
              opacity: 0.34,
              duration: 0.2,
              ease: "power2.in",
            });
        });
      }

      // 5. Closing CTA Ribbon bridging gracefully into Footer
      if (shopCtaRef.current) {
        const ctaTl = gsap.timeline({
          scrollTrigger: {
            trigger: shopCtaRef.current,
            start: "top 96%",
            end: "bottom 5%",
            scrub: 0.35,
          },
        });
        ctaTl
          .fromTo(
            shopCtaRef.current,
            { y: 42, scale: 0.96, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 0.25, ease: "power2.out" },
          )
          .to(shopCtaRef.current, { y: 0, scale: 1, opacity: 1, duration: 0.55 })
          .to(shopCtaRef.current, {
            y: -18,
            scale: 0.98,
            opacity: 0.45,
            duration: 0.2,
            ease: "power2.in",
          });
      }
    }, pageRef);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [dangTai, collectionItems.length]);

  function handleTiltMove(e, maxDeg) {
    if (window.innerWidth < 768) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    gsap.to(e.currentTarget, {
      rotationY: (x - 0.5) * maxDeg,
      rotationX: (0.5 - y) * maxDeg,
      transformPerspective: 800,
      duration: 0.4,
    });
  }

  function handleTiltLeave(e) {
    gsap.to(e.currentTarget, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.9,
      ease: "elastic.out(1, 0.5)",
    });
  }

  function handleQuickAdd(item, sourceEl = null) {
    if (!item) return;
    if (item.isFallback || !item.slug) {
      triggerFlyToCart({
        imageUrl: layAnh2DChinh(item),
        sourceEl,
        label: item.ten,
      });
      setAddedIds((prev) => ({ ...prev, [item.id || item.ten]: true }));
      setToastMsg(`Đã thêm ${item.ten} vào giỏ`);
      return;
    }
    setModalProduct(item);
  }

  return (
    <div ref={pageRef} className="bg-[#FAFAF8] text-[#0A1A3C]">
      {/* 1. HERO */}
      <header
        ref={heroRef}
        className="flex min-h-svh flex-col justify-end overflow-x-clip px-[4vw] pt-[92px] pb-[3.8vw]"
      >
        <h1
          ref={heroTitleRef}
          className="font-display uppercase tracking-[-0.01em] text-[#0A1A3C] select-none"
          style={{
            fontSize: "clamp(3.8rem, min(22vw, 25svh), 26vw)",
            lineHeight: 0.86,
          }}
        >
          <span className="block overflow-hidden pt-[0.05em]">
            <SplitTextChars text="Fashion" />
          </span>
          <span className="flex items-end gap-[3vw] overflow-hidden pt-[0.05em]">
            <SplitTextChars text="Store" />
            <span
              ref={heroArchRef}
              className="fs-arch mb-[0.9vw] aspect-[3/4] w-[min(17vw,20svh)] max-w-[240px] min-w-[92px] shrink-0 bg-white"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(10,26,60,0.1), 0 0 0 8px #FAFAF8, 0 0 0 10px #FF5B1A",
              }}
            >
              {heroImageUrl ? (
                <img
                  src={heroImageUrl}
                  alt="Thiết kế tiêu biểu Fashion Store"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0A1A3C] to-[#2E54B8] text-[0.16em] font-semibold tracking-widest text-[#FAFAF8]">
                  SS26
                </span>
              )}
            </span>
          </span>
        </h1>

        <div
          ref={heroFooterRef}
          className="mt-[24px] flex flex-wrap items-center justify-between gap-5"
        >
          <p className="max-w-[36ch] text-[clamp(15px,1.4vw,19px)] leading-[1.55] text-[#0A1A3C]">
            Bốn set phối sẵn cho mùa mới. Chọn một set, mặc ra đường ngay.
          </p>
          <a
            href="#story"
            data-magnetic="true"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("story")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="fs-pill-cta inline-block rounded-pill bg-[#FF5B1A] px-[26px] py-[14px] font-bold text-white"
          >
            Cuộn để xem
          </a>
        </div>
      </header>

      {/* 2. SCROLLYTELLING "PHỐI ĐỒ" */}
      <StoryLookbook products={sanPhams} onQuickAdd={handleQuickAdd} />

      {/* 3. OUTLINED VELOCITY MARQUEE */}
      <div
        ref={marqueeRef}
        aria-hidden="true"
        className="overflow-hidden bg-[#FAFAF8] pt-[5vw] pb-[2vw] whitespace-nowrap"
      >
        <div
          ref={marqueeInnerRef}
          className="fs-stroke-text font-display inline-block uppercase leading-none will-change-transform"
          style={{
            fontSize: "15vw",
            paddingTop: "0.06em",
          }}
        >
          {[0, 1, 2, 3].map((rep) => (
            <span key={rep} className="inline-block">
              MẶC ĐẸP <i className="not-italic text-[#FF5B1A] [-webkit-text-stroke:0]">●</i>{" "}
              MỖI NGÀY <i className="not-italic text-[#FF5B1A] [-webkit-text-stroke:0]">●</i>{" "}
            </span>
          ))}
        </div>
      </div>

      {/* 4. 3D INTERACTIVE RUNWAY STUDIO */}
      <StudioRunway3D
        products={sanPhams3D}
        isLoadingProducts={dangTai3D}
        onQuickAdd={handleQuickAdd}
      />

      {/* 5. SEAMLESS DARK ATELIER CURTAIN & BỘ SƯU TẬP (#shop) */}
      <section
        id="shop"
        ref={shopSectionRef}
        className="relative z-10 bg-[#FAFAF8] px-0 py-[2vw] sm:px-[1.5vw]"
      >
        <div
          ref={shopCurtainRef}
          className="relative overflow-hidden rounded-[28px] bg-[#060F26] px-[5vw] py-[7vw] text-[#FAFAF8] shadow-[0_32px_90px_-24px_rgba(6,15,38,0.5)] will-change-transform sm:rounded-[40px] sm:px-[4vw] sm:py-[6.5vw]"
        >
          {/* Ambient drifting blobs */}
          <div
            ref={shopBlobOrangeRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-[10vw] -right-[8vw] aspect-square w-[42vw] rounded-full bg-[#FF5B1A] opacity-28 blur-[110px] will-change-transform"
          />
          <div
            ref={shopBlobCobaltRef}
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[12vw] -left-[10vw] aspect-square w-[48vw] rounded-full bg-[#2E54B8] opacity-35 blur-[110px] will-change-transform"
          />

          {/* Counter-sliding Oversized Split Heading */}
          <div className="relative z-10">
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FF5B1A]">
              ATELIER SELECTION // SS26
            </p>
            <h2
              className="font-display overflow-hidden uppercase leading-[1.06] select-none"
              style={{
                fontSize: "clamp(3.2rem, 12.2vw, 13.5vw)",
                paddingTop: "0.08em",
              }}
            >
              <span
                ref={shopLine1Ref}
                className="block text-[#FAFAF8] will-change-transform"
              >
                BỘ SƯU
              </span>
              <span
                ref={shopLine2Ref}
                className="mt-1.5 block pt-[0.06em] will-change-transform"
                style={{
                  color: "transparent",
                  WebkitTextStroke: "2px #FF5B1A",
                  textShadow: "0 0 36px rgba(255, 91, 26, 0.28)",
                }}
              >
                TẬP MỚI
              </span>
            </h2>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[40ch] text-sm leading-relaxed text-[#FAFAF8]/78 sm:text-[15px]">
                Những thiết kế chủ lực được tuyển chọn kỹ lưỡng từ chất liệu đến phom dáng — sẵn sàng lên đồ mỗi ngày.
              </p>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#FAFAF8]/55">
                0{collectionItems.length} THIẾT KẾ CHỌN LỌC
              </span>
            </div>

            <div
              ref={shopRuleRef}
              className="mt-6 h-[2px] w-full origin-left bg-gradient-to-r from-[#FF5B1A] via-[#FF5B1A]/60 to-transparent will-change-transform"
            />
          </div>

          {/* Staggered Frosted-Glass Arch Product Grid */}
          {dangTai && sanPhams.length === 0 ? (
            <div
              className="relative z-10 mt-12 grid gap-[26px]"
              style={{
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
              }}
            >
              {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className={slot % 2 === 1 ? "md:mt-10" : ""}>
                  <div className="fs-arch fs-shimmer aspect-[3/4] w-full bg-white/10" />
                  <div className="mt-4 h-7 w-3/4 rounded-md bg-white/10" />
                  <div className="mt-2 h-4 w-full rounded-md bg-white/10" />
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={shopGridRef}
              className="relative z-10 mt-12 grid gap-[26px]"
              style={{
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
              }}
            >
              {collectionItems.map((item, idx) => {
                const imgUrl = layAnh2DChinh(item);
                const detailLink = item.isFallback
                  ? "/san-pham"
                  : `/san-pham/${item.slug}`;
                const isAdded = Boolean(addedIds[item.id || item.ten]);

                return (
                  <article
                    key={item.id || idx}
                    className={`fs-shop-card group flex flex-col rounded-[26px] border border-white/14 bg-white/[0.06] p-3.5 backdrop-blur-md transition-colors duration-300 will-change-transform hover:border-[#FF5B1A]/60 hover:bg-white/[0.09] ${
                      idx % 2 === 1 ? "md:mt-10" : ""
                    }`}
                  >
                    <Link
                      to={detailLink}
                      onPointerMove={(e) => handleTiltMove(e, 20)}
                      onPointerLeave={handleTiltLeave}
                      className="fs-arch relative block aspect-[3/4] bg-white shadow-[0_0_0_1px_rgba(255,255,255,0.2)] transition-shadow duration-300 group-hover:shadow-[0_0_0_2px_#FF5B1A,0_0_30px_rgba(255,91,26,0.34)]"
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.ten}
                          loading="lazy"
                          className="h-full w-full bg-white object-contain p-1.5 transition-transform duration-600 group-hover:scale-[1.06]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0A1A3C] to-[#1D356B] p-6 text-center text-[#FAFAF8]">
                          <span className="font-mono text-[10px] tracking-[0.2em] text-[#FF5B1A] uppercase">
                            {item.tenDanhMuc || "SS26 ARCH"}
                          </span>
                          <p className="font-display mt-3 text-3xl uppercase leading-none">
                            {item.ten}
                          </p>
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between px-1.5 pt-4 pb-1">
                      <div>
                        <Link to={detailLink}>
                          <h3 className="font-display text-[28px] leading-[1.08] tracking-[0.02em] uppercase text-[#FAFAF8] transition-colors group-hover:text-[#FF5B1A]">
                            {item.ten}
                          </h3>
                        </Link>
                        <p className="mt-1.5 line-clamp-2 min-h-[2.9em] text-[13.5px] leading-relaxed text-[#FAFAF8]/72">
                          {item.moTaNgan ||
                            "Thiết kế chuẩn phom đương đại, chất liệu thoáng nhẹ mặc đẹp mỗi ngày."}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <strong className="font-mono text-base font-bold text-[#FF5B1A] tabular-nums">
                          {formatCompactPrice(item.giaThapNhat)}
                        </strong>
                        <button
                          type="button"
                          data-magnetic="true"
                          onClick={(e) => handleQuickAdd(item, e.currentTarget)}
                          className={`rounded-pill px-4 py-2 text-xs font-bold text-white transition-colors ${
                            isAdded
                              ? "bg-[#FF5B1A]"
                              : "bg-[#0A1A3C] ring-1 ring-white/25 hover:bg-[#FF5B1A] hover:ring-[#FF5B1A]"
                          }`}
                        >
                          {isAdded ? "Đã thêm" : "Thêm vào giỏ"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Closing Editorial CTA Strip transitioning seamlessly to Light Footer */}
          <div
            ref={shopCtaRef}
            className="fs-glass-dark relative z-10 mt-14 flex flex-wrap items-center justify-between gap-5 p-6 will-change-transform sm:mt-16 sm:p-7"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              {[
                "Phom dáng chuẩn mực",
                "Xem 3D 360°",
                "Giao nhanh toàn quốc",
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-pill border border-white/22 bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#FAFAF8]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <Link
              to="/san-pham"
              data-magnetic="true"
              className="fs-pill-cta inline-flex items-center gap-2 rounded-pill bg-[#FF5B1A] px-7 py-3.5 text-sm font-bold text-[#FAFAF8] hover:bg-[#E0480C]"
            >
              <span>Khám phá tất cả sản phẩm →</span>
            </Link>
          </div>
        </div>
      </section>

      <AddToCartModal
        isOpen={Boolean(modalProduct)}
        onClose={() => setModalProduct(null)}
        sanPhamSlug={modalProduct?.slug}
        sanPhamData={modalProduct}
        onSuccess={() => {
          if (modalProduct?.id) {
            setAddedIds((prev) => ({ ...prev, [modalProduct.id]: true }));
          }
          setToastMsg(
            `Đã thêm ${modalProduct?.ten || "sản phẩm"} vào giỏ`,
          );
        }}
      />

      <GlassToast message={toastMsg} onClose={() => setToastMsg("")} />
    </div>
  );
}

export default HomePage;
