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
  Box,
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
  return (
    <aside className="z-40 w-full shrink-0 border-b border-[#F6F7DF]/20 bg-[#162A45] text-[#F6F7DF] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-r lg:border-b-0">
      {/* BRAND */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#F6F7DF]/20 px-5">
        <Link
          to="/admin-preview"
          className="inline-flex items-center gap-2.5"
          aria-label="FashionStore Creator Console"
        >
          <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[#F6F7DF] font-display text-sm font-bold text-[#162A45]">
            FS
            <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#162A45] bg-[#C94D14]" />
          </span>
          <div>
            <p className="font-display text-base font-bold leading-none tracking-tight text-white">
              FASHION<span className="text-[#F47C2C]">STORE</span>
            </p>
            <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F6F7DF]/80">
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
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `fs-tactile flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                  isActive
                    ? "bg-[#C94D14] font-bold text-white shadow-subtle"
                    : "text-[#F6F7DF]/80 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    aria-hidden="true"
                    className={isActive ? "text-white" : "text-[#F6F7DF]/65"}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div className="mt-auto hidden shrink-0 border-t border-[#F6F7DF]/20 p-4 lg:block">
        <div className="rounded-2xl border border-[#F6F7DF]/20 bg-[#0F2036] px-3.5 py-3">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F47C2C]">
            <Box size={13} aria-hidden="true" />
            <span>Cloud Storage Active</span>
          </div>
          <p className="mt-1 text-xs text-[#F6F7DF]/80">
            Hỗ trợ lưu trữ hình ảnh và mô hình .glb trên đám mây.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
