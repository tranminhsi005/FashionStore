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
import {
  luuViTriTruocDangNhap,
  taoStateDangNhap,
} from "../../utils/authRedirect";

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
    "fs-tactile relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0A1A3C]/75 hover:bg-[#0A1A3C]/6 hover:text-[#0A1A3C]";

  return (
    <header className="fixed top-3.5 left-1/2 z-50 w-[min(94vw,880px)] -translate-x-1/2">
      <div className="fs-glass-pill flex h-14 items-center justify-between gap-2 rounded-pill px-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={toggleMenu}
            className={`${iconButtonClass} md:hidden`}
          >
            {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>

          <Link
            to="/"
            title="FashionStore - Trang chủ"
            className="fs-tactile inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span className="font-display text-lg uppercase tracking-[0.06em] text-[#0A1A3C] sm:text-xl">
              FASHION <span className="text-[#FF5B1A]">STORE</span>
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
            <Search size={17} strokeWidth={2} aria-hidden="true" />
          </Link>

          {laQuanTri && (
            <Link
              to="/admin-preview"
              aria-label="Không gian quản trị"
              title="Quản trị"
              className="fs-tactile hidden h-8.5 items-center gap-1.5 rounded-pill border border-[#0A1A3C]/15 bg-[#0A1A3C]/6 px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0A1A3C] hover:bg-[#0A1A3C] hover:text-[#FAFAF8] sm:inline-flex"
            >
              <ShieldCheck size={13} className="text-[#FF5B1A]" aria-hidden="true" />
              <span>Quản trị</span>
            </Link>
          )}

          <Link
            to={duongDanTaiKhoan}
            state={daDangNhap ? undefined : taoStateDangNhap(location)}
            onClick={
              daDangNhap
                ? undefined
                : () => luuViTriTruocDangNhap(location)
            }
            aria-label={daDangNhap ? "Tài khoản của tôi" : "Đăng nhập"}
            title={daDangNhap ? "Tài khoản của tôi" : "Đăng nhập"}
            className={`${iconButtonClass} ${
              daDangNhap ? "bg-[#0A1A3C]/8 text-[#0A1A3C]" : ""
            }`}
          >
            <UserRound size={17} strokeWidth={2} aria-hidden="true" />
          </Link>

          <Link
            to="/gio-hang"
            data-cart-target="true"
            aria-label={`Giỏ hàng, ${tongSoLuong} sản phẩm`}
            title="Giỏ hàng"
            className="fs-tactile relative inline-flex h-9 items-center justify-center gap-2 rounded-pill bg-[#0A1A3C] px-3.5 text-xs font-semibold text-[#FAFAF8] shadow-subtle hover:bg-[#FF5B1A]"
          >
            <ShoppingBag size={14} strokeWidth={2} aria-hidden="true" />
            <span className="hidden sm:inline">Giỏ</span>
            <span
              key={tongSoLuong}
              className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF5B1A] px-1.5 font-mono text-[11px] font-bold text-[#FAFAF8] tabular-nums"
            >
              {tongSoLuong > 99 ? "99+" : tongSoLuong}
            </span>
          </Link>

          {daDangNhap && (
            <button
              type="button"
              onClick={xuLyDangXuat}
              aria-label="Đăng xuất"
              title="Đăng xuất"
              className="fs-tactile hidden h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-danger-bg hover:text-danger md:inline-flex"
            >
              <LogOut size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="fs-glass fs-modal-in mt-2.5 overflow-hidden rounded-card p-4 shadow-elevated md:hidden"
        >
          <Navigation mobile onNavigate={closeMenu} />

          <div className="mt-3 space-y-1 border-t border-line pt-3">
            <Link
              to={duongDanTaiKhoan}
              state={daDangNhap ? undefined : taoStateDangNhap(location)}
              onClick={() => {
                if (!daDangNhap) {
                  luuViTriTruocDangNhap(location);
                }
                closeMenu();
              }}
              className="fs-tactile flex items-center gap-3 rounded-control px-3.5 py-2.5 text-sm font-semibold text-[#0A1A3C]/85 hover:bg-surface-muted hover:text-[#0A1A3C]"
            >
              <UserRound size={16} aria-hidden="true" />
              <span>{daDangNhap ? "Tài khoản của tôi" : "Đăng nhập / Đăng ký"}</span>
            </Link>

            {laQuanTri && (
              <Link
                to="/admin-preview"
                onClick={closeMenu}
                className="fs-tactile flex items-center justify-between rounded-control bg-[#0A1A3C] px-3.5 py-2.5 text-sm font-semibold text-[#FAFAF8]"
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck size={16} className="text-[#FF5B1A]" aria-hidden="true" />
                  <span>Không gian quản trị</span>
                </span>
                <span className="rounded-pill bg-[#FF5B1A] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAFAF8]">
                  ADMIN
                </span>
              </Link>
            )}

            <Link
              to="/gio-hang"
              onClick={closeMenu}
              className="fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold text-[#0A1A3C]/85 hover:bg-surface-muted hover:text-[#0A1A3C]"
            >
              <span className="flex items-center gap-3">
                <ShoppingBag size={16} aria-hidden="true" />
                <span>Giỏ hàng</span>
              </span>
              <span className="rounded-pill bg-[#FF5B1A] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#FAFAF8] tabular-nums">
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
    </header>
  );
}

export default Header;
