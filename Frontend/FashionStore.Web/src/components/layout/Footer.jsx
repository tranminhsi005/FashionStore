import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

function Footer() {
  const { daDangNhap } = useAuth();

  function veDauTrang() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="border-t border-line bg-ink text-paper">
      <div className="container-shell py-14 md:py-20">
        {/* Editorial banner */}
        <div className="grid gap-8 border-b border-white/12 pb-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
              FashionStore Editorial
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.05] text-white sm:text-5xl">
              Tối giản trong phom dáng,
              <br />
              <span className="italic text-stone-300">tinh tế trong từng chất liệu.</span>
            </h2>
          </div>

          <div className="lg:justify-self-end lg:max-w-sm">
            <p className="text-sm leading-relaxed text-stone-300">
              Phong cách bền vững bắt đầu từ những thiết kế vừa vặn, dễ phối và đồng hành
              cùng bạn qua nhiều mùa.
            </p>
            <Link
              to="/san-pham"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-accent-soft"
            >
              <span>Khám phá bộ sưu tập</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-control bg-white font-display text-lg font-semibold text-ink">
                F<span className="text-accent">.</span>
              </span>
              <span className="font-display text-lg font-semibold tracking-[0.14em] text-white">
                FASHIONSTORE
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Thời trang đương đại dành cho những người đề cao sự chỉn chu và thoải mái.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">
              Khám phá
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-300">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/san-pham" className="transition-colors hover:text-white">
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link to="/#about" className="transition-colors hover:text-white">
                  Về thương hiệu
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">
              Tài khoản
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-300">
              {daDangNhap ? (
                <>
                  <li>
                    <Link to="/tai-khoan" className="transition-colors hover:text-white">
                      Hồ sơ cá nhân
                    </Link>
                  </li>
                  <li>
                    <Link to="/don-hang" className="transition-colors hover:text-white">
                      Đơn hàng của tôi
                    </Link>
                  </li>
                  <li>
                    <Link to="/dia-chi" className="transition-colors hover:text-white">
                      Sổ địa chỉ
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/dang-nhap" className="transition-colors hover:text-white">
                      Đăng nhập
                    </Link>
                  </li>
                  <li>
                    <Link to="/dang-ky" className="transition-colors hover:text-white">
                      Tạo tài khoản
                    </Link>
                  </li>
                  <li>
                    <Link to="/gio-hang" className="transition-colors hover:text-white">
                      Giỏ hàng
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">
              Điều hướng
            </p>
            <button
              type="button"
              onClick={veDauTrang}
              className="mt-4 inline-flex items-center gap-2 rounded-control border border-white/15 px-3.5 py-2 text-xs font-medium text-stone-200 transition-colors hover:border-white/40 hover:text-white"
            >
              <span>Về đầu trang</span>
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-stone-400">
          <span>© 2026 FashionStore. Bảo lưu mọi quyền.</span>
          <span>Digital Atelier · Vietnam</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
