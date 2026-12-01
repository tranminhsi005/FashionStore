import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Layers3,
  Scissors,
  Compass,
} from "lucide-react";
import { Reveal, Tilt3DCard } from "../../components/ui";

const SHOWCASE_CARDS = [
  {
    number: "01",
    title: "Everyday Form",
    tag: "Essentials",
    desc: "Những thiết kế linh hoạt, dễ phối lớp và giữ trọn phom dáng chuẩn mực trong mọi khoảnh khắc.",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Quiet Statement",
    tag: "Minimalism",
    desc: "Đường cắt tinh gọn, bảng màu trung tính có chiều sâu và chất liệu được tuyển chọn kỹ lưỡng.",
    icon: Scissors,
  },
  {
    number: "03",
    title: "Modern Utility",
    tag: "Contemporary",
    desc: "Cân bằng giữa tính ứng dụng hằng ngày và ngôn ngữ thiết kế đương đại tinh tế.",
    icon: Compass,
  },
];

const PRINCIPLES = [
  {
    number: "01",
    title: "Thiết kế có chủ đích",
    desc: "Tiết chế chi tiết thừa để tôn lên đường nét, tỷ lệ và chất liệu vải.",
  },
  {
    number: "02",
    title: "Tính ứng dụng bền vững",
    desc: "Dễ dàng kết hợp trong nhiều bối cảnh từ công sở đến những buổi gặp gỡ cuối tuần.",
  },
  {
    number: "03",
    title: "Bản sắc cá nhân",
    desc: "Trang phục làm nền cho thần thái tự nhiên và phong cách riêng của người mặc.",
  },
];

const TICKER_TEXT =
  "FORM FOLLOWS FEELING  ·  MODERN WARDROBE  ·  CURATED FABRICS  ·  FASHIONSTORE ATELIER  ·  ";

const EASE = [0.22, 1, 0.36, 1];

