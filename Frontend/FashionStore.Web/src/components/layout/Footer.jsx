import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowUp, Sparkles } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

function Footer() {
  const { daDangNhap } = useAuth();

  function veDauTrang() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="mt-12 border-t border-surface-dark-border bg-surface-dark text-white">
      <div className="container-shell py-14 md:py-20">
        {/* Bold Bento statement */}
        <div className="fs-studio-grid-dark grid gap-8 rounded-bento border border-surface-dark-border bg-surface-dark-elevated p-7 sm:p-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-pill bg-lime px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
              <Sparkles size={13} aria-hidden="true" />
              <span>FashionStore // SS26</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl">
              Phong cách hiện đại.
              <br />
              <span className="text-flame">Trực quan</span> trong từng chi tiết.
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end lg:text-right">
            <p className="max-w-sm text-sm leading-relaxed text-white/75">
              Tủ đồ đương đại với phom dáng chuẩn mực, chất liệu tuyển chọn kỹ
              lưỡng và trải nghiệm mua sắm sống động trên mọi thiết bị.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/san-pham"
                className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-lime px-5 text-sm font-bold text-ink hover:bg-lime-strong"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/#about"
                className="fs-tactile inline-flex h-11 items-center gap-1.5 rounded-pill border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white hover:border-white/40 hover:bg-white/10"
              >
                <span>Về thương hiệu</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-white font-display text-sm font-bold text-ink">
                FS
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface-dark bg-flame" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                FASHION<span className="text-flame">STORE</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Thời trang đương đại dành cho những người đề cao phom dáng, chất
              liệu và bản sắc cá nhân.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-pill border border-white/12 bg-white/5 px-3 py-1 font-mono text-[11px] text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
              <span>NEW COLLECTION · 2026</span>
            </div>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/55">
              Khám phá
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-white/80">
              <li>
                <Link to="/" className="transition-colors hover:text-lime">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/san-pham" className="transition-colors hover:text-lime">
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link to="/#about" className="transition-colors hover:text-lime">
                  Về thương hiệu
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/55">
              Thành viên
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-white/80">
              {daDangNhap ? (
                <>
                  <li>
                    <Link to="/tai-khoan" className="transition-colors hover:text-lime">
                      Hồ sơ cá nhân
                    </Link>
                  </li>
                  <li>
                    <Link to="/don-hang" className="transition-colors hover:text-lime">
                      Theo dõi đơn hàng
                    </Link>
                  </li>
                  <li>
                    <Link to="/dia-chi" className="transition-colors hover:text-lime">
                      Sổ địa chỉ nhận hàng
                    </Link>
                  </li>
                  <li>
                    <Link to="/gio-hang" className="transition-colors hover:text-lime">
                      Giỏ hàng của tôi
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/dang-nhap" className="transition-colors hover:text-lime">
                      Đăng nhập
                    </Link>
                  </li>
                  <li>
                    <Link to="/dang-ky" className="transition-colors hover:text-lime">
                      Đăng ký thành viên mới
                    </Link>
                  </li>
                  <li>
                    <Link to="/gio-hang" className="transition-colors hover:text-lime">
                      Giỏ hàng
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/55">
              Điều hướng nhanh
            </p>
            <p className="mt-4 text-xs leading-relaxed text-white/60">
              Hỗ trợ xem chi tiết sản phẩm trực quan, chọn kích cỡ nhanh chóng
              và đặt hàng tiện lợi trên mọi thiết bị.
            </p>
            <button
              type="button"
              onClick={veDauTrang}
              className="fs-tactile mt-4 inline-flex items-center gap-2 rounded-pill border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-lime hover:text-lime"
            >
              <span>Cuộn lên đầu trang</span>
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-xs text-white/55">
          <span>© 2026 FASHIONSTORE. ALL RIGHTS RESERVED.</span>
          <span>CONTEMPORARY FASHION · VIETNAM</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
