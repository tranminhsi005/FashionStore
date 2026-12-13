import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Box, Check, ShoppingBag } from "lucide-react";
import StoryLookbook from "../../components/home/StoryLookbook";
import Carousel360Stage from "../../components/home/Carousel360Stage";
import StudioRunway3D from "../../components/home/StudioRunway3D";
import AddToCartModal from "../../components/products/AddToCartModal";
import { GlassToast } from "../../components/ui";
import { SHOWCASE_FALLBACK_ITEMS } from "../../data/showcaseCatalog";
import { layDanhSachSanPham } from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

gsap.registerPlugin(ScrollTrigger);

function formatCompactPrice(gia) {
  if (gia === null || gia === undefined) return "Liên hệ";
  return dinhDangTienVietNam(gia);
}

function SplitChars({ text }) {
  return text.split("").map((char, idx) => (
    <span key={`${text}-${idx}`} className="fs-char-mask">
      <span className="fs-char">{char === " " ? "\u00A0" : char}</span>
    </span>
  ));
}

function HomePage() {
  const pageRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroArchRef = useRef(null);
  const marqueeRef = useRef(null);
  const marqueeInnerRef = useRef(null);
  const shopGridRef = useRef(null);
  const offerSectionRef = useRef(null);
  const offerNumRef = useRef(null);
  const blobOrangeRef = useRef(null);
  const blobCobaltRef = useRef(null);

  const [sanPhams, setSanPhams] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [modalProduct, setModalProduct] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [addedIds, setAddedIds] = useState(() => ({}));
  const [offerEmail, setOfferEmail] = useState("");
  const [offerError, setOfferError] = useState("");
  const [claimedCode, setClaimedCode] = useState("");

  useEffect(() => {
    let active = true;

    layDanhSachSanPham({
      trang: 1,
      kichThuocTrang: 8,
      sapXep: "moi_nhat",
    })
      .then((res) => {
        if (!active) return;
        setSanPhams(res?.items || []);
      })
      .catch(() => {
        if (!active) return;
        setSanPhams([]);
      })
      .finally(() => {
        if (active) setDangTai(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const collectionItems = useMemo(() => {
    if (sanPhams.length > 0) {
      return sanPhams.slice(0, 8);
    }
    return SHOWCASE_FALLBACK_ITEMS;
  }, [sanPhams]);

  const heroImageUrl = useMemo(() => {
    for (const item of sanPhams) {
      const img = layAnh2DChinh(item);
      if (img) return img;
    }
    return "";
  }, [sanPhams]);

  // Master GSAP Choreography: Hero Intro + Hero Parallax + Marquee + Offer CountUp & Blobs
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      if (offerNumRef.current) {
        offerNumRef.current.textContent = "-30%";
      }
      return undefined;
    }

    const ctx = gsap.context(() => {
      // 1. Hero Split-Character Intro + Inline Arch Scale/Rotate
      if (heroTitleRef.current) {
        const chars = heroTitleRef.current.querySelectorAll(".fs-char");
        gsap.fromTo(
          chars,
          { rotationX: -90, yPercent: 110, opacity: 0 },
          {
            rotationX: 0,
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.05,
            ease: "expo.out",
            delay: 0.08,
          },
        );
      }

      if (heroArchRef.current) {
        gsap.fromTo(
          heroArchRef.current,
          { scale: 0.6, rotationY: 40, opacity: 0 },
          {
            scale: 1,
            rotationY: 0,
            opacity: 1,
            duration: 1.15,
            ease: "expo.out",
            delay: 0.2,
            transformPerspective: 1100,
          },
        );
      }

      // 2. Outlined Marquee Infinite Loop + Velocity Reaction
      if (marqueeInnerRef.current && marqueeRef.current) {
        const marqueeLoop = gsap.to(marqueeInnerRef.current, {
          xPercent: -50,
          duration: 24,
          repeat: -1,
          ease: "none",
        });

        ScrollTrigger.create({
          trigger: marqueeRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-14, 14, self.getVelocity() / 220);
            const boost = 1 + Math.min(3.5, Math.abs(v) * 0.24);
            gsap.to(marqueeLoop, {
              timeScale: v < 0 ? -boost : boost,
              duration: 0.35,
              overwrite: "auto",
            });
            gsap.to(marqueeInnerRef.current, {
              skewX: -v,
              duration: 0.38,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      }

      // 3. Offer Counter & 3D Pop + Counter-Rotating Ambient Blobs
      if (offerNumRef.current && offerSectionRef.current) {
        const counter = { val: 0 };
        gsap.fromTo(
          offerNumRef.current,
          { scale: 0.84, rotationX: 35, opacity: 0.65 },
          {
            scale: 1,
            rotationX: 0,
            opacity: 1,
            duration: 1.1,
            ease: "expo.out",
            transformPerspective: 1000,
            scrollTrigger: {
              trigger: offerSectionRef.current,
              start: "top 68%",
              once: true,
              onEnter: () => {
                gsap.to(counter, {
                  val: 30,
                  duration: 1.2,
                  ease: "power2.out",
                  onUpdate: () => {
                    if (offerNumRef.current) {
                      offerNumRef.current.textContent = `-${Math.round(counter.val)}%`;
                    }
                  },
                });
              },
            },
          },
        );
      }

      if (blobOrangeRef.current && blobCobaltRef.current && offerSectionRef.current) {
        gsap.to(blobOrangeRef.current, {
          xPercent: -18,
          yPercent: 22,
          ease: "none",
          scrollTrigger: {
            trigger: offerSectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
        gsap.to(blobCobaltRef.current, {
          xPercent: 18,
          yPercent: -22,
          ease: "none",
          scrollTrigger: {
            trigger: offerSectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }
    }, pageRef);

    // Subtle pointer tilt on Hero Title + opposite parallax on Inline Arch
    const heroEl = pageRef.current;
    const onMouseMove = (event) => {
      if (window.innerWidth < 768) return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      if (heroTitleRef.current) {
        gsap.to(heroTitleRef.current, {
          rotationY: nx * 16,
          rotationX: -ny * 14,
          transformPerspective: 1100,
          duration: 0.6,
          ease: "power2.out",
        });
      }
      if (heroArchRef.current) {
        gsap.to(heroArchRef.current, {
          x: -nx * 24,
          y: -ny * 18,
          rotationY: -nx * 14,
          transformPerspective: 1100,
          duration: 0.65,
          ease: "power2.out",
        });
      }
    };

    heroEl?.addEventListener("mousemove", onMouseMove);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      heroEl?.removeEventListener("mousemove", onMouseMove);
      ctx.revert();
    };
  }, []);

  // Collection cards ScrollTrigger 3D flip-in
  useEffect(() => {
    const grid = shopGridRef.current;
    if (!grid || dangTai) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const cards = grid.querySelectorAll(".fs-shop-card");
    if (cards.length === 0) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 90, rotationX: 40, opacity: 0 },
        {
          y: 0,
          rotationX: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.1,
          ease: "expo.out",
          transformPerspective: 1100,
          scrollTrigger: {
            trigger: grid,
            start: "top 82%",
            once: true,
          },
        },
      );
    }, shopGridRef);

    return () => ctx.revert();
  }, [dangTai, collectionItems.length]);

  function handleScrollToSection(id) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleCardPointerMove(event) {
    if (window.innerWidth < 768) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(card, {
      rotationY: nx * 20,
      rotationX: -ny * 18,
      transformPerspective: 1000,
      duration: 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
  }

  function handleCardPointerLeave(event) {
    gsap.to(event.currentTarget, {
      rotationY: 0,
      rotationX: 0,
      duration: 0.72,
      ease: "elastic.out(1, 0.45)",
      overwrite: "auto",
    });
  }

  function handleQuickAdd(item) {
    if (!item) return;
    if (item.isFallback) {
      setAddedIds((prev) => ({ ...prev, [item.id]: true }));
      setToastMsg(`Đã ghi nhận "${item.ten}" vào danh sách yêu thích.`);
      return;
    }
    setModalProduct(item);
  }

  function handleClaimOffer() {
    const email = offerEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setOfferError("Vui lòng nhập địa chỉ email hợp lệ (ví dụ: ten@gmail.com).");
      return;
    }
    setOfferError("");
    setClaimedCode("FS30NEW");
    setToastMsg("Đã kích hoạt mã ưu đãi -30%: FS30NEW (hiệu lực 7 ngày).");
  }

  return (
    <div ref={pageRef} className="bg-[#FAFAF8] text-[#0A1A3C]">
      {/* 1. MONUMENTAL OVERSIZED HERO */}
      <section className="relative flex min-h-svh flex-col items-center justify-center overflow-x-clip px-4 pt-20 pb-10 text-center sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-[#FF5B1A]/10 blur-[90px]"
        />

        <div className="relative z-10 flex w-full max-w-[1380px] flex-col items-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FF5B1A]">
            SS26 · BỘ SƯU TẬP ĐƯƠNG ĐẠI
          </p>

          <h1
            ref={heroTitleRef}
            aria-label="Fashion Store"
            className="font-display mt-2 flex flex-col items-center uppercase leading-[0.84] text-[#0A1A3C] select-none"
            style={{
              fontSize: "clamp(3.8rem, min(15.5vw, 22.5svh), 15rem)",
              paddingTop: "0.08em",
            }}
          >
            <span>
              <SplitChars text="FASHION" />
            </span>
            <span className="mt-1 inline-flex items-center gap-[0.12em]">
              <span
                ref={heroArchRef}
                className="fs-arch fs-arch-ring inline-block h-[0.88em] w-[0.7em] shrink-0 bg-white align-middle"
                style={{ "--arch-gap-bg": "#FAFAF8" }}
              >
                {heroImageUrl ? (
                  <img
                    src={heroImageUrl}
                    alt="Thiết kế tiêu biểu Fashion Store"
                    className="h-full w-full bg-white object-contain p-1"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0A1A3C] to-[#2E54B8] text-[0.18em] font-semibold tracking-widest text-[#FAFAF8]">
                    SS26
                  </span>
                )}
              </span>
              <span>
                <SplitChars text="STORE" />
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#0A1A3C]/72 sm:text-base">
            Mặc đẹp mỗi ngày — Bốn set phối sẵn cho mùa mới. Chọn một set, mặc ra đường ngay.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-magnetic="true"
              onClick={() => handleScrollToSection("story")}
              className="fs-pill-cta inline-flex items-center gap-2 rounded-pill bg-[#FF5B1A] px-7 py-3.5 text-sm font-bold text-[#FAFAF8] hover:bg-[#E0480C]"
            >
              <span>Cuộn để xem</span>
              <ArrowDown size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection("studio")}
              className="fs-tactile fs-glass inline-flex items-center gap-2 rounded-pill px-6 py-3.5 text-sm font-semibold text-[#0A1A3C] hover:border-[#FF5B1A]/50 hover:text-[#FF5B1A]"
            >
              <Box size={16} className="text-[#FF5B1A]" aria-hidden="true" />
              <span>Phòng thử đồ 3D</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. SCROLLYTELLING "PHỐI ĐỒ" (520vh Sticky 4-Scene) */}
      <StoryLookbook products={collectionItems} onQuickAdd={handleQuickAdd} />

      {/* 3. OUTLINED VELOCITY MARQUEE */}
      <section
        ref={marqueeRef}
        aria-label="Thông điệp Mặc đẹp mỗi ngày"
        className="overflow-hidden border-y border-[#0A1A3C]/12 bg-[#FAFAF8] py-5 sm:py-7"
      >
        <div
          ref={marqueeInnerRef}
          className="flex w-max items-center will-change-transform"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              {[0, 1, 2].map((rep) => (
                <div key={`${dup}-${rep}`} className="flex items-center gap-8">
                  <span
                    className="fs-stroke-text font-display uppercase tracking-[0.02em] whitespace-nowrap"
                    style={{
                      fontSize: "clamp(3.2rem, 13vw, 15vw)",
                      lineHeight: 0.9,
                      paddingTop: "0.08em",
                    }}
                  >
                    MẶC ĐẸP
                  </span>
                  <span
                    className="text-[clamp(1.6rem,4vw,3.5rem)] text-[#FF5B1A]"
                    aria-hidden="true"
                  >
                    ●
                  </span>
                  <span
                    className="fs-stroke-text font-display uppercase tracking-[0.02em] whitespace-nowrap"
                    style={{
                      fontSize: "clamp(3.2rem, 13vw, 15vw)",
                      lineHeight: 0.9,
                      paddingTop: "0.08em",
                    }}
                  >
                    MỖI NGÀY
                  </span>
                  <span
                    className="text-[clamp(1.6rem,4vw,3.5rem)] text-[#FF5B1A]"
                    aria-hidden="true"
                  >
                    ●
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 4A. PINNED 360° 3D ARCH CYLINDER */}
      <Carousel360Stage products={collectionItems} />

      {/* 4B. INTERACTIVE THREE.JS .GLB RUNWAY */}
      <StudioRunway3D
        products={sanPhams}
        onQuickAdd={(item) => handleQuickAdd(item)}
      />

      {/* 5. STAGGERED COLLECTION GRID (#shop) */}
      <section
        id="shop"
        className="relative z-10 mx-auto max-w-[1320px] px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="mb-14 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h2
            className="font-display uppercase leading-[0.88] text-[#0A1A3C]"
            style={{
              fontSize: "clamp(3.4rem, 13.5vw, 15vw)",
              paddingTop: "0.08em",
            }}
          >
            BỘ SƯU TẬP
          </h2>

          <Link
            to="/san-pham"
            className="fs-tactile inline-flex w-fit items-center gap-2 rounded-pill border border-[#0A1A3C]/18 bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1A3C] hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
          >
            <span>Tất cả sản phẩm</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {dangTai && sanPhams.length === 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className={slot % 2 === 1 ? "lg:mt-10" : ""}>
                <div className="fs-arch fs-shimmer aspect-[3/4] w-full bg-[#ECEBE3]" />
                <div className="mt-4 h-7 w-3/4 rounded-md bg-[#ECEBE3]" />
                <div className="mt-2 h-4 w-full rounded-md bg-[#ECEBE3]" />
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={shopGridRef}
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {collectionItems.map((item, idx) => {
              const imgUrl = layAnh2DChinh(item);
              const detailLink = item.isFallback
                ? "/san-pham"
                : `/san-pham/${item.slug}`;
              const isAdded = Boolean(addedIds[item.id]);

              return (
                <article
                  key={item.id || idx}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={handleCardPointerLeave}
                  className={`fs-shop-card group flex flex-col ${
                    idx % 2 === 1 ? "lg:mt-10" : ""
                  }`}
                >
                  <Link
                    to={detailLink}
                    className="fs-arch fs-arch-ring relative block aspect-[3/4] w-full bg-white transition-shadow duration-300 group-hover:shadow-[0_0_0_1px_rgba(10,26,60,0.12),0_0_0_9px_#fafaf8,0_0_0_11px_#ff5b1a,0_0_32px_rgba(255,91,26,0.28)]"
                    style={{ "--arch-gap-bg": "#FAFAF8" }}
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.ten}
                        className="h-full w-full bg-white object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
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

                    {item.coMoHinh3D && (
                      <span className="fs-glass absolute top-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-pill px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A1A3C]">
                        <Box size={11} className="text-[#FF5B1A]" aria-hidden="true" />
                        <span>3D</span>
                      </span>
                    )}
                  </Link>

                  <div className="mt-5 flex flex-1 flex-col justify-between gap-3 px-1">
                    <div>
                      <Link to={detailLink}>
                        <h3
                          className="font-display uppercase leading-[1.04] text-[#0A1A3C] transition-colors group-hover:text-[#FF5B1A]"
                          style={{ fontSize: "clamp(1.5rem, 2vw, 1.875rem)" }}
                        >
                          {item.ten}
                        </h3>
                      </Link>
                      <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#0A1A3C]/68">
                        {item.moTaNgan ||
                          "Thiết kế chuẩn phom đương đại, chất liệu thoáng nhẹ mặc đẹp mỗi ngày."}
                      </p>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-3">
                      <span className="font-mono text-base font-bold text-[#FF5B1A] tabular-nums">
                        {formatCompactPrice(item.giaThapNhat)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        className={`fs-tactile inline-flex h-10 items-center gap-1.5 rounded-pill px-4.5 text-xs font-bold text-[#FAFAF8] ${
                          isAdded
                            ? "bg-[#FF5B1A]"
                            : "bg-[#0A1A3C] hover:bg-[#FF5B1A]"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check size={14} aria-hidden="true" />
                            <span>Đã thêm</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={13} aria-hidden="true" />
                            <span>Thêm vào giỏ</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. DARK MODE + GLASS OFFER BANNER (#offer) */}
      <section
        id="offer"
        ref={offerSectionRef}
        className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#060F26] px-5 pt-20 pb-14 text-center text-[#FAFAF8] sm:px-6"
      >
        <div
          ref={blobOrangeRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-[100px] -right-[80px] h-[480px] w-[480px] rounded-full bg-[#FF5B1A] opacity-30 blur-[90px]"
        />
        <div
          ref={blobCobaltRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[100px] -left-[80px] h-[460px] w-[460px] rounded-full bg-[#2E54B8] opacity-35 blur-[90px]"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center">
          <div
            ref={offerNumRef}
            className="fs-offer-glow font-display uppercase leading-[0.82] tracking-tight select-none"
            style={{
              fontSize: "clamp(5.4rem, min(26vw, 31svh), 22rem)",
              paddingTop: "0.06em",
            }}
          >
            -30%
          </div>

          <div className="fs-glass-dark relative z-10 -mt-5 w-full max-w-xl p-6 text-center sm:-mt-8 sm:p-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#FF5B1A]">
              ƯU ĐÃI ĐƠN ĐẦU TIÊN · HIỆU LỰC 7 NGÀY
            </p>
            <h2
              className="font-display mt-2.5 uppercase leading-tight text-[#FAFAF8]"
              style={{ fontSize: "clamp(1.75rem, 3.6vw, 2.4rem)" }}
            >
              Nhận ngay ưu đãi 30% qua Email
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#FAFAF8]/78">
              Đăng ký email để nhận mã giảm giá 30% cho đơn đầu tiên, mã có hiệu lực 7 ngày trên toàn bộ bộ sưu tập.
            </p>

            {/* Non-<form> inline email claim via click */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="offer-email" className="sr-only">
                Địa chỉ email nhận mã ưu đãi
              </label>
              <input
                id="offer-email"
                type="email"
                value={offerEmail}
                onChange={(e) => {
                  setOfferEmail(e.target.value);
                  if (offerError) setOfferError("");
                }}
                placeholder="Nhập email của bạn (ví dụ: ten@gmail.com)"
                className="h-12 flex-1 rounded-pill border border-white/25 bg-[#060F26]/55 px-5 text-sm text-[#FAFAF8] placeholder:text-[#FAFAF8]/45 focus:border-[#FF5B1A] focus:outline-none"
              />
              <button
                type="button"
                data-magnetic="true"
                onClick={handleClaimOffer}
                className="fs-pill-cta inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-pill bg-[#FF5B1A] px-7 text-sm font-bold text-[#FAFAF8] hover:bg-[#E0480C]"
              >
                <span>Nhận mã</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>

            {offerError && (
              <p className="mt-2.5 text-xs font-semibold text-[#FF8A5C]">
                {offerError}
              </p>
            )}

            {claimedCode && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-pill border border-[#FF5B1A]/60 bg-[#FF5B1A]/18 px-4 py-1.5 font-mono text-xs font-bold text-[#FAFAF8]">
                <span>MÃ CỦA BẠN:</span>
                <span className="text-[#FF5B1A]">{claimedCode}</span>
                <span className="text-[#FAFAF8]/70">· CÒN HẠN 7 NGÀY</span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {["Miễn phí ship", "Đổi trả 30 ngày", "Thanh toán COD"].map(
              (perk) => (
                <span
                  key={perk}
                  className="fs-glass-dark px-4 py-2 text-xs font-semibold text-[#FAFAF8]/90"
                  style={{ borderRadius: 999 }}
                >
                  {perk}
                </span>
              ),
            )}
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
          setToastMsg("Đã thêm sản phẩm vào giỏ hàng.");
        }}
      />

      <GlassToast message={toastMsg} onClose={() => setToastMsg("")} />
    </div>
  );
}

export default HomePage;
