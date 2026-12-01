import { Link, NavLink } from "react-router-dom";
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
} from "lucide-react";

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
  {
    label: "Tồn kho",
    path: "/admin-preview/ton-kho",
    icon: Warehouse,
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
];

function AdminSidebar() {
  return (
    <aside className="z-40 w-full shrink-0 border-b border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:flex-col lg:border-b-0 lg:border-r">
      {/* BRAND */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
        <Link
          to="/admin-preview"
          className="inline-flex items-center gap-2.5"
          aria-label="FashionStore Admin"
        >
          <span className="grid h-8 w-8 place-items-center rounded-control bg-ink font-display text-lg font-semibold text-white">
            F<span className="text-accent-soft">.</span>
          </span>
          <div>
            <p className="font-display text-base font-semibold leading-none tracking-[0.12em] text-ink-strong">
              FASHIONSTORE
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              Admin Console
            </p>
          </div>
        </Link>
      </div>

      {/* MENU */}
      <nav
        aria-label="Điều hướng quản trị"
        className="flex gap-1 overflow-x-auto px-3 py-2.5 lg:block lg:flex-1 lg:space-y-1 lg:overflow-y-auto lg:overflow-x-hidden lg:p-3"
      >
        <p className="hidden px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-light lg:block">
          Hệ thống quản lý
        </p>

        {adminMenus.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-control px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-ink font-semibold text-white"
                    : "text-ink-secondary hover:bg-paper-dark hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    aria-hidden="true"
                    className={isActive ? "text-accent-soft" : "text-muted"}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div className="mt-auto hidden shrink-0 border-t border-line p-4 lg:block">
        <div className="rounded-control border border-line bg-paper-dark/70 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-ink">FashionStore Atelier</p>
          <p className="mt-0.5 text-[11px] text-muted">Hệ thống quản trị vận hành</p>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
