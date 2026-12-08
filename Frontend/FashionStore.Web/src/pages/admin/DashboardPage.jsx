import {
  Package,
  ClipboardList,
  Truck,
  Warehouse,
  Tags,
  Award,
  Ruler,
  Palette,
  ArrowUpRight,
  Plus,
  Box,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal, Tilt3DCard } from "../../components/ui";

const primaryModules = [
  {
    title: "Sản phẩm & 3D",
    description:
      "Tạo thiết kế mới, tải lên mô hình .glb 360°, ảnh 2D và quản lý biến thể.",
    icon: Package,
    href: "/admin-preview/san-pham",
    tag: "3D CATALOG",
    badgeClass: "bg-cobalt text-white shadow-glow-cobalt",
  },
  {
    title: "Đơn hàng",
    description:
      "Xác nhận đơn, kiểm tra chuyển khoản VietQR, xử lý tiến trình và hủy đơn.",
    icon: ClipboardList,
    href: "/admin-preview/don-hang",
    tag: "ORDERS",
    badgeClass: "bg-accent text-white shadow-glow-flame",
  },
  {
    title: "Vận chuyển",
    description:
      "Bàn giao đơn vị vận chuyển, cập nhật mã vận đơn và xác nhận giao COD.",
    icon: Truck,
    href: "/admin-preview/van-chuyen",
    tag: "LOGISTICS",
    badgeClass: "bg-surface-dark text-lime",
  },
  {
    title: "Tồn kho",
    description:
      "Theo dõi số lượng khả dụng theo SKU, cảnh báo hết hàng và nhập/xuất kho.",
    icon: Warehouse,
    href: "/admin-preview/ton-kho",
    tag: "INVENTORY",
    badgeClass: "bg-lime text-ink",
  },
];

const catalogModules = [
  {
    title: "Danh mục",
    description: "Phân loại cấu trúc nhóm sản phẩm hiển thị trên Showroom.",
    icon: Tags,
    href: "/admin-preview/danh-muc",
  },
  {
    title: "Thương hiệu",
    description: "Quản lý danh sách thương hiệu và thông tin mô tả.",
    icon: Award,
    href: "/admin-preview/thuong-hieu",
  },
  {
    title: "Kích cỡ",
    description: "Thiết lập bảng mã size chuẩn cho các biến thể trang phục.",
    icon: Ruler,
    href: "/admin-preview/kich-co",
  },
  {
    title: "Màu sắc",
    description: "Quản lý bảng tên màu và mã HEX hiển thị thực tế.",
    icon: Palette,
    href: "/admin-preview/mau-sac",
  },
];

function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* OBSIDIAN BENTO HERO BANNER */}
      <section className="bento-dark fs-studio-grid-dark flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-lime px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
            <Box size={12} aria-hidden="true" />
            <span>CREATOR CONSOLE // SS26</span>
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Trung tâm điều hành Fashion3D
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
            Quản trị toàn diện danh mục thiết kế, thư viện mô hình 3D (.glb),
            tồn kho thời gian thực và luồng xử lý đơn hàng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin-preview/san-pham/them"
            className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-lime px-5 text-xs font-bold text-ink hover:bg-lime-strong"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Thêm sản phẩm mới</span>
          </Link>
          <Link
            to="/san-pham"
            className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill border border-white/20 bg-white/8 px-5 text-xs font-bold text-white hover:border-white/40 hover:bg-white/14"
          >
            <span>Xem 3D Showroom</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* PRIMARY MODULES */}
      <section aria-labelledby="primary-modules-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="primary-modules-heading"
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted"
          >
            Phân hệ vận hành chính
          </h2>
          <span className="font-mono text-[11px] text-muted-light">
            04 MODULES
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {primaryModules.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.05} className="h-full">
                <Tilt3DCard maxTilt={5} className="rounded-bento">
                  <Link
                    to={item.href}
                    style={{ transformStyle: "preserve-3d" }}
                    className="group bento-card flex h-full flex-col justify-between p-6 hover:border-ink/30"
                  >
                    <div style={{ transform: "translateZ(14px)" }}>
                      <div className="flex items-center justify-between">
                        <span
                          className={`grid h-11 w-11 place-items-center rounded-2xl ${item.badgeClass}`}
                        >
                          <Icon size={20} aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                          {item.tag}
                        </span>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-ink-strong">
                          {item.title}
                        </h3>
                        <ArrowUpRight
                          size={17}
                          aria-hidden="true"
                          className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                        />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>

                    <div
                      style={{ transform: "translateZ(10px)" }}
                      className="mt-6 border-t border-line pt-3.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink group-hover:text-cobalt"
                    >
                      Truy cập phân hệ →
                    </div>
                  </Link>
                </Tilt3DCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* CATALOG ATTRIBUTES */}
      <section aria-labelledby="catalog-modules-heading">
        <h2
          id="catalog-modules-heading"
          className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted"
        >
          Danh mục & Thuộc tính chuẩn hóa
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {catalogModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.href}
                className="group bento-card flex items-start gap-3.5 p-5 hover:-translate-y-0.5 hover:border-ink/30"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-surface-muted text-ink-secondary transition-colors group-hover:bg-surface-dark group-hover:text-lime">
                  <Icon size={17} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-base font-bold text-ink-strong">
                      {item.title}
                    </h3>
                    <ArrowUpRight
                      size={14}
                      aria-hidden="true"
                      className="text-muted opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
