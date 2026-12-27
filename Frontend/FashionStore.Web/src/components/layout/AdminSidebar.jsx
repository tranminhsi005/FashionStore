import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  Award,
  Truck,
  Warehouse,
  ClipboardList,
  Ruler,
  Palette,
  Box,
} from "lucide-react";
import { layDanhSachDonHangAdmin } from "../../services/adminOrderService";
import { ADMIN_ORDERS_UPDATED_EVENT } from "../../utils/adminOrders";

const adminMenus = [
  {
    label: "Tổng quan",
    path: "/admin-preview",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Sản phẩm",
    path: "/admin-preview/san-pham",
    icon: Package,
  },
  {
    label: "Đơn hàng",
    path: "/admin-preview/don-hang",
    icon: ClipboardList,
  },
  {
    label: "Vận chuyển",
    path: "/admin-preview/van-chuyen",
    icon: Truck,
  },
  {
    label: "Tồn kho",
    path: "/admin-preview/ton-kho",
    icon: Warehouse,
  },
  {
    label: "Danh mục",
    path: "/admin-preview/danh-muc",
    icon: Tags,
  },
  {
    label: "Thương hiệu",
    path: "/admin-preview/thuong-hieu",
    icon: Award,
  },
  {
    label: "Kích cỡ",
    path: "/admin-preview/kich-co",
    icon: Ruler,
  },
  {
    label: "Màu sắc",
    path: "/admin-preview/mau-sac",
    icon: Palette,
  },
];

function AdminSidebar() {
  const location = useLocation();
  const [pendingOrderCount, setPendingOrderCount] = useState(0);

  useEffect(() => {
    const state = { alive: true };

    async function taiSoDonChoXacNhan() {
      try {
        const ketQua = await layDanhSachDonHangAdmin({
          trang: 1,
          kichThuocTrang: 1,
          trangThai: "cho_xac_nhan",
        });
        if (!state.alive) return;
        setPendingOrderCount(Math.max(0, Number(ketQua?.tongSoBanGhi || 0)));
      } catch {
        // Ignore transient errors so sidebar stays usable
      }
    }

    const handleVisibleOrFocus = () => {
      if (document.visibilityState === "visible") {
        taiSoDonChoXacNhan();
      }
    };

    taiSoDonChoXacNhan();
    window.addEventListener(ADMIN_ORDERS_UPDATED_EVENT, taiSoDonChoXacNhan);
    window.addEventListener("focus", handleVisibleOrFocus);
    document.addEventListener("visibilitychange", handleVisibleOrFocus);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        taiSoDonChoXacNhan();
      }
    }, 30000);

    return () => {
      state.alive = false;
      window.removeEventListener(ADMIN_ORDERS_UPDATED_EVENT, taiSoDonChoXacNhan);
      window.removeEventListener("focus", handleVisibleOrFocus);
      document.removeEventListener("visibilitychange", handleVisibleOrFocus);
      window.clearInterval(intervalId);
    };
  }, [location.pathname]);

  const badgeText = pendingOrderCount > 99 ? "99+" : String(pendingOrderCount);

  return (
    <aside className="z-40 w-full shrink-0 border-b border-[#FAFAF8]/20 bg-[#0A1A3C] text-[#FAFAF8] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-r lg:border-b-0">
      {/* BRAND */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#FAFAF8]/20 px-5">
        <Link
          to="/admin-preview"
          className="inline-flex items-center gap-2.5"
          aria-label="FashionStore Creator Console"
        >
          <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[#FAFAF8] font-display text-sm font-bold text-[#0A1A3C]">
            FS
            <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0A1A3C] bg-[#FF5B1A]" />
          </span>
          <div>
            <p className="font-display text-base font-bold leading-none tracking-tight text-white">
              FASHION<span className="text-[#FF5B1A]">STORE</span>
            </p>
            <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAFAF8]/80">
              Creator Console
            </p>
          </div>
        </Link>
      </div>

      {/* MENU */}
      <nav
        aria-label="Điều hướng quản trị"
        className="flex gap-1.5 overflow-x-auto px-3 py-2.5 lg:block lg:flex-1 lg:space-y-1 lg:overflow-x-hidden lg:overflow-y-auto lg:p-3.5"
      >
        <p className="hidden px-3 pt-2 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45 lg:block">
          Điều hành Studio
        </p>

        {adminMenus.map((item) => {
          const Icon = item.icon;
          const isOrdersItem = item.path === "/admin-preview/don-hang";
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `fs-tactile flex shrink-0 items-center justify-between gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                  isActive
                    ? "bg-[#FF5B1A] font-bold text-white shadow-subtle"
                    : "text-[#FAFAF8]/80 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      size={16}
                      aria-hidden="true"
                      className={isActive ? "text-white" : "text-[#FAFAF8]/65"}
                    />
                    <span>{item.label}</span>
                  </span>
                  {isOrdersItem && pendingOrderCount > 0 && (
                    <span
                      aria-label={`${pendingOrderCount} đơn hàng chờ xác nhận`}
                      title={`${pendingOrderCount} đơn hàng chờ xác nhận`}
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold tabular-nums ${
                        isActive
                          ? "bg-white text-[#FF5B1A]"
                          : "bg-[#FF5B1A] text-white shadow-subtle"
                      }`}
                    >
                      {badgeText}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div className="mt-auto hidden shrink-0 border-t border-[#FAFAF8]/20 p-4 lg:block">
        <div className="rounded-2xl border border-[#FAFAF8]/20 bg-[#060F26] px-3.5 py-3">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FF5B1A]">
            <Box size={13} aria-hidden="true" />
            <span>Cloud Storage Active</span>
          </div>
          <p className="mt-1 text-xs text-[#FAFAF8]/80">
            Hỗ trợ lưu trữ hình ảnh và mô hình .glb trên đám mây.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
