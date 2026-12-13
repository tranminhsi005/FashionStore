import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

gsap.registerPlugin(ScrollTrigger);

function Footer() {
  const { daDangNhap } = useAuth();
  const location = useLocation();
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    const footer = footerRef.current;
    if (!wordmark || !footer) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      wordmark.style.backgroundSize = "100% 100%";
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordmark,
        { backgroundSize: "0% 100%" },
        {
          backgroundSize: "100% 100%",
          ease: "none",
          scrollTrigger: {
            trigger: footer,
            start: "top 90%",
            end: "top 38%",
            scrub: 0.6,
          },
        },
      );
    }, footerRef);

    return () => ctx.revert();
  }, [location.pathname]);

  function veDauTrang() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer
      ref={footerRef}
      className="relative z-20 border-t border-[#0A1A3C]/12 bg-[#FAFAF8] px-6 pt-16 pb-10 text-[#0A1A3C] sm:pt-24 sm:pb-12"
    >
      <div className="mx-auto max-w-[1220px]">
        <h2
          ref={wordmarkRef}
          className="fs-footer-wordmark font-display text-center uppercase leading-[0.86] tracking-[0.02em] select-none"
          style={{
            fontSize: "clamp(3.2rem, 14.5vw, 15vw)",
            paddingTop: "0.08em",
          }}
        >
          FASHION STORE
        </h2>

        <div className="mt-14 grid gap-8 border-t border-[#0A1A3C]/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              to="/"
              className="font-display text-lg uppercase tracking-wider text-[#0A1A3C]"
            >
              FASHION <span className="text-[#FF5B1A]">STORE</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#0A1A3C]/68">
              Mặc đẹp mỗi ngày — Bộ sưu tập vòm cổ điển, chất liệu tuyển chọn và trải nghiệm 3D trực quan.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-pill border border-[#0A1A3C]/14 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#0A1A3C]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#FF5B1A]"
                aria-hidden="true"
              />
              <span>SS26 ATELIER · VIETNAM</span>
            </div>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1A3C]/50">
              Khám phá
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#0A1A3C]/80">
              <li>
                <Link to="/#story" className="transition-colors hover:text-[#FF5B1A]">
                  Phối đồ theo dịp
                </Link>
              </li>
              <li>
                <Link to="/#carousel-360" className="transition-colors hover:text-[#FF5B1A]">
                  Vòng xoay 360°
                </Link>
              </li>
              <li>
                <Link to="/#studio" className="transition-colors hover:text-[#FF5B1A]">
                  Phòng thử đồ 3D
                </Link>
              </li>
              <li>
                <Link to="/san-pham" className="transition-colors hover:text-[#FF5B1A]">
                  Bộ sưu tập sản phẩm
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1A3C]/50">
              Thành viên
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#0A1A3C]/80">
              {daDangNhap ? (
                <>
                  <li>
                    <Link to="/tai-khoan" className="transition-colors hover:text-[#FF5B1A]">
                      Hồ sơ cá nhân
                    </Link>
                  </li>
                  <li>
                    <Link to="/don-hang" className="transition-colors hover:text-[#FF5B1A]">
                      Theo dõi đơn hàng
                    </Link>
                  </li>
                  <li>
                    <Link to="/dia-chi" className="transition-colors hover:text-[#FF5B1A]">
                      Sổ địa chỉ nhận hàng
                    </Link>
                  </li>
                  <li>
                    <Link to="/gio-hang" className="transition-colors hover:text-[#FF5B1A]">
                      Giỏ hàng của tôi
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/dang-nhap" className="transition-colors hover:text-[#FF5B1A]">
                      Đăng nhập
                    </Link>
                  </li>
                  <li>
                    <Link to="/dang-ky" className="transition-colors hover:text-[#FF5B1A]">
                      Đăng ký tài khoản Gmail
                    </Link>
                  </li>
                  <li>
                    <Link to="/gio-hang" className="transition-colors hover:text-[#FF5B1A]">
                      Giỏ hàng
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1A3C]/50">
              Liên hệ & Studio
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#0A1A3C]/70">
              Hotline: <strong className="font-semibold text-[#0A1A3C]">1900 8868</strong>
              <br />
              Instagram: <strong className="font-semibold text-[#0A1A3C]">@fashionstore.vn</strong>
            </p>
            <button
              type="button"
              data-magnetic="true"
              onClick={veDauTrang}
              className="fs-tactile mt-4 inline-flex items-center gap-2 rounded-pill border border-[#0A1A3C]/18 bg-white px-4 py-2 text-xs font-semibold text-[#0A1A3C] hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
            >
              <span>Cuộn lên đầu trang</span>
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#0A1A3C]/10 pt-6 text-xs text-[#0A1A3C]/58">
          <span>© 2026 FashionStore Vietnam</span>
          <span>Hotline 1900 8868 · Instagram @fashionstore.vn · COD & Đổi trả 30 ngày</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
