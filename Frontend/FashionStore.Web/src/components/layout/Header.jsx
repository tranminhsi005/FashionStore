import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
  const location = useLocation();
  const navigate = useNavigate();
  const { tongSoLuong } = useCart();
  const { daDangNhap, coVaiTro, dangXuat } = useAuth();

  const routeKey = `${location.pathname}${location.search}`;
  const [openedAtRoute, setOpenedAtRoute] = useState(null);
  const menuOpen = openedAtRoute === routeKey;

  const laQuanTri = daDangNhap && coVaiTro("quan_tri_vien");
  const duongDanTaiKhoan = daDangNhap ? "/tai-khoan" : "/dang-nhap";

  function toggleMenu() {
    setOpenedAtRoute((prev) => (prev === routeKey ? null : routeKey));
  }

  function closeMenu() {
    setOpenedAtRoute(null);
  }

  async function xuLyDangXuat() {
    await dangXuat();
    closeMenu();
    navigate("/", { replace: true });
  }

  const iconButtonClass =
    "fs-tactile relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-[#162A45]";

  return (
    <header className="sticky top-0 z-50">
      {/* Floating Ivory pill header */}
      <div className="container-shell pt-3 pb-2">
        <div className="fs-glass-pill flex h-16 items-center justify-between gap-3 rounded-pill px-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={toggleMenu}
              className={`${iconButtonClass} md:hidden`}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>

            <Link
              to="/"
              title="FashionStore - Trang chủ"
              className="fs-tactile inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className="relative grid h-9 w-9 place-items-center rounded-full bg-[#162A45] font-display text-sm font-bold tracking-tight text-[#FCFCF2] shadow-subtle"
              >
                FS
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#FCFCF2] bg-[#C94D14]" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink-strong sm:text-xl">
                FASHION<span className="text-[#C94D14]">STORE</span>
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
              title="Tìm kiếm & lọc sản phẩm"
              className={iconButtonClass}
            >
              <Search size={18} strokeWidth={2} aria-hidden="true" />
            </Link>

            {laQuanTri && (
              <Link
                to="/admin-preview"
                aria-label="Không gian quản trị"
                title="Quản trị"
                className="fs-tactile hidden sm:inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#162A45] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white shadow-subtle hover:bg-[#0E1C30]"
              >
                <ShieldCheck size={14} className="text-[#F47C2C]" aria-hidden="true" />
                <span>Quản trị</span>
              </Link>
            )}

            <Link
              to={duongDanTaiKhoan}
              aria-label={daDangNhap ? "Tài khoản của tôi" : "Đăng nhập"}
              title={daDangNhap ? "Tài khoản của tôi" : "Đăng nhập"}
              className={`${iconButtonClass} ${
                daDangNhap ? "bg-surface-muted text-[#162A45]" : ""
              }`}
            >
              <UserRound size={18} strokeWidth={2} aria-hidden="true" />
            </Link>

            <Link
              to="/gio-hang"
              aria-label={`Giỏ hàng, ${tongSoLuong} sản phẩm`}
              title="Giỏ hàng"
              className="fs-tactile relative inline-flex h-10 items-center justify-center gap-1.5 rounded-pill bg-[#C94D14] px-3.5 text-xs font-semibold text-white shadow-glow-flame hover:bg-[#A63D0D]"
            >
              <ShoppingBag size={16} strokeWidth={2} aria-hidden="true" />
              <span className="font-mono tabular-nums">
                {tongSoLuong > 99 ? "99+" : tongSoLuong}
              </span>
              {tongSoLuong > 0 && (
                <span
                  key={tongSoLuong}
                  aria-hidden="true"
                  className="fs-pop-in absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#FCFCF2] bg-[#162A45]"
                />
              )}
            </Link>

            {daDangNhap && (
              <button
                type="button"
                onClick={xuLyDangXuat}
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className="fs-tactile hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-danger-bg hover:text-danger"
              >
                <LogOut size={17} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="fs-modal-in mt-2 overflow-hidden rounded-card border border-line bg-surface p-4 shadow-elevated md:hidden"
          >
            <Navigation mobile onNavigate={closeMenu} />

            <div className="mt-3 space-y-1 border-t border-line pt-3">
              <Link
                to={duongDanTaiKhoan}
                onClick={closeMenu}
                className="fs-tactile flex items-center gap-3 rounded-control px-3.5 py-2.5 text-sm font-semibold text-ink-secondary hover:bg-surface-muted hover:text-[#162A45]"
              >
                <UserRound size={16} aria-hidden="true" />
                <span>{daDangNhap ? "Tài khoản của tôi" : "Đăng nhập / Đăng ký"}</span>
              </Link>

              {laQuanTri && (
                <Link
                  to="/admin-preview"
                  onClick={closeMenu}
                  className="fs-tactile flex items-center justify-between rounded-control bg-[#162A45] px-3.5 py-2.5 text-sm font-semibold text-white"
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck size={16} className="text-[#F47C2C]" aria-hidden="true" />
                    <span>Không gian quản trị</span>
                  </span>
                  <span className="rounded-pill bg-[#C94D14] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    ADMIN
                  </span>
                </Link>
              )}

              <Link
                to="/gio-hang"
                onClick={closeMenu}
                className="fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold text-ink-secondary hover:bg-surface-muted hover:text-[#162A45]"
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag size={16} aria-hidden="true" />
                  <span>Giỏ hàng</span>
                </span>
                <span className="rounded-pill bg-[#162A45] px-2.5 py-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                  {tongSoLuong}
                </span>
              </Link>

              {daDangNhap && (
                <button
                  type="button"
                  onClick={xuLyDangXuat}
                  className="fs-tactile flex w-full items-center gap-3 rounded-control px-3.5 py-2.5 text-left text-sm font-semibold text-danger hover:bg-danger-bg"
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>Đăng xuất</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
