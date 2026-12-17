import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroArchRef = useRef(null);
  const heroFooterRef = useRef(null);
  const marqueeRef = useRef(null);
  const marqueeInnerRef = useRef(null);

  const shopHeadingRef = useRef(null);
  const shopGridRef = useRef(null);

  const [sanPhams, setSanPhams] = useState([]);
  const [sanPhams3D, setSanPhams3D] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangTai3D, setDangTai3D] = useState(true);
  const [modalState, setModalState] = useState(null); // { product, mode: "cart" | "buy" }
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

      // Outlined Marquee + velocity timeScale + ticker damped skewX (pause when offscreen)
      let tickerFn = null;
      if (marqueeInnerRef.current && marqueeRef.current) {
        const mqTween = gsap.to(marqueeInnerRef.current, {
          xPercent: -50,
          duration: 24,
          ease: "none",
          repeat: -1,
        });
        const state = { sk: 0, visible: true, lastAppliedSk: 0 };

        ScrollTrigger.create({
          trigger: marqueeRef.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            state.visible = self.isActive;
            if (self.isActive) mqTween.play();
            else mqTween.pause();
          },
          onUpdate: (s) => {
            const v = s.getVelocity();
            state.sk = Math.max(-14, Math.min(14, v / -120));
            mqTween.timeScale(1 + v / -250);
          },
        });

        tickerFn = () => {
          if (!state.visible) return;
          state.sk *= 0.92;
          const ts = mqTween.timeScale();
          if (Math.abs(ts - 1) > 0.01) {
            mqTween.timeScale(ts + (1 - ts) * 0.08);
          } else if (ts !== 1) {
            mqTween.timeScale(1);
          }

          if (Math.abs(state.sk) < 0.02) {
            if (state.lastAppliedSk !== 0 && marqueeInnerRef.current) {
              gsap.set(marqueeInnerRef.current, { skewX: 0 });
              state.lastAppliedSk = 0;
            }
            return;
          }

          if (marqueeInnerRef.current) {
            gsap.set(marqueeInnerRef.current, { skewX: state.sk });
            state.lastAppliedSk = state.sk;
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

  // Shop heading split-char 3D flip + staggered arch cards matching Fashion Store (2).html
  useEffect(() => {
    if (dangTai) return undefined;
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) return undefined;

    const ctx = gsap.context(() => {
      if (shopHeadingRef.current) {
        const sc = shopHeadingRef.current.querySelectorAll(".ch");
        if (sc.length > 0) {
          gsap.from(sc, {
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
            },
          });
        }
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
    e.currentTarget.style.setProperty("--gx", `${x * 100}%`);
    e.currentTarget.style.setProperty("--gy", `${y * 100}%`);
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
    setModalState({ product: item, mode: "cart" });
  }

  function handleQuickBuy(item) {
    if (!item) return;
    if (item.isFallback || !item.slug) {
      navigate("/san-pham");
      return;
    }
    setModalState({ product: item, mode: "buy" });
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
      <StoryLookbook
        products={sanPhams}
        onQuickAdd={handleQuickAdd}
        onQuickBuy={handleQuickBuy}
      />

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
        onQuickBuy={handleQuickBuy}
      />

      {/* 5. BỘ SƯU TẬP (#shop) */}
      <section
        id="shop"
        className="bg-[#FAFAF8] px-[4vw] pt-[5vw] pb-[9vw] text-[#0A1A3C]"
      >
        <div className="mb-[5vw] flex flex-wrap items-end justify-between gap-5">
          <h2
            ref={shopHeadingRef}
            className="font-display mb-[3vw] uppercase leading-[0.9] text-[#0A1A3C]"
            style={{
              fontSize: "clamp(3.6rem, 17vw, 17vw)",
              paddingTop: "0.06em",
            }}
          >
            <SplitTextChars text="Bộ sưu tập" />
          </h2>

          <div className="mb-[3vw] flex flex-col items-start gap-3 sm:items-end">
            <p className="max-w-[34ch] text-sm leading-relaxed opacity-75 sm:text-right">
              Các thiết kế tuyển chọn từ cửa hàng với phom dáng chuẩn mực, chất liệu chọn lọc.
            </p>
            <Link
              to="/san-pham"
              data-magnetic="true"
              className="rounded-pill border border-[#0A1A3C]/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0A1A3C] transition-colors hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-white"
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
                <div className="fs-arch fs-shimmer aspect-[3/4] w-full bg-white" />
                <div className="mt-4 h-7 w-3/4 rounded bg-[#0A1A3C]/10" />
                <div className="mt-2 h-4 w-full rounded bg-[#0A1A3C]/10" />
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
                  className={`fs-shop-card group will-change-transform ${
                    idx % 2 === 1 ? "md:mt-10" : ""
                  }`}
                >
                  <Link
                    to={detailLink}
                    onPointerMove={(e) => handleTiltMove(e, 22)}
                    onPointerLeave={handleTiltLeave}
                    className="fs-arch fs-shop-arch relative block aspect-[3/4] bg-white shadow-[0_0_0_1px_rgba(10,26,60,0.1)]"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.ten}
                        loading="lazy"
                        className="h-full w-full bg-white object-contain p-1.5 transition-transform duration-600 group-hover:scale-[1.06]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#0A1A3C] p-6 text-center text-[#FAFAF8]">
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

                  <div className="mt-3.5 space-y-2.5">
                    <strong className="block text-base font-bold text-[#0A1A3C] tabular-nums">
                      {formatCompactPrice(item.giaThapNhat)}
                    </strong>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-magnetic="true"
                        onClick={(e) => handleQuickAdd(item, e.currentTarget)}
                        className={`rounded-pill px-3 py-2 text-xs font-bold text-white transition-colors ${
                          isAdded
                            ? "bg-[#FF5B1A]"
                            : "bg-[#0A1A3C] hover:bg-[#060F26]"
                        }`}
                      >
                        {isAdded ? "Đã thêm" : "Thêm giỏ"}
                      </button>
                      <button
                        type="button"
                        data-magnetic="true"
                        onClick={() => handleQuickBuy(item)}
                        className="rounded-pill bg-[#FF5B1A] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E0480C]"
                      >
                        Mua ngay
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <AddToCartModal
        isOpen={Boolean(modalState?.product)}
        onClose={() => setModalState(null)}
        sanPhamSlug={modalState?.product?.slug}
        sanPhamData={modalState?.product || null}
        mode={modalState?.mode || "cart"}
        onSuccess={() => {
          if (modalState?.mode === "cart") {
            if (modalState?.product?.id) {
              setAddedIds((prev) => ({
                ...prev,
                [modalState.product.id]: true,
              }));
            }
            setToastMsg(
              `Đã thêm ${modalState?.product?.ten || "sản phẩm"} vào giỏ`,
            );
          }
        }}
      />

      <GlassToast message={toastMsg} onClose={() => setToastMsg("")} />
    </div>
  );
}

export default HomePage;
