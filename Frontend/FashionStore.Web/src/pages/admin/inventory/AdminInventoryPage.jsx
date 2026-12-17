import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Eye,
  Package,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Button from "../../../components/common/Button";
import Loading from "../../../components/common/Loading";
import AlertBanner from "../../../components/common/AlertBanner";
import StatusBadge from "../../../components/common/StatusBadge";
import { layDanhSachTonKhoAdmin } from "../../../services/adminInventoryService";
import { layThongBaoLoi } from "../../../utils/apiError";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

function dinhDangNgay(ngay) {
  if (!ngay) return "—";
  const giaTriNgay = new Date(ngay);
  if (Number.isNaN(giaTriNgay.getTime())) return "—";
  return giaTriNgay.toLocaleString("vi-VN");
}

function AdminInventoryPage() {
  const [danhSach, setDanhSach] = useState([]);
  const [phanTrang, setPhanTrang] = useState({
    trang: 1,
    kichThuocTrang: 20,
    tongSoBanGhi: 0,
    tongSoTrang: 0,
  });

  const [tuKhoa, setTuKhoa] = useState("");
  const [tuKhoaApDung, setTuKhoaApDung] = useState("");
  const [conHang, setConHang] = useState("");
  const [trang, setTrang] = useState(1);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_inventory_filter"],
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (typeof p.tuKhoa === "string") {
        setTuKhoa(p.tuKhoa);
        setTuKhoaApDung(p.tuKhoa.trim());
      }
      if (typeof p.conHang === "string") {
        setConHang(p.conHang);
      }
      setTrang(1);
      setFsDraftSummary(draft.summary || "FS đã áp dụng bộ lọc tồn kho.");
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDanhSach() {
      try {
        setDangTai(true);
        setLoi("");

        let giaTriConHang;
        if (conHang === "true") giaTriConHang = true;
        else if (conHang === "false") giaTriConHang = false;

        const ketQua = await layDanhSachTonKhoAdmin({
          tuKhoa: tuKhoaApDung,
          conHang: giaTriConHang,
          trang,
          kichThuocTrang: 20,
        });

        if (!state.alive) return;

        setDanhSach(ketQua?.items || []);
        setPhanTrang({
          trang: ketQua?.trang || 1,
          kichThuocTrang: ketQua?.kichThuocTrang || 20,
          tongSoBanGhi: ketQua?.tongSoBanGhi || 0,
          tongSoTrang: ketQua?.tongSoTrang || 0,
        });
      } catch (error) {
        if (!state.alive) return;
        setLoi(layThongBaoLoi(error));
        setDanhSach([]);
      } finally {
        if (state.alive) setDangTai(false);
      }
    }

    taiDanhSach();
    return () => {
      state.alive = false;
    };
  }, [tuKhoaApDung, conHang, trang, lanTaiLai]);

  function xuLyTimKiem(event) {
    event.preventDefault();
    setTrang(1);
    setTuKhoaApDung(tuKhoa.trim());
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  function lamMoiDanhSach() {
    setTuKhoa("");
    setTuKhoaApDung("");
    setConHang("");
    setTrang(1);
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  const soBienTheHetHang = danhSach.filter(
    (item) => item.soLuongTon === 0,
  ).length;
  const soBienTheDangBan = danhSach.filter((item) => item.dangBan).length;

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">ADMIN // INVENTORY</p>
          <h1 className="section-heading mt-3">Quản lý tồn kho</h1>
          <p className="mt-2 text-sm text-muted">
            Theo dõi số lượng hàng hóa khả dụng theo từng SKU biến thể sản phẩm.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={lamMoiDanhSach}
          className="!rounded-pill"
        >
          <RefreshCw size={15} aria-hidden="true" />
          <span>Làm mới</span>
        </Button>
      </div>

      {/* BENTO KPI TILES */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="bento-dark p-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-semibold uppercase text-white/65">
              Tổng biến thể
            </p>
            <Package size={19} className="text-lime" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-white tabular-nums">
            {phanTrang.tongSoBanGhi.toLocaleString("vi-VN")}
          </p>
          <p className="mt-1.5 text-xs text-white/60">Theo kết quả lọc hiện tại</p>
        </div>

        <div className="bento-card p-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-semibold uppercase text-muted">
              Hết hàng (trang này)
            </p>
            <AlertTriangle size={19} className="text-danger" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-danger tabular-nums">
            {soBienTheHetHang}
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Trong {danhSach.length} biến thể đang hiển thị
          </p>
        </div>

        <div className="bento-card p-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-semibold uppercase text-muted">
              Đang kinh doanh
            </p>
            <Package size={19} className="text-success" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-success tabular-nums">
            {soBienTheDangBan}
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Trong {danhSach.length} biến thể đang hiển thị
          </p>
        </div>
      </div>

      {/* FILTER */}
      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />
      <div className="bento-card p-5 md:p-6">
        <form
          onSubmit={xuLyTimKiem}
          className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_220px_auto] md:items-end"
        >
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
              Tìm kiếm SKU / Sản phẩm
            </label>
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={tuKhoa}
                onChange={(event) => setTuKhoa(event.target.value)}
                placeholder="Nhập tên sản phẩm hoặc SKU..."
                className="field-control !pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
              Tình trạng tồn kho
            </label>
            <select
              value={conHang}
              onChange={(event) => {
                setConHang(event.target.value);
                setTrang(1);
              }}
              className="field-control"
            >
              <option value="">Tất cả</option>
              <option value="true">Còn hàng</option>
              <option value="false">Hết hàng</option>
            </select>
          </div>

          <Button type="submit" className="w-full md:w-auto">
            <Search size={15} aria-hidden="true" />
            <span>Tìm kiếm</span>
          </Button>
        </form>
      </div>

      {loi && <AlertBanner variant="error" message={loi} />}

      {/* BẢNG TỒN KHO */}
      <section className="bento-card overflow-hidden">
        <div className="border-b border-line p-5">
          <h2 className="font-display text-lg font-bold text-ink-strong">
            Danh sách biến thể kho
          </h2>
          <p className="mt-1 text-xs text-muted">
            Chọn &ldquo;Chi tiết&rdquo; để thực hiện nhập kho, xuất kho hoặc điều
            chỉnh tồn.
          </p>
        </div>

        {dangTai ? (
          <Loading label="Đang tải danh sách tồn kho..." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table min-w-[950px]">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>SKU</th>
                    <th>Phân loại</th>
                    <th className="text-center">Số lượng tồn</th>
                    <th>Kinh doanh</th>
                    <th>Cập nhật</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {danhSach.map((item) => (
                    <tr key={item.bienTheSanPhamId}>
                      <td>
                        <p className="max-w-[260px] font-display text-sm font-bold text-ink-strong">
                          {item.tenSanPham}
                        </p>
                      </td>
                      <td>
                        <span className="font-mono text-xs font-semibold text-ink-secondary">
                          {item.sku}
                        </span>
                      </td>
                      <td>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-pill bg-surface-muted px-2.5 py-0.5 font-semibold">
                            {item.tenKichCo || "—"}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-muted px-2.5 py-0.5 font-medium">
                            <span
                              className="h-3 w-3 rounded-full border border-line-strong"
                              style={{
                                backgroundColor: item.maHex || "#e5e7eb",
                              }}
                            />
                            <span>{item.tenMauSac || "—"}</span>
                          </span>
                        </div>
                      </td>
                      <td className="text-center">
                        <span
                          className={`inline-flex min-w-12 justify-center rounded-pill px-3 py-1 font-mono text-xs font-bold tabular-nums ${
                            item.soLuongTon === 0
                              ? "bg-danger-bg text-danger"
                              : item.soLuongTon <= 5
                                ? "bg-warning-bg text-warning"
                                : "bg-success-bg text-success"
                          }`}
                        >
                          {item.soLuongTon}
                        </span>
                      </td>
                      <td>
                        <StatusBadge
                          label={item.dangBan ? "Đang bán" : "Ngừng bán"}
                          tone={item.dangBan ? "success" : "neutral"}
                        />
                      </td>
                      <td className="font-mono text-xs text-muted tabular-nums">
                        {dinhDangNgay(item.ngayCapNhat)}
                      </td>
                      <td className="text-right">
                        <Link
                          to={`/admin-preview/ton-kho/${item.bienTheSanPhamId}`}
                          className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-3.5 text-xs font-bold text-ink hover:border-ink hover:bg-surface-muted"
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>Chi tiết</span>
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {danhSach.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-16 text-center">
                        <Package
                          size={32}
                          className="mx-auto text-muted-light"
                          aria-hidden="true"
                        />
                        <p className="mt-4 font-display text-sm font-bold text-ink-strong">
                          Không tìm thấy biến thể nào.
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Thử thay đổi từ khóa hoặc bộ lọc tồn kho.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-xs text-muted tabular-nums">
                TỔNG <strong className="text-ink">{phanTrang.tongSoBanGhi}</strong>{" "}
                BIẾN THỂ · TRANG {phanTrang.trang} /{" "}
                {phanTrang.tongSoTrang || 1}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  disabled={trang <= 1 || dangTai}
                  onClick={() => setTrang((giaTri) => giaTri - 1)}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  <span>Trước</span>
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  disabled={
                    dangTai ||
                    phanTrang.tongSoTrang === 0 ||
                    trang >= phanTrang.tongSoTrang
                  }
                  onClick={() => setTrang((giaTri) => giaTri + 1)}
                >
                  <span>Sau</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminInventoryPage;
