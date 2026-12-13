import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Box, ShoppingBag, Sparkles } from "lucide-react";
import StoryLookbook from "../../components/home/StoryLookbook";
import StudioRunway3D from "../../components/home/StudioRunway3D";
import AddToCartModal from "../../components/products/AddToCartModal";
import { SHOWCASE_FALLBACK_ITEMS } from "../../data/showcaseCatalog";
import { layDanhSachSanPham } from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layAnh2DChinh } from "../../utils/mediaType";

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_WORDS = [
  "PHONG CÁCH",
  "SẮC CAM NỔI BẬT",
  "TRẢI NGHIỆM 3D",
  "PHOM DÁNG CHUẨN",
  "CHẤT LIỆU LỤA",
  "PHIÊN BẢN GIỚI HẠN",
];

function formatCompactPrice(gia) {
  if (gia === null || gia === undefined) return "Liên hệ";
  return dinhDangTienVietNam(gia);
}

function HomePage() {
  const pageRef = useRef(null);
  const heroVisualRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const offerNumRef = useRef(null);

  const [sanPhams, setSanPhams] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [modalProduct, setModalProduct] = useState(null);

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

  // Hero subtle 3D pointer tilt + Velocity Marquee + Offer -30% CountUp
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
      // Marquee velocity reaction
      if (marqueeTrackRef.current) {
        ScrollTrigger.create({
          trigger: marqueeTrackRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-8, 8, self.getVelocity() / 420);
            gsap.to(marqueeTrackRef.current, {
              skewX: -v * 0.85,
              duration: 0.4,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      }

      // Animated -30% Offer Counter
      if (offerNumRef.current) {
        const counter = { val: 0 };
        ScrollTrigger.create({
          trigger: "#offer",
          start: "top 68%",
          once: true,
          onEnter: () => {
            gsap.to(counter, {
              val: 30,
              duration: 1.15,
              ease: "power2.out",
              onUpdate: () => {
                if (offerNumRef.current) {
                  offerNumRef.current.textContent = `-${Math.round(counter.val)}%`;
                }
              },
            });
          },
        });
      }
    }, pageRef);

    // Subtle pointer tilt on Hero inline arch & title
    const heroEl = pageRef.current;
    const visual = heroVisualRef.current;
    const onMouseMove = (event) => {
      if (!visual || window.innerWidth < 768) return;
      const x = (event.clientX / window.innerWidth - 0.5) * 8;
      const y = (event.clientY / window.innerHeight - 0.5) * 6;
      gsap.to(visual, {
        rotationY: x,
        rotationX: -y,
        transformPerspective: 1100,
        duration: 0.6,
        ease: "power2.out",
      });
    };

    heroEl?.addEventListener("mousemove", onMouseMove);

    return () => {
      heroEl?.removeEventListener("mousemove", onMouseMove);
      ctx.revert();
    };
  }, []);

  function handleScrollToSection(id) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div ref={pageRef} className="bg-[#FAFAF8] text-[#0A1A3C]">
      {/* 1. MONUMENTAL EDITORIAL HERO */}
      <section className="relative flex min-h-svh flex-col items-center justify-center overflow-x-clip px-6 pt-24 pb-12 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-[#FF5B1A]/10 blur-[110px]"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 rounded-pill border border-[#0A1A3C]/12 bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF5B1A] shadow-subtle">
            <Sparkles size={13} aria-hidden="true" />
            <span>SS26 · BỘ SƯU TẬP ĐƯƠNG ĐẠI</span>
          </div>

          <div ref={heroVisualRef} className="mt-5 select-none">
            <h1
              className="font-display flex flex-col items-center uppercase leading-[0.88] text-[#0A1A3C]"
              style={{ fontSize: "clamp(4rem, 12.5vw, 10.6rem)" }}
            >
              <span>FASHION</span>
              <span className="mt-1 inline-flex items-center gap-[0.14em]">
                <span className="fs-arch fs-arch-ring inline-block h-[0.95em] w-[0.76em] shrink-0 bg-[#E7E6DF] align-middle">
                  {heroImageUrl ? (
                    <img
                      src={heroImageUrl}
                      alt="Thiết kế tiêu biểu SS26"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0A1A3C] to-[#2E54B8] text-[0.22em] font-semibold tracking-widest text-[#FAFAF8]">
                      SS26
                    </span>
                  )}
                </span>
                <span>STORE</span>
              </span>
            </h1>
          </div>

          <p className="mt-7 max-w-md text-sm leading-relaxed text-[#0A1A3C]/70 sm:text-[15px]">
            Lấy cảm hứng từ kiến trúc vòm cổ điển, tôn vinh phom dáng chuẩn mực cùng không gian 3D tương tác sống động theo từng chuyển động cuộn.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/san-pham"
              className="fs-pill-cta inline-flex items-center gap-2.5 rounded-pill bg-[#FF5B1A] px-7 py-3.5 text-sm font-semibold text-[#FAFAF8] hover:bg-[#E0480C]"
            >
              <span>Xem Bộ Sưu Tập</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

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

      {/* 2. STICKY 4-ACT SCROLL STORYTELLING LOOKBOOK */}
      <StoryLookbook
        products={collectionItems}
        onQuickAdd={(item) => {
          if (!item?.isFallback) setModalProduct(item);
        }}
      />

      {/* 3. OUTLINED VELOCITY MARQUEE */}
      <section
        aria-label="Điểm nhấn bộ sưu tập"
        className="overflow-hidden border-y border-[#0A1A3C]/12 bg-[#FAFAF8] py-5 sm:py-7"
      >
        <div
          ref={marqueeTrackRef}
          className="marquee-track items-center gap-8"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8">
              {MARQUEE_WORDS.map((word) => (
                <div key={`${dup}-${word}`} className="flex items-center gap-8">
                  <span
                    className="fs-stroke-text font-display uppercase tracking-[0.03em] whitespace-nowrap"
                    style={{ fontSize: "clamp(2.2rem, 5.2vw, 4.4rem)" }}
                  >
                    {word}
                  </span>
                  <span className="text-xl text-[#FF5B1A]" aria-hidden="true">
                    ●
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 4. 3D INTERACTIVE RUNWAY CORRIDOR */}
      <StudioRunway3D
        products={sanPhams}
        onQuickAdd={(item) => setModalProduct(item)}
      />

      {/* 5. STAGGERED ARCH COLLECTION GRID (#shop) */}
      <section
        id="shop"
        className="relative z-10 mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h2
            className="font-display uppercase leading-[0.9] text-[#0A1A3C]"
            style={{ fontSize: "clamp(3.2rem, 10vw, 8.2rem)" }}
          >
            BỘ SƯU{" "}
            <span
              style={{
                color: "transparent",
                WebkitTextStroke: "2px #FF5B1A",
              }}
            >
              TẬP MỚI
            </span>
          </h2>

          <Link
            to="/san-pham"
            className="fs-tactile inline-flex w-fit items-center gap-2 rounded-pill border border-[#0A1A3C]/18 bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1A3C] hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
          >
            <span>Tất cả thiết kế</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {dangTai && sanPhams.length === 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className={slot % 2 === 1 ? "lg:mt-10" : ""}>
                <div className="fs-arch fs-shimmer aspect-[3/4] w-full bg-[#ECEBE3]" />
                <div className="mt-4 h-6 w-3/4 rounded-md bg-[#ECEBE3]" />
                <div className="mt-2 h-4 w-1/3 rounded-md bg-[#ECEBE3]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {collectionItems.map((item, idx) => {
              const imgUrl = layAnh2DChinh(item);
              const detailLink = item.isFallback
                ? "/san-pham"
                : `/san-pham/${item.slug}`;

              return (
                <article
                  key={item.id || idx}
                  className={`group flex flex-col ${idx % 2 === 1 ? "lg:mt-10" : ""}`}
                >
                  <Link
                    to={detailLink}
                    className="fs-arch relative block aspect-[3/4] w-full bg-[#EAE9E1] shadow-card transition-shadow duration-300 group-hover:shadow-elevated"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.ten}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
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

                  <div className="mt-4 flex flex-1 flex-col justify-between gap-3 px-1">
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0A1A3C]/50">
                        {item.tenDanhMuc || "FashionStore"}
                      </p>
                      <Link to={detailLink}>
                        <h3 className="font-display mt-1 uppercase leading-tight text-xl text-[#0A1A3C] transition-colors group-hover:text-[#FF5B1A]">
                          {item.ten}
                        </h3>
                      </Link>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-base font-bold text-[#FF5B1A] tabular-nums">
                        {formatCompactPrice(item.giaThapNhat)}
                      </span>

                      {item.isFallback ? (
                        <Link
                          to="/san-pham"
                          className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#0A1A3C] px-4 text-xs font-semibold text-[#FAFAF8] hover:bg-[#FF5B1A]"
                        >
                          <span>Khám phá</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setModalProduct(item)}
                          className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#0A1A3C] px-4 text-xs font-semibold text-[#FAFAF8] hover:bg-[#FF5B1A]"
                        >
                          <ShoppingBag size={13} aria-hidden="true" />
                          <span>Thêm vào giỏ</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. OBSIDIAN DARK PROMO BANNER (#offer) */}
      <section
        id="offer"
        className="relative overflow-hidden bg-[#060F26] px-6 py-24 text-center text-[#FAFAF8] sm:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[140px] -right-[120px] h-[520px] w-[520px] rounded-full bg-[#FF5B1A] opacity-25 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[140px] -left-[120px] h-[460px] w-[460px] rounded-full bg-[#2E54B8] opacity-30 blur-[130px]"
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
          <div
            ref={offerNumRef}
            className="font-display uppercase leading-[0.82] tracking-tight select-none"
            style={{
              fontSize: "clamp(5.8rem, 20vw, 15.5rem)",
              background: "linear-gradient(135deg, #FAFAF8 40%, #FF5B1A 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            -30%
          </div>

          <div className="fs-glass-dark relative z-10 -mt-3 max-w-xl rounded-[24px] p-7 sm:-mt-6 sm:p-9">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5B1A]">
              ƯU ĐÃI MÙA HÈ · ĐẶT HÀNG TRỰC TUYẾN
            </p>
            <h2 className="font-display mt-2 text-2xl uppercase tracking-wide text-[#FAFAF8] sm:text-3xl">
              Nâng tầm tủ đồ đương đại hôm nay
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#FAFAF8]/75">
              Ưu đãi đặc biệt dành riêng cho thành viên mới khi đặt trực tuyến. Giao nhanh toàn quốc và hỗ trợ đổi size trong 30 ngày.
            </p>
            <div className="mt-6">
              <Link
                to="/san-pham"
                className="fs-pill-cta inline-flex items-center gap-2 rounded-pill bg-[#FF5B1A] px-7 py-3.5 text-sm font-semibold text-[#FAFAF8] hover:bg-[#E0480C]"
              >
                <span>Mua sắm ngay</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {[
              "Miễn phí giao đơn từ 799K",
              "Đổi trả miễn phí 30 ngày",
              "Xác thực đơn hàng qua Email",
            ].map((perk) => (
              <span
                key={perk}
                className="rounded-pill border border-white/15 bg-white/8 px-4 py-2 text-xs font-medium text-[#FAFAF8]/85"
              >
                {perk}
              </span>
            ))}
          </div>
        </div>
      </section>

      <AddToCartModal
        isOpen={Boolean(modalProduct)}
        onClose={() => setModalProduct(null)}
        sanPhamSlug={modalProduct?.slug}
        sanPhamData={modalProduct}
      />
    </div>
  );
}

export default HomePage;
