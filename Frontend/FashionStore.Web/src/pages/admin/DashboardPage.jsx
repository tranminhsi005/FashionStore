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
} from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal, Tilt3DCard } from "../../components/ui";

const primaryModules = [
  {
    title: "Sản phẩm",
    description: "Tạo mới, cập nhật biến thể, hình ảnh và trạng thái hiển thị.",
    icon: Package,
    href: "/admin-preview/san-pham",
    tag: "Catalog",
  },
  {
    title: "Đơn hàng",
    description: "Xác nhận, theo dõi tiến trình xử lý và quản lý hủy đơn.",
    icon: ClipboardList,
    href: "/admin-preview/don-hang",
    tag: "Orders",
  },
  {
    title: "Vận chuyển",
    description: "Điều phối đơn đang chuẩn bị, đang giao và xác nhận hoàn tất.",
    icon: Truck,
    href: "/admin-preview/van-chuyen",
    tag: "Logistics",
  },
  {
    title: "Tồn kho",
    description: "Theo dõi số lượng khả dụng, cảnh báo tồn thấp và nhập/xuất kho.",
    icon: Warehouse,
    href: "/admin-preview/ton-kho",
    tag: "Inventory",
  },
];

const catalogModules = [
  {
    title: "Danh mục",
    description: "Phân loại nhóm sản phẩm hiển thị trên cửa hàng.",
    icon: Tags,
    href: "/admin-preview/danh-muc",
  },
  {
    title: "Thương hiệu",
    description: "Quản lý danh sách thương hiệu và xuất xứ.",
    icon: Award,
    href: "/admin-preview/thuong-hieu",
  },
  {
    title: "Kích cỡ",
    description: "Thiết lập bảng size chuẩn cho các biến thể.",
    icon: Ruler,
    href: "/admin-preview/kich-co",
  },
  {
    title: "Màu sắc",
    description: "Quản lý tên màu và mã màu hiển thị.",
    icon: Palette,
    href: "/admin-preview/mau-sac",
  },
];

function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* PAGE HEADER */}
      <div className="border-b border-line pb-5">
        <p className="eyebrow">Tổng quan vận hành</p>
        <h1 className="section-heading mt-1.5">Trung tâm quản trị</h1>
        <p className="mt-1.5 text-sm text-muted">
          Truy cập nhanh các phân hệ quản lý sản phẩm, tồn kho, đơn hàng và danh mục
          FashionStore.
        </p>
      </div>

      {/* PRIMARY MODULES */}
      <section aria-labelledby="primary-modules-heading">
        <h2
          id="primary-modules-heading"
          className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-muted"
        >
          Nghiệp vụ chính
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {primaryModules.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.06} className="h-full">
                <Tilt3DCard maxTilt={5.5} className="rounded-card">
                  <Link
                    to={item.href}
                    style={{ transformStyle: "preserve-3d" }}
                    className="group surface-card flex h-full flex-col justify-between p-5 transition-shadow duration-200 hover:border-ink hover:shadow-elevated"
                  >
                    <div style={{ transform: "translateZ(14px)" }}>
                      <div className="flex items-center justify-between">
                        <span className="grid h-10 w-10 place-items-center rounded-control border border-line bg-paper-dark text-ink transition-colors group-hover:border-accent/40 group-hover:text-accent">
                          <Icon size={19} aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {item.tag}
                        </span>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <h3 className="font-display text-2xl font-semibold text-ink-strong">
                          {item.title}
                        </h3>
                        <ArrowUpRight
                          size={16}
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
                      className="mt-5 border-t border-line pt-3 text-xs font-semibold text-ink group-hover:text-accent"
                    >
                      Mở phân hệ →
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
          className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-muted"
        >
          Danh mục & Thuộc tính
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {catalogModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.href}
                className="group surface-card flex items-start gap-3.5 p-4 transition-colors hover:border-ink"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-control border border-line bg-paper-dark text-ink-secondary group-hover:text-accent">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <h3 className="text-sm font-semibold text-ink-strong">
                      {item.title}
                    </h3>
                    <ArrowUpRight
                      size={13}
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
