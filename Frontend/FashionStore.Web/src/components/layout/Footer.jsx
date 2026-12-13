import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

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

    const updateWordmarkFill = () => {
      const rect = footer.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.92;
      const end = vh * 0.42;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      wordmark.style.backgroundSize = `${Math.round(progress * 100)}% 100%`;
    };

    updateWordmarkFill();
    window.addEventListener("scroll", updateWordmarkFill, { passive: true });
    window.addEventListener("resize", updateWordmarkFill, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateWordmarkFill);
      window.removeEventListener("resize", updateWordmarkFill);
    };
  }, [location.pathname]);

  function veDauTrang() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer
      ref={footerRef}
      className="relative z-20 border-t border-[#0A1A3C]/10 bg-[#FAFAF8] px-6 pt-16 pb-10 text-[#0A1A3C] sm:pt-20 sm:pb-12"
    >
      <div className="mx-auto max-w-[1160px]">
        {/* Giant out-filled Anton brand wordmark matching reference */}
        <h2
          ref={wordmarkRef}
          className="fs-footer-wordmark font-display text-center uppercase leading-[0.86] tracking-[0.02em] select-none"
          style={{ fontSize: "clamp(3.1rem, 11.5vw, 11.2rem)" }}
        >
          FASHION STORE
        </h2>

        {/* Clean multi-column links */}
        <div className="mt-14 grid gap-8 border-t border-[#0A1A3C]/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="font-display text-lg uppercase tracking-wider text-[#0A1A3C]">
              FASHION <span className="text-[#FF5B1A]">STORE</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#0A1A3C]/65">
              Thời trang đương đại lấy cảm hứng từ kiến trúc vòm, phom dáng chuẩn mực và trải nghiệm thử đồ 3D trực quan.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-pill border border-[#0A1A3C]/12 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#0A1A3C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5B1A]" aria-hidden="true" />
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
                <Link to="/#studio" className="transition-colors hover:text-[#FF5B1A]">
                  Phòng thử đồ 3D
                </Link>
              </li>
              <li>
                <Link to="/san-pham" className="transition-colors hover:text-[#FF5B1A]">
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link to="/#offer" className="transition-colors hover:text-[#FF5B1A]">
                  Ưu đãi mùa hè -30%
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
              Chăm sóc & Atelier
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#0A1A3C]/65">
              Miễn phí giao hàng đơn từ 799K · Đổi size linh hoạt trong 30 ngày · Xác nhận đơn hàng tự động qua email.
            </p>
            <button
              type="button"
              onClick={veDauTrang}
              className="fs-tactile mt-4 inline-flex items-center gap-2 rounded-pill border border-[#0A1A3C]/18 bg-white px-4 py-2 text-xs font-semibold text-[#0A1A3C] hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
            >
              <span>Cuộn lên đầu trang</span>
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#0A1A3C]/10 pt-6 text-xs text-[#0A1A3C]/55">
          <span>© 2026 FashionStore Vietnam</span>
          <span className="font-medium tracking-wide">
            Lụa · Linen · Taffeta · 3D Atelier
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
