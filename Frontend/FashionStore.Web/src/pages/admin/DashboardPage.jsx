import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BarChart3,
  Box,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Package,
  Palette,
  Plus,
  RefreshCw,
  Ruler,
  Tags,
  TrendingUp,
  Truck,
  Warehouse,
} from "lucide-react";
import { Link } from "react-router-dom";
import AlertBanner from "../../components/common/AlertBanner";
import { Reveal, Tilt3DCard } from "../../components/ui";
import { layBaoCaoTongQuanAdmin } from "../../services/adminReportService";
import { layThongBaoLoi } from "../../utils/apiError";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import FsDraftBanner from "../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../hooks/useAiAgent";

const primaryModules = [
  {
    title: "Sản phẩm",
    description:
      "Tạo sản phẩm mới, quản lý hình ảnh, mô hình .glb và biến thể SKU.",
    icon: Package,
    href: "/admin-preview/san-pham",
    tag: "CATALOG",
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
    badgeClass: "bg-[#FF5B1A] text-white",
  },
];

const catalogModules = [
  {
    title: "Danh mục",
    description: "Phân loại cấu trúc nhóm sản phẩm hiển thị trên cửa hàng.",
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

const KY_OPTIONS = [
  { key: "tuan", label: "Theo tuần" },
  { key: "thang", label: "Theo tháng" },
  { key: "nam", label: "Theo năm" },
];

const PILLAR_OPTIONS = [
  { key: "all", label: "Tổng hợp" },
  { key: "orders", label: "Đơn hàng" },
  { key: "products", label: "Sản phẩm" },
  { key: "inventory", label: "Tồn kho" },
];

function layNgayHomNayVnInput() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dichChuyenNgay(isoDate, deltaDays) {
  const parts = String(isoDate || "")
    .split("-")
    .map(Number);
  const base =
    parts.length === 3 && parts.every((n) => !Number.isNaN(n))
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date();
  base.setDate(base.getDate() + deltaDays);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, "0");
  const d = String(base.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dinhDangSoNgan(num) {
  return Number(num || 0).toLocaleString("vi-VN");
}

function mauThanhTrangThai(trangThai) {
  switch (trangThai) {
    case "da_giao":
      return "bg-emerald-600";
    case "dang_giao":
      return "bg-[#2E54B8]";
    case "dang_chuan_bi":
    case "da_xac_nhan":
      return "bg-[#0A1A3C]";
    case "da_huy":
      return "bg-rose-500";
    default:
      return "bg-[#FF5B1A]";
  }
}

function DashboardPage() {
  const [ngayMacDinh] = useState(() => {
    const now = new Date();
    return {
      nam: now.getFullYear(),
      thang: now.getMonth() + 1,
      ngay: layNgayHomNayVnInput(),
    };
  });
  const namHienTai = ngayMacDinh.nam;

  const [ky, setKy] = useState("thang");
  const [nam, setNam] = useState(() => ngayMacDinh.nam);
  const [thang, setThang] = useState(() => ngayMacDinh.thang);
  const [ngay, setNgay] = useState(() => ngayMacDinh.ngay);
  const [nhomBaoCao, setNhomBaoCao] = useState("all");
  const [chiSoBieuDoDon, setChiSoBieuDoDon] = useState("doanhThu");
  const [diemHoverDon, setDiemHoverDon] = useState(null);
  const [diemHoverKho, setDiemHoverKho] = useState(null);

  const [baoCao, setBaoCao] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_dashboard_filter"],
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (p.ky === "tuan" || p.ky === "thang" || p.ky === "nam") {
        setKy(p.ky);
      }
      if (p.nam) setNam(Number(p.nam));
      if (p.thang) setThang(Number(p.thang));
      if (p.ngay) setNgay(String(p.ngay));
      if (["all", "orders", "products", "inventory"].includes(p.nhomBaoCao)) {
        setNhomBaoCao(p.nhomBaoCao);
      }
      if (p.chiSoBieuDoDon === "doanhThu" || p.chiSoBieuDoDon === "soDon") {
        setChiSoBieuDoDon(p.chiSoBieuDoDon);
      }
      setFsDraftSummary(draft.summary || "FS đã áp dụng bộ lọc báo cáo quản trị.");
    },
  });

  const danhSachNam = useMemo(() => {
    const arr = [];
    for (let y = namHienTai + 1; y >= namHienTai - 4; y -= 1) {
      arr.push(y);
    }
    return arr;
  }, [namHienTai]);

  useEffect(() => {
    const controller = new AbortController();
    const params =
      ky === "tuan"
        ? { ky, ngay }
        : ky === "nam"
          ? { ky, nam }
          : { ky, nam, thang };

    let active = true;

    Promise.resolve().then(async () => {
      if (!active || controller.signal.aborted) return;
      setDangTai(true);
      setLoi("");
      try {
        const data = await layBaoCaoTongQuanAdmin(params, {
          signal: controller.signal,
        });
        if (active && !controller.signal.aborted) {
          setBaoCao(data);
          setDiemHoverDon(null);
          setDiemHoverKho(null);
        }
      } catch (error) {
        if (
          active &&
          !controller.signal.aborted &&
          error?.name !== "CanceledError"
        ) {
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setDangTai(false);
        }
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [ky, nam, thang, ngay, reloadTick]);

  const donHang = baoCao?.donHang;
  const sanPham = baoCao?.sanPham;
  const tonKho = baoCao?.tonKho;

  const bieuDoDonRows = donHang?.bieuDoThoiGian || [];
  const maxBieuDoDon =
    bieuDoDonRows.length === 0
      ? 1
      : Math.max(
          1,
          ...bieuDoDonRows.map((d) =>
            chiSoBieuDoDon === "doanhThu"
              ? Number(d.doanhThu || 0)
              : Number(d.soDon || 0),
          ),
        );

  const bieuDoKhoRows = tonKho?.bieuDoTonKho || [];
  const maxBieuDoKho =
    bieuDoKhoRows.length === 0
      ? 1
      : Math.max(
          1,
          ...bieuDoKhoRows.flatMap((d) => [
            Number(d.nhapKho || 0),
            Number(d.xuatKho || 0),
          ]),
        );

  const topSanPhams = sanPham?.topSanPhamBanChay || [];
  const maxTopSp =
    topSanPhams.length === 0
      ? 1
      : Math.max(1, ...topSanPhams.map((x) => Number(x.soLuongBan || 0)));

  const diemDangXemDon =
    diemHoverDon !== null && bieuDoDonRows[diemHoverDon]
      ? bieuDoDonRows[diemHoverDon]
      : null;

  const diemDangXemKho =
    diemHoverKho !== null && bieuDoKhoRows[diemHoverKho]
      ? bieuDoKhoRows[diemHoverKho]
      : null;

  return (
    <div className="space-y-8">
      {/* OBSIDIAN BENTO HERO BANNER */}
      <section className="bento-dark flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#FF5B1A] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
            <Box size={12} aria-hidden="true" />
            <span>CREATOR CONSOLE // SS26</span>
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Trung tâm điều hành FashionStore
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
            Theo dõi báo cáo doanh thu, đơn hàng, sản phẩm và tồn kho theo tuần,
            tháng, năm cùng các phân hệ vận hành thời gian thực.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin-preview/san-pham/them"
            className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-[#FF5B1A] px-5 text-xs font-bold text-white hover:bg-[#E0480C]"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Thêm sản phẩm mới</span>
          </Link>
          <Link
            to="/san-pham"
            className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill border border-white/20 bg-white/8 px-5 text-xs font-bold text-white hover:border-white/40 hover:bg-white/14"
          >
            <span>Xem cửa hàng</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* REPORTING PERIOD TOOLBAR */}
      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />
      <section
        aria-labelledby="reports-heading"
        className="bento-card space-y-6 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#0A1A3C] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                <BarChart3 size={12} aria-hidden="true" />
                ANALYTICS REPORT
              </span>
              {baoCao?.nhanKy && (
                <span className="inline-flex items-center gap-1 rounded-pill bg-[#FF5B1A]/12 px-3 py-1 font-mono text-xs font-bold text-[#FF5B1A]">
                  <Calendar size={12} aria-hidden="true" />
                  {baoCao.nhanKy}
                </span>
              )}
            </div>
            <h2
              id="reports-heading"
              className="mt-2 font-display text-2xl font-bold text-ink-strong"
            >
              Báo cáo sản phẩm, đơn hàng & tồn kho
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Period segmented switcher */}
            <div
              role="tablist"
              aria-label="Chọn chu kỳ báo cáo"
              className="inline-flex rounded-pill border border-line bg-surface-muted p-1"
            >
              {KY_OPTIONS.map((opt) => {
                const active = ky === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setKy(opt.key)}
                    className={`rounded-pill px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#0A1A3C] text-white shadow-subtle"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Dynamic period selector */}
            {ky === "tuan" && (
              <div className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-2 py-1">
                <button
                  type="button"
                  aria-label="Tuần trước"
                  onClick={() => setNgay((prev) => dichChuyenNgay(prev, -7))}
                  className="grid h-7 w-7 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                <input
                  type="date"
                  aria-label="Chọn ngày thuộc tuần"
                  value={ngay}
                  onChange={(e) => {
                    if (e.target.value) setNgay(e.target.value);
                  }}
                  className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
                />
                <button
                  type="button"
                  aria-label="Tuần sau"
                  onClick={() => setNgay((prev) => dichChuyenNgay(prev, 7))}
                  className="grid h-7 w-7 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}

            {ky === "thang" && (
              <div className="flex items-center gap-2">
                <select
                  aria-label="Chọn tháng"
                  value={thang}
                  onChange={(e) => setThang(Number(e.target.value))}
                  className="h-9 rounded-pill border border-line bg-surface px-3 font-mono text-xs font-semibold text-ink outline-none focus:border-[#0A1A3C]"
                >
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {String(m).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Chọn năm"
                  value={nam}
                  onChange={(e) => setNam(Number(e.target.value))}
                  className="h-9 rounded-pill border border-line bg-surface px-3 font-mono text-xs font-semibold text-ink outline-none focus:border-[#0A1A3C]"
                >
                  {danhSachNam.map((y) => (
                    <option key={y} value={y}>
                      Năm {y}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {ky === "nam" && (
              <select
                aria-label="Chọn năm"
                value={nam}
                onChange={(e) => setNam(Number(e.target.value))}
                className="h-9 rounded-pill border border-line bg-surface px-3.5 font-mono text-xs font-semibold text-ink outline-none focus:border-[#0A1A3C]"
              >
                {danhSachNam.map((y) => (
                  <option key={y} value={y}>
                    Năm {y}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setReloadTick((prev) => prev + 1)}
              aria-label="Làm mới báo cáo"
              className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border border-line bg-surface px-3.5 text-xs font-bold text-ink hover:border-[#0A1A3C]"
            >
              <RefreshCw
                size={13}
                className={dangTai ? "animate-spin text-[#FF5B1A]" : ""}
                aria-hidden="true"
              />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* Report pillar filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {PILLAR_OPTIONS.map((p) => {
              const active = nhomBaoCao === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setNhomBaoCao(p.key)}
                  className={`rounded-pill border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#FF5B1A] bg-[#FF5B1A] text-white"
                      : "border-line bg-surface text-ink-secondary hover:border-[#0A1A3C] hover:text-ink"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[11px] text-muted">
            Múi giờ thống kê: UTC+07 (Việt Nam)
          </p>
        </div>

        {loi && (
          <AlertBanner
            variant="error"
            message={loi}
            onClose={() => setLoi("")}
          />
        )}

        {/* 4 KPI SUMMARY CARDS */}
        {dangTai && !baoCao ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="h-32 animate-pulse rounded-2xl border border-line bg-surface-muted p-5"
              />
            ))}
          </div>
        ) : baoCao ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-line bg-[#0A1A3C] p-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Doanh thu đơn hàng
                  </span>
                  <TrendingUp size={16} className="text-[#FF5B1A]" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-2xl font-bold text-[#FF5B1A] tabular-nums">
                  {dinhDangTienVietNam(donHang?.tongDoanhThu || 0)}
                </p>
                <p className="mt-2 text-xs text-white/75">
                  Thực nhận:{" "}
                  <strong className="font-semibold text-white">
                    {dinhDangTienVietNam(donHang?.doanhThuThucNhan || 0)}
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface-muted/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                    Đơn hàng trong kỳ
                  </span>
                  <ClipboardList size={16} className="text-[#0A1A3C]" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-2xl font-bold text-ink-strong tabular-nums">
                  {dinhDangSoNgan(donHang?.tongSoDon)} đơn
                </p>
                <p className="mt-2 text-xs text-muted">
                  Hoàn thành{" "}
                  <strong className="text-emerald-700">
                    {dinhDangSoNgan(donHang?.donHoanThanh)}
                  </strong>{" "}
                  · Hủy{" "}
                  <strong className="text-rose-600">
                    {dinhDangSoNgan(donHang?.donDaHuy)} ({donHang?.tyLeHuy ?? 0}%)
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface-muted/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                    Sản phẩm đã bán
                  </span>
                  <Package size={16} className="text-[#FF5B1A]" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-2xl font-bold text-ink-strong tabular-nums">
                  {dinhDangSoNgan(sanPham?.tongSoLuongDaBan)} sp
                </p>
                <p className="mt-2 text-xs text-muted">
                  Mới tạo: <strong>{dinhDangSoNgan(sanPham?.sanPhamMoiTrongKy)}</strong> ·
                  Đang bán:{" "}
                  <strong>
                    {dinhDangSoNgan(sanPham?.sanPhamDangBan)}/
                    {dinhDangSoNgan(sanPham?.tongSanPhamHienCo)}
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface-muted/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                    Tồn kho hiện tại
                  </span>
                  <Warehouse size={16} className="text-[#0A1A3C]" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-2xl font-bold text-ink-strong tabular-nums">
                  {dinhDangSoNgan(tonKho?.tongSoLuongTonHienTai)} chiếc
                </p>
                <p className="mt-2 text-xs text-muted">
                  Sắp hết (≤5):{" "}
                  <strong className="text-amber-600">
                    {dinhDangSoNgan(tonKho?.bienTheSapHetHang)}
                  </strong>{" "}
                  · Hết hàng:{" "}
                  <strong className="text-rose-600">
                    {dinhDangSoNgan(tonKho?.bienTheHetHang)}
                  </strong>
                </p>
              </div>
            </div>

            {/* 1. ORDER & REVENUE SECTION */}
            {(nhomBaoCao === "all" || nhomBaoCao === "orders") && (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
                <div className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                        BIỂU ĐỒ ĐƠN HÀNG & DOANH THU
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-ink-strong">
                        Diễn biến theo {ky === "tuan" ? "ngày trong tuần" : ky === "nam" ? "12 tháng" : "ngày trong tháng"}
                      </h3>
                    </div>

                    <div className="inline-flex rounded-pill border border-line bg-surface-muted p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setChiSoBieuDoDon("doanhThu")}
                        className={`rounded-pill px-3 py-1 transition-colors ${
                          chiSoBieuDoDon === "doanhThu"
                            ? "bg-[#FF5B1A] text-white"
                            : "text-ink-secondary"
                        }`}
                      >
                        Doanh thu
                      </button>
                      <button
                        type="button"
                        onClick={() => setChiSoBieuDoDon("soDon")}
                        className={`rounded-pill px-3 py-1 transition-colors ${
                          chiSoBieuDoDon === "soDon"
                            ? "bg-[#0A1A3C] text-white"
                            : "text-ink-secondary"
                        }`}
                      >
                        Số đơn
                      </button>
                    </div>
                  </div>

                  {/* Interactive hovered bar summary */}
                  <div className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-muted/80 px-3.5 py-2 text-xs">
                    {diemDangXemDon ? (
                      <>
                        <span className="font-mono font-bold text-[#0A1A3C]">
                          Mốc {diemDangXemDon.nhan}
                        </span>
                        <span className="text-ink-secondary">
                          Đơn hàng: <strong>{diemDangXemDon.soDon}</strong> · SP bán:{" "}
                          <strong>{diemDangXemDon.soSanPhamBan}</strong> · Doanh thu:{" "}
                          <strong className="text-[#FF5B1A]">
                            {dinhDangTienVietNam(diemDangXemDon.doanhThu)}
                          </strong>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-muted">
                          Di chuột lên từng cột để xem số liệu chi tiết.
                        </span>
                        <span className="font-mono font-semibold text-ink">
                          TB/đơn: {dinhDangTienVietNam(donHang?.giaTriTrungBinhDon || 0)}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Responsive column chart */}
                  <div className="mt-5 overflow-x-auto pb-2">
                    <div
                      className="flex h-52 items-end gap-1.5"
                      style={{
                        minWidth: ky === "thang" ? "640px" : "100%",
                      }}
                    >
                      {bieuDoDonRows.map((row, idx) => {
                        const rawVal =
                          chiSoBieuDoDon === "doanhThu"
                            ? Number(row.doanhThu || 0)
                            : Number(row.soDon || 0);
                        const pct =
                          rawVal > 0 ? Math.max(6, Math.round((rawVal / maxBieuDoDon) * 100)) : 2;
                        const active = diemHoverDon === idx;

                        return (
                          <button
                            key={row.nhan}
                            type="button"
                            onMouseEnter={() => setDiemHoverDon(idx)}
                            onFocus={() => setDiemHoverDon(idx)}
                            onMouseLeave={() => setDiemHoverDon(null)}
                            aria-label={`${row.nhan}: ${row.soDon} đơn, ${dinhDangTienVietNam(row.doanhThu)}`}
                            className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                          >
                            <div className="flex w-full flex-1 items-end justify-center">
                              <div
                                className={`w-full max-w-8 rounded-t-lg transition-all duration-200 ${
                                  rawVal === 0
                                    ? "bg-[#0A1A3C]/10"
                                    : chiSoBieuDoDon === "doanhThu"
                                      ? active
                                        ? "bg-[#0A1A3C]"
                                        : "bg-[#FF5B1A]"
                                      : active
                                        ? "bg-[#FF5B1A]"
                                        : "bg-[#0A1A3C]"
                                }`}
                                style={{ height: `${pct}%` }}
                              />
                            </div>
                            <span
                              className={`font-mono text-[10px] leading-none ${
                                active ? "font-bold text-[#FF5B1A]" : "text-muted"
                              }`}
                            >
                              {ky === "tuan" ? row.nhan.split(" ")[0] : row.nhan}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Order Status Breakdown */}
                <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                      CƠ CẤU TRẠNG THÁI ĐƠN HÀNG
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-ink-strong">
                      Phân bổ xử lý đơn
                    </h3>

                    <div className="mt-5 space-y-3.5">
                      {(donHang?.theoTrangThai || []).map((st) => (
                        <div key={st.trangThai}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-ink">
                              {st.nhan}
                            </span>
                            <span className="font-mono text-muted tabular-nums">
                              <strong className="text-ink">{st.soLuong}</strong> ({st.tyLePhanTram}%)
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${mauThanhTrangThai(st.trangThai)}`}
                              style={{ width: `${Math.min(100, st.tyLePhanTram)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
                    <div className="rounded-xl bg-surface-muted/70 p-3">
                      <span className="font-mono text-[10px] uppercase text-muted">
                        Đang xử lý
                      </span>
                      <p className="mt-1 font-mono text-base font-bold text-[#0A1A3C]">
                        {dinhDangSoNgan(donHang?.donDangXuLy)} đơn
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface-muted/70 p-3">
                      <span className="font-mono text-[10px] uppercase text-muted">
                        Giá trị TB/đơn
                      </span>
                      <p className="mt-1 font-mono text-base font-bold text-[#FF5B1A]">
                        {dinhDangTienVietNam(donHang?.giaTriTrungBinhDon || 0)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PRODUCT REPORT SECTION */}
            {(nhomBaoCao === "all" || nhomBaoCao === "products") && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                      BÁO CÁO HIỆU SUẤT SẢN PHẨM
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-ink-strong">
                      Top sản phẩm bán chạy trong kỳ
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded-pill bg-surface-muted px-3 py-1 font-semibold text-ink">
                      Tổng SP: {dinhDangSoNgan(sanPham?.tongSanPhamHienCo)}
                    </span>
                    <span className="rounded-pill bg-surface-muted px-3 py-1 font-semibold text-ink">
                      Có phát sinh bán: {dinhDangSoNgan(sanPham?.soSanPhamCoPhatSinhBan)}
                    </span>
                    <Link
                      to="/admin-preview/san-pham"
                      className="rounded-pill bg-[#0A1A3C] px-3 py-1 font-bold text-white hover:bg-[#FF5B1A]"
                    >
                      Quản lý SP →
                    </Link>
                  </div>
                </div>

                {topSanPhams.length === 0 ? (
                  <p className="mt-6 rounded-xl bg-surface-muted/70 px-4 py-6 text-center text-sm text-muted">
                    Chưa phát sinh đơn hàng bán sản phẩm nào trong khoảng thời gian này.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {topSanPhams.map((sp, idx) => {
                      const pct = Math.max(6, Math.round((sp.soLuongBan / maxTopSp) * 100));
                      return (
                        <div
                          key={`${sp.sanPhamId || sp.tenSanPham}-${idx}`}
                          className="grid grid-cols-1 items-center gap-2 rounded-xl border border-line/70 bg-surface-muted/35 px-3.5 py-2.5 sm:grid-cols-[auto_1.4fr_1.4fr_auto]"
                        >
                          <span
                            className={`grid h-7 w-7 place-items-center rounded-full font-mono text-xs font-bold ${
                              idx === 0
                                ? "bg-[#FF5B1A] text-white"
                                : "bg-[#0A1A3C] text-white"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-ink-strong">
                              {sp.tenSanPham}
                            </p>
                            <p className="font-mono text-[11px] text-muted">
                              Xuất hiện trong {sp.soDonHang} đơn
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                              <div
                                className="h-full rounded-full bg-[#FF5B1A]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="shrink-0 font-mono text-xs font-bold text-[#0A1A3C] tabular-nums">
                              {dinhDangSoNgan(sp.soLuongBan)} chiếc
                            </span>
                          </div>
                          <strong className="font-mono text-sm font-bold text-[#FF5B1A] sm:text-right tabular-nums">
                            {dinhDangTienVietNam(sp.doanhThu)}
                          </strong>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3. INVENTORY REPORT SECTION */}
            {(nhomBaoCao === "all" || nhomBaoCao === "inventory") && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    {
                      label: "Nhập kho",
                      val: `+${dinhDangSoNgan(tonKho?.tongNhapTrongKy)}`,
                      tone: "text-emerald-700",
                    },
                    {
                      label: "Xuất bán đơn",
                      val: `-${dinhDangSoNgan(tonKho?.tongXuatBanTrongKy)}`,
                      tone: "text-[#FF5B1A]",
                    },
                    {
                      label: "Xuất thủ công",
                      val: `-${dinhDangSoNgan(tonKho?.tongXuatThuCongTrongKy)}`,
                      tone: "text-rose-600",
                    },
                    {
                      label: "Hoàn do hủy đơn",
                      val: `+${dinhDangSoNgan(tonKho?.tongHoanHuyTrongKy)}`,
                      tone: "text-[#2E54B8]",
                    },
                    {
                      label: "Điều chỉnh ròng",
                      val:
                        Number(tonKho?.tongDieuChinhTrongKy || 0) > 0
                          ? `+${dinhDangSoNgan(tonKho?.tongDieuChinhTrongKy)}`
                          : dinhDangSoNgan(tonKho?.tongDieuChinhTrongKy),
                      tone: "text-[#0A1A3C]",
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-line bg-white p-3.5"
                    >
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                        {stat.label}
                      </p>
                      <p className={`mt-1.5 font-mono text-lg font-bold tabular-nums ${stat.tone}`}>
                        {stat.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
                  {/* Grouped Nhap / Xuat bar chart */}
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                          BIẾN ĐỘNG NHẬP / XUẤT KHO
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-ink-strong">
                          Lưu chuyển tồn kho trong kỳ
                        </h3>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-sm bg-[#0A1A3C]" />
                          Nhập/Hoàn
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-sm bg-[#FF5B1A]" />
                          Xuất kho
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-muted/80 px-3.5 py-2 text-xs">
                      {diemDangXemKho ? (
                        <>
                          <span className="font-mono font-bold text-[#0A1A3C]">
                            Mốc {diemDangXemKho.nhan}
                          </span>
                          <span>
                            Nhập/Hoàn:{" "}
                            <strong className="text-[#0A1A3C]">
                              {diemDangXemKho.nhapKho}
                            </strong>{" "}
                            · Xuất kho:{" "}
                            <strong className="text-[#FF5B1A]">
                              {diemDangXemKho.xuatKho}
                            </strong>
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-muted">
                            Di chuột lên cột để xem lượng nhập & xuất theo mốc.
                          </span>
                          <span className="font-mono font-semibold text-ink">
                            Tổng SKU: {dinhDangSoNgan(tonKho?.tongBienThe)}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-5 overflow-x-auto pb-2">
                      <div
                        className="flex h-48 items-end gap-1.5"
                        style={{
                          minWidth: ky === "thang" ? "640px" : "100%",
                        }}
                      >
                        {bieuDoKhoRows.map((row, idx) => {
                          const nhapPct =
                            row.nhapKho > 0
                              ? Math.max(6, Math.round((row.nhapKho / maxBieuDoKho) * 100))
                              : 2;
                          const xuatPct =
                            row.xuatKho > 0
                              ? Math.max(6, Math.round((row.xuatKho / maxBieuDoKho) * 100))
                              : 2;
                          const active = diemHoverKho === idx;

                          return (
                            <button
                              key={row.nhan}
                              type="button"
                              onMouseEnter={() => setDiemHoverKho(idx)}
                              onFocus={() => setDiemHoverKho(idx)}
                              onMouseLeave={() => setDiemHoverKho(null)}
                              aria-label={`${row.nhan}: Nhập ${row.nhapKho}, Xuất ${row.xuatKho}`}
                              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                            >
                              <div className="flex w-full flex-1 items-end justify-center gap-0.5">
                                <div
                                  className={`w-1/2 max-w-3.5 rounded-t ${
                                    row.nhapKho > 0
                                      ? active
                                        ? "bg-[#2E54B8]"
                                        : "bg-[#0A1A3C]"
                                      : "bg-[#0A1A3C]/10"
                                  }`}
                                  style={{ height: `${nhapPct}%` }}
                                />
                                <div
                                  className={`w-1/2 max-w-3.5 rounded-t ${
                                    row.xuatKho > 0
                                      ? active
                                        ? "bg-[#E0480C]"
                                        : "bg-[#FF5B1A]"
                                      : "bg-[#FF5B1A]/15"
                                  }`}
                                  style={{ height: `${xuatPct}%` }}
                                />
                              </div>
                              <span
                                className={`font-mono text-[10px] leading-none ${
                                  active ? "font-bold text-[#FF5B1A]" : "text-muted"
                                }`}
                              >
                                {ky === "tuan" ? row.nhan.split(" ")[0] : row.nhan}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Low-stock alert SKUs */}
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                          CẢNH BÁO TỒN THẤP (≤ 5)
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-ink-strong">
                          SKU cần bổ sung
                        </h3>
                      </div>
                      <Link
                        to="/admin-preview/ton-kho"
                        className="font-mono text-[11px] font-bold text-[#FF5B1A] hover:underline"
                      >
                        Kho hàng →
                      </Link>
                    </div>

                    {(tonKho?.canhBaoTonThap || []).length === 0 ? (
                      <p className="mt-6 rounded-xl bg-surface-muted/70 px-4 py-6 text-center text-xs text-muted">
                        Tất cả biến thể đang bán đều còn tồn kho an toàn (&gt; 5).
                      </p>
                    ) : (
                      <div className="mt-4 space-y-2.5">
                        {tonKho.canhBaoTonThap.map((sku) => (
                          <Link
                            key={sku.bienTheId}
                            to={`/admin-preview/ton-kho/${sku.bienTheId}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-line/80 bg-surface-muted/40 px-3 py-2.5 transition-colors hover:border-[#FF5B1A]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-ink-strong">
                                {sku.tenSanPham}
                              </p>
                              <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                                {sku.sku}
                                {sku.tenKichCo ? ` · ${sku.tenKichCo}` : ""}
                                {sku.tenMauSac ? ` · ${sku.tenMauSac}` : ""}
                              </p>
                            </div>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 font-mono text-[11px] font-bold ${
                                sku.soLuongTon <= 0
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              <AlertTriangle size={11} aria-hidden="true" />
                              {sku.soLuongTon}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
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
