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
  const shopHeadingRef = useRef(null);
  const shopGridRef = useRef(null);
  const offerRef = useRef(null);
  const offerHeadingRef = useRef(null);
  const offerCardRef = useRef(null);
  const blob1Ref = useRef(null);
  const blob2Ref = useRef(null);
  const perksRef = useRef(null);

  const [sanPhams, setSanPhams] = useState([]);
  const [sanPhams3D, setSanPhams3D] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangTai3D, setDangTai3D] = useState(true);
  const [modalProduct, setModalProduct] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [addedIds, setAddedIds] = useState(() => ({}));
  const [offerEmail, setOfferEmail] = useState("");
  const [claimedCode, setClaimedCode] = useState("");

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

  // Core GSAP + ScrollTrigger Choreography (matching Fashion Store (2).html)
  useEffect(() => {
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rm) {
      if (offerHeadingRef.current) {
        offerHeadingRef.current.textContent = "-30%";
      }
      return undefined;
    }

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

      // Offer -30% Counter + Scrub Scale/RotX + Counter Blobs + Perks Pop
      if (offerHeadingRef.current && offerRef.current) {
        const counter = { v: 0 };
        offerHeadingRef.current.textContent = "-0%";

        ScrollTrigger.create({
          trigger: offerRef.current,
          start: "top 60%",
          once: true,
          onEnter: () => {
            gsap.to(counter, {
              v: 30,
              duration: 1.8,
              ease: "power3.out",
              onUpdate: () => {
                if (offerHeadingRef.current) {
                  offerHeadingRef.current.textContent = `-${Math.round(counter.v)}%`;
                }
              },
            });
          },
        });

        gsap.fromTo(
          offerHeadingRef.current,
          { scale: 0.65, rotationX: 35, transformPerspective: 900 },
          {
            scale: 1,
            rotationX: 0,
            ease: "none",
            scrollTrigger: {
              trigger: offerRef.current,
              start: "top bottom",
              end: "top 15%",
              scrub: true,
            },
          },
        );
      }

      if (blob1Ref.current && offerRef.current) {
        gsap.to(blob1Ref.current, {
          y: -180,
          x: 80,
          ease: "none",
          scrollTrigger: { trigger: offerRef.current, scrub: true },
        });
      }
      if (blob2Ref.current && offerRef.current) {
        gsap.to(blob2Ref.current, {
          y: 160,
          x: -80,
          ease: "none",
          scrollTrigger: { trigger: offerRef.current, scrub: true },
        });
      }

      if (perksRef.current) {
        gsap.from(perksRef.current.children, {
          scale: 0.6,
          opacity: 0,
          y: 30,
          stagger: 0.12,
          duration: 0.8,
          ease: "back.out(2)",
          scrollTrigger: { trigger: perksRef.current, start: "top 92%", once: true },
        });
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

  // Shop Heading Split-Char & Staggered Grid 3D Flip Entrance
  useEffect(() => {
    if (dangTai) return undefined;
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) return undefined;

    const ctx = gsap.context(() => {
      if (shopHeadingRef.current) {
        const chars = shopHeadingRef.current.querySelectorAll(".ch");
        if (chars.length > 0) {
          gsap.from(chars, {
            yPercent: 110,
            rotationX: -80,
            opacity: 0,
            transformOrigin: "50% 100%",
            transformPerspective: 800,
            stagger: 0.05,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: {
              trigger: shopHeadingRef.current,
              start: "top 88%",
              once: true,
            },
          });
        }
      }

      if (shopGridRef.current) {
        const cards = shopGridRef.current.querySelectorAll(".fs-shop-card");
        if (cards.length > 0) {
          gsap.from(cards, {
            y: 90,
            rotationX: 40,
            opacity: 0,
            transformPerspective: 900,
            transformOrigin: "50% 100%",
            stagger: 0.12,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: {
              trigger: shopGridRef.current,
              start: "top 82%",
              once: true,
            },
          });
        }
      }
    }, pageRef);

    return () => ctx.revert();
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

  function handleQuickAdd(item) {
    if (!item) return;
    if (item.isFallback || !item.slug) {
      setAddedIds((prev) => ({ ...prev, [item.id || item.ten]: true }));
      setToastMsg(`Đã thêm ${item.ten} vào giỏ`);
      return;
    }
    setModalProduct(item);
  }

  function handleClaimOffer() {
    const v = offerEmail.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) {
      setToastMsg("Email chưa đúng. Kiểm tra lại và thử lần nữa.");
      return;
    }
    setClaimedCode("FS30NEW");
    setToastMsg(`Mã giảm 30% (FS30NEW) đã gửi đến ${v}`);
  }

  return (
    <div ref={pageRef} className="bg-[#FAFAF8] text-[#0A1A3C]">
      {/* 1. HERO (Exact Fashion Store (2).html bottom-anchored layout) */}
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

      {/* 4. 3D INTERACTIVE RUNWAY STUDIO (Real .glb products + exact camera choreography) */}
      <StudioRunway3D
        products={sanPhams3D}
        isLoadingProducts={dangTai3D}
        onQuickAdd={(item) => handleQuickAdd(item)}
      />

      {/* 5. BỘ SƯU TẬP (#shop) */}
      <section id="shop" className="bg-[#FAFAF8] px-[4vw] pt-[4vw] pb-[9vw]">
        <div className="mb-[5vw] flex flex-wrap items-end justify-between gap-5">
          <h2
            ref={shopHeadingRef}
            className="font-display mb-[3vw] uppercase leading-[0.9] text-[#0A1A3C]"
            style={{ fontSize: "clamp(3.6rem, 17vw, 17vw)", paddingTop: "0.06em" }}
          >
            <SplitTextChars text="Bộ sưu tập" />
          </h2>
          <div className="flex flex-col items-start gap-3">
            <p className="max-w-[34ch] text-[15px] leading-[1.55] text-[#0A1A3C]/85">
              Các thiết kế tuyển chọn từ cửa hàng với phom dáng chuẩn mực, chất liệu chọn lọc.
            </p>
            <Link
              to="/san-pham"
              className="rounded-pill border border-[#0A1A3C]/20 bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0A1A3C] transition-colors hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-white"
            >
              Xem tất cả sản phẩm →
            </Link>
          </div>
        </div>

        {dangTai && sanPhams.length === 0 ? (
          <div
            className="grid gap-[26px]"
            style={{
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
            }}
          >
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className={slot % 2 === 1 ? "md:mt-10" : ""}>
                <div className="fs-arch fs-shimmer aspect-[3/4] w-full bg-[#ECEBE3]" />
                <div className="mt-4 h-7 w-3/4 rounded-md bg-[#ECEBE3]" />
                <div className="mt-2 h-4 w-full rounded-md bg-[#ECEBE3]" />
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={shopGridRef}
            className="grid gap-[26px]"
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
                  className={`fs-shop-card group ${
                    idx % 2 === 1 ? "md:mt-10" : ""
                  }`}
                >
                  <Link
                    to={detailLink}
                    onPointerMove={(e) => handleTiltMove(e, 22)}
                    onPointerLeave={handleTiltLeave}
                    className="fs-arch relative block aspect-[3/4] bg-white shadow-[0_0_0_1px_rgba(10,26,60,0.1)]"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.ten}
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-600 group-hover:scale-105"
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

                  <Link to={detailLink}>
                    <h3 className="font-display mt-4 mb-1 text-[30px] leading-[1.1] tracking-[0.02em] uppercase text-[#0A1A3C] transition-colors group-hover:text-[#FF5B1A]">
                      {item.ten}
                    </h3>
                  </Link>
                  <p className="line-clamp-2 min-h-[3.1em] text-sm opacity-75">
                    {item.moTaNgan ||
                      "Thiết kế chuẩn phom đương đại, chất liệu thoáng nhẹ mặc đẹp mỗi ngày."}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <strong className="tabular-nums">
                      {formatCompactPrice(item.giaThapNhat)}
                    </strong>
                    <button
                      type="button"
                      data-magnetic="true"
                      onClick={() => handleQuickAdd(item)}
                      className={`rounded-pill px-4.5 py-2.5 text-sm font-medium text-white transition-colors ${
                        isAdded
                          ? "bg-[#FF5B1A]"
                          : "bg-[#0A1A3C] hover:bg-[#FF5B1A]"
                      }`}
                    >
                      {isAdded ? "Đã thêm" : "Thêm vào giỏ"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. OFFER DARK MODE + GLASS (Left -30% + Right overlapping card) */}
      <section
        id="offer"
        ref={offerRef}
        className="relative grid min-h-svh content-center overflow-hidden bg-[#060F26] px-[4vw] py-[9vw] text-white"
      >
        <div
          ref={blob1Ref}
          aria-hidden="true"
          className="pointer-events-none absolute top-[6vw] -left-[8vw] aspect-square w-[48vw] rounded-full bg-[#FF5B1A] opacity-50 blur-[90px]"
        />
        <div
          ref={blob2Ref}
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12vw] -bottom-[6vw] aspect-square w-[56vw] rounded-full bg-[#2E54B8] opacity-60 blur-[90px]"
        />

        <h2
          ref={offerHeadingRef}
          className="font-display relative leading-[0.8] text-[#FF5B1A] select-none"
          style={{
            fontSize: "clamp(5.6rem, min(38vw, 44svh), 44vw)",
            textShadow: "0 0 60px rgba(255, 91, 26, 0.4)",
          }}
        >
          -30%
        </h2>

        <div
          ref={offerCardRef}
          onPointerMove={(e) => handleTiltMove(e, 10)}
          onPointerLeave={handleTiltLeave}
          className="relative -mt-[8vw] ml-auto w-[min(100%,460px)] rounded-[22px] border border-white/38 bg-white/16 p-7 backdrop-blur-[18px] backdrop-saturate-150 sm:-mt-[10vw]"
        >
          <h3 className="font-display mb-2 text-[32px] leading-[1.1] tracking-[0.02em] uppercase">
            Giảm 30% đơn đầu tiên
          </h3>
          <p className="mb-4.5 text-[15px] opacity-85">
            Nhập email để nhận mã. Mã có hiệu lực 7 ngày.
          </p>
          <div className="flex flex-wrap gap-2">
            <label htmlFor="offer-email" className="sr-only">
              Email
            </label>
            <input
              id="offer-email"
              type="email"
              value={offerEmail}
              onChange={(e) => setOfferEmail(e.target.value)}
              placeholder="email@cuaban.com"
              className="min-w-0 flex-[1_1_180px] rounded-pill border border-white/40 bg-white/10 px-4.5 py-3.5 text-white placeholder:text-white/65 focus:border-[#FF5B1A] focus:outline-none"
            />
            <button
              type="button"
              data-magnetic="true"
              onClick={handleClaimOffer}
              className="fs-pill-cta rounded-pill bg-[#FF5B1A] px-[26px] py-[14px] font-bold text-white"
            >
              Nhận mã
            </button>
          </div>
          {claimedCode && (
            <p className="mt-3 font-mono text-xs font-bold tracking-wider text-[#FF5B1A]">
              MÃ ƯU ĐÃI: {claimedCode} · HIỆU LỰC 7 NGÀY
            </p>
          )}
        </div>

        <div ref={perksRef} className="relative mt-7 flex flex-wrap gap-3">
          {[
            "Miễn phí ship từ 500.000₫",
            "Đổi trả trong 30 ngày",
            "Thanh toán khi nhận hàng",
          ].map((perk) => (
            <span
              key={perk}
              className="rounded-pill border border-white/38 bg-white/16 px-4.5 py-2.5 text-sm backdrop-blur-[18px] backdrop-saturate-150"
            >
              {perk}
            </span>
          ))}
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