export default function HomePage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="bg-paper text-ink">
      {/* HERO SECTION */}
      <section className="overflow-x-clip border-b border-line bg-surface">
        <div className="container-shell grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="flex flex-col items-start"
          >
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
              className="eyebrow"
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>Bộ sưu tập Xuân / Hạ 2026</span>
            </motion.p>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
              className="editorial-title mt-5"
            >
              Phong cách
              <br />
              bắt đầu từ sự
              <br />
              <span className="italic text-accent">tinh giản.</span>
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted"
            >
              Tủ đồ hiện đại được xây dựng từ những lựa chọn có chủ đích. Khám phá
              phom dáng chuẩn mực, chất liệu tuyển chọn và cảm hứng thời trang đồng
              hành cùng bạn mỗi ngày.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                to="/san-pham"
                className="inline-flex h-12 items-center gap-2.5 rounded-control bg-ink px-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-card"
              >
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <Link
                to="/#about"
                className="inline-flex h-12 items-center gap-2 rounded-control border border-line-strong bg-surface px-6 text-sm font-medium text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-dark"
              >
                <span>Câu chuyện thương hiệu</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.36 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6 text-xs font-medium text-muted"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-accent" aria-hidden="true" />
                Chất liệu tuyển chọn
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck size={16} className="text-accent" aria-hidden="true" />
                Giao hàng toàn quốc
              </span>
            </motion.div>
          </motion.div>

          {/* 3D INTERACTIVE EDITORIAL LOOKBOOK OBJECT */}
          <motion.div
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, rotateY: -8, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -16, rotateY: 6, scale: 0.96 }
            }
            transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
            style={{ perspective: "1200px" }}
            className="mx-auto w-full max-w-md lg:max-w-none"
          >
            <Tilt3DCard maxTilt={11} perspective={1200}>
              <div
                style={{ transformStyle: "preserve-3d" }}
                className="relative rounded-card border border-line bg-paper-dark p-6 shadow-elevated sm:p-8"
              >
                {/* Top metadata bar */}
                <div
                  style={{ transform: "translateZ(18px)" }}
                  className="flex items-center justify-between border-b border-line pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                >
                  <span>FS — EDITION 2026</span>
                  <span>01 / 03</span>
                </div>

                {/* Elevated 3D inner plinth */}
                <div
                  style={{
                    transform: "translateZ(30px)",
                    transformStyle: "preserve-3d",
                  }}
                  className="relative my-8 flex aspect-square flex-col items-center justify-center rounded-control border border-line bg-surface px-6 text-center shadow-card"
                >
                  {/* Subtle rotating 3D architectural ring */}
                  <motion.div
                    aria-hidden="true"
                    animate={reduceMotion ? undefined : { rotate: 360 }}
                    transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute h-[74%] w-[74%] rounded-full border border-dashed border-accent/25"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={reduceMotion ? undefined : { rotate: -360 }}
                    transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute h-[58%] w-[58%] rounded-full border border-line"
                  />

                  <span
                    style={{ transform: "translateZ(18px)" }}
                    className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent"
                  >
                    Atelier Study
                  </span>

                  <motion.p
                    style={{ transform: "translateZ(42px)" }}
                    animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="mt-3 font-display text-[clamp(5.5rem,12vw,8.5rem)] font-semibold leading-none tracking-tight text-ink-strong drop-shadow-[0_14px_20px_rgba(28,25,23,0.12)]"
                  >
                    F<span className="text-accent">.</span>
                  </motion.p>

                  <p
                    style={{ transform: "translateZ(20px)" }}
                    className="mt-4 max-w-[240px] text-xs leading-relaxed text-muted"
                  >
                    Tối giản đường nét, tập trung vào tỷ lệ và trải nghiệm mặc
                    thoải mái suốt cả ngày.
                  </p>
                </div>

                {/* Floating 3D depth tag (top right) */}
                <motion.div
                  aria-hidden="true"
                  style={{ transform: "translateZ(52px)" }}
                  animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                  transition={{
                    duration: 4.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute -right-2 top-14 hidden rounded-control border border-line bg-surface/95 px-3.5 py-2 shadow-card backdrop-blur-xs sm:block"
                >
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">
                    3D Atelier
                  </p>
                  <p className="text-xs font-semibold text-ink-strong">
                    Crafted Silhouette
                  </p>
                </motion.div>

                {/* Bottom bar */}
                <div
                  style={{ transform: "translateZ(22px)" }}
                  className="flex items-end justify-between border-t border-line pt-4"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      Triết lý thiết kế
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-ink-strong">
                      Less, but considered.
                    </p>
                  </div>
                  <Link
                    to="/san-pham"
                    className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                  >
                    <span>Xem ngay</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </section>

      {/* SUBTLE EDITORIAL TICKER */}
      <div
        className="overflow-hidden border-b border-line bg-paper-dark"
        aria-hidden="true"
      >
        <div className="marquee-track whitespace-nowrap py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
          <span>{TICKER_TEXT.repeat(3)}</span>
          <span>{TICKER_TEXT.repeat(3)}</span>
        </div>
      </div>

      {/* CURATED PILLARS */}
      <section className="section-spacing">
        <div className="container-shell">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">A Wardrobe With Intention</p>
              <h2 className="section-heading mt-3 max-w-xl">
                Một diện mạo chỉn chu,
                <br />
                <span className="italic text-muted">một cảm giác tự tại.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Không chạy theo mọi xu hướng ngắn hạn. Chúng tôi tập trung vào những
              thiết kế có thể đồng hành cùng bạn qua nhiều mùa.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SHOWCASE_CARDS.map((card, index) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.number} delay={index * 0.08} className="h-full">
                  <Tilt3DCard maxTilt={7} className="rounded-card">
                    <Link
                      to="/san-pham"
                      style={{ transformStyle: "preserve-3d" }}
                      className="group surface-card flex h-full flex-col justify-between p-7 transition-shadow duration-300 hover:border-line-strong hover:shadow-elevated"
                    >
                      <div
                        style={{ transform: "translateZ(14px)" }}
                        className="flex items-center justify-between"
                      >
                        <span className="font-mono text-xs font-medium text-muted">
                          /{card.number}
                        </span>
                        <span className="grid h-10 w-10 place-items-center rounded-control border border-line bg-paper-dark text-ink transition-colors group-hover:border-accent/40 group-hover:text-accent">
                          <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                        </span>
                      </div>

                      <div
                        style={{ transform: "translateZ(20px)" }}
                        className="mt-10"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                          {card.tag}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <h3 className="font-display text-2xl font-semibold text-ink-strong">
                            {card.title}
                          </h3>
                          <ArrowUpRight
                            size={18}
                            aria-hidden="true"
                            className="shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                          />
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted">
                          {card.desc}
                        </p>
                      </div>
                    </Link>
                  </Tilt3DCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="scroll-mt-24 border-y border-line bg-surface section-spacing"
      >
        <div className="container-shell grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <p className="eyebrow">Về FashionStore</p>
            <h2 className="section-heading mt-3">
              Không cần quá nhiều,
              <br />
              <span className="italic text-accent">chỉ cần đủ tinh tế.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
              FashionStore tin rằng phong cách tốt không nằm ở số lượng trang phục bạn
              sở hữu, mà ở sự tự tin khi bạn khoác lên mình món đồ phù hợp. Từng sản
              phẩm được chọn lọc với tinh thần hiện đại, dễ ứng dụng và bền dáng.
            </p>
            <Link
              to="/san-pham"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              <span>Tìm phong cách của bạn</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>

          <Reveal delay={0.1}>
            <Tilt3DCard maxTilt={5} className="rounded-card">
              <div className="surface-muted p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-line pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <span>FashionStore / Nguyên tắc</span>
                  <span>Est. 2026</span>
                </div>

                <div className="divide-y divide-line">
                  {PRINCIPLES.map((item) => (
                    <div
                      key={item.number}
                      className="grid grid-cols-[40px_1fr] gap-4 py-5"
                    >
                      <span className="font-mono text-xs font-semibold text-accent">
                        {item.number}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-ink-strong">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Tilt3DCard>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section-spacing">
        <div className="container-shell">
          <Reveal>
            <Tilt3DCard maxTilt={3.5} className="rounded-card">
              <div className="surface-card px-6 py-14 text-center sm:px-12 sm:py-20">
                <p className="eyebrow justify-center">Bộ sưu tập sẵn sàng</p>
                <h2 className="section-heading mx-auto mt-3 max-w-2xl">
                  Bắt đầu từ một lựa chọn{" "}
                  <span className="italic text-accent">vừa vặn với bạn.</span>
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted">
                  Khám phá danh mục sản phẩm mới nhất với đầy đủ kích cỡ, màu sắc và
                  thông tin chất liệu chi tiết.
                </p>
                <div className="mt-8">
                  <Link
                    to="/san-pham"
                    className="inline-flex h-12 items-center gap-2.5 rounded-control bg-ink px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-card"
                  >
                    <span>Khám phá sản phẩm</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Tilt3DCard>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
