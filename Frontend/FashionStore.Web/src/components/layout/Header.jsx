import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import Navigation from "./Navigation";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { tongSoLuong } = useCart();
  const { daDangNhap, coVaiTro, dangXuat } = useAuth();

  const laQuanTri = daDangNhap && coVaiTro("quan_tri_vien");
  const duongDanTaiKhoan = daDangNhap ? "/tai-khoan" : "/dang-nhap";

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  async function xuLyDangXuat() {
    await dangXuat();
    setMenuOpen(false);
    navigate("/", { replace: true });
  }

  const iconButtonClass =
    "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors duration-200 hover:bg-paper-dark hover:text-ink";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/92 backdrop-blur-md">
      {/* Subtle editorial announcement bar */}
      <div className="bg-ink text-paper">
        <div className="container-shell flex min-h-8 items-center justify-center gap-2 py-1 text-center text-[11px] font-medium tracking-[0.14em] uppercase">
          <span className="text-accent-soft">FashionStore Atelier</span>
          <span className="opacity-35" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline opacity-85">
            Bộ sưu tập mới — Thiết kế tối giản, chất liệu tuyển chọn
          </span>
          <span className="sm:hidden opacity-85">Bộ sưu tập mới 2026</span>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="container-shell flex h-16 items-center justify-between gap-4 md:h-[72px]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((value) => !value)}
            className={`${iconButtonClass} md:hidden`}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2.5 whitespace-nowrap"
            aria-label="FashionStore - Trang chủ"
          >
            <span className="grid h-8 w-8 place-items-center rounded-control bg-ink font-display text-lg font-semibold text-white">
              F<span className="text-accent-soft">.</span>
            </span>
            <span className="font-display text-lg font-semibold tracking-[0.14em] text-ink-strong sm:text-xl">
              FASHIONSTORE
            </span>
          </Link>
        </div>

        <div className="hidden md:block">
          <Navigation />
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <Link
            to="/san-pham"
            aria-label="Tìm kiếm sản phẩm"
            className={iconButtonClass}
          >
            <Search size={19} strokeWidth={1.75} aria-hidden="true" />
          </Link>

          {laQuanTri && (
            <Link
              to="/admin-preview"
              aria-label="Không gian quản trị"
              title="Quản trị"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-paper-dark px-3 text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Quản trị</span>
            </Link>
          )}

          <Link
            to={duongDanTaiKhoan}
            aria-label={daDangNhap ? "Tài khoản của tôi" : "Đăng nhập"}
            title={daDangNhap ? "Tài khoản của tôi" : "Đăng nhập"}
            className={iconButtonClass}
          >
            <UserRound size={19} strokeWidth={1.75} aria-hidden="true" />
          </Link>

          <Link
            to="/gio-hang"
            aria-label={`Giỏ hàng, ${tongSoLuong} sản phẩm`}
            title="Giỏ hàng"
            className={iconButtonClass}
          >
            <ShoppingBag size={19} strokeWidth={1.75} aria-hidden="true" />
            <AnimatePresence>
              {tongSoLuong > 0 && (
                <motion.span
                  key={tongSoLuong}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white tabular-nums"
                >
                  {tongSoLuong > 99 ? "99+" : tongSoLuong}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          {daDangNhap && (
            <button
              type="button"
              onClick={xuLyDangXuat}
              aria-label="Đăng xuất"
              title="Đăng xuất"
              className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger-bg hover:text-danger"
            >
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-surface md:hidden"
          >
            <div className="container-shell py-4">
              <Navigation mobile onNavigate={() => setMenuOpen(false)} />

              <div className="mt-4 space-y-1 border-t border-line pt-4">
                <Link
                  to={duongDanTaiKhoan}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-paper-dark hover:text-ink"
                >
                  <UserRound size={16} aria-hidden="true" />
                  <span>{daDangNhap ? "Tài khoản của tôi" : "Đăng nhập / Đăng ký"}</span>
                </Link>

                {laQuanTri && (
                  <Link
                    to="/admin-preview"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-paper-dark hover:text-ink"
                  >
                    <ShieldCheck size={16} aria-hidden="true" />
                    <span>Không gian quản trị</span>
                  </Link>
                )}

                <Link
                  to="/gio-hang"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-control px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-paper-dark hover:text-ink"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag size={16} aria-hidden="true" />
                    <span>Giỏ hàng</span>
                  </span>
                  <span className="rounded-full bg-paper-dark px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
                    {tongSoLuong}
                  </span>
                </Link>

                {daDangNhap && (
                  <button
                    type="button"
                    onClick={xuLyDangXuat}
                    className="flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-bg"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;
