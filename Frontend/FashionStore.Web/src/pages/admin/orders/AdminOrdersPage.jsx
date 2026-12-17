import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Eye,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Truck,
} from "lucide-react";
import Button from "../../../components/common/Button";
import Loading from "../../../components/common/Loading";
import StatusBadge from "../../../components/common/StatusBadge";
import AlertBanner from "../../../components/common/AlertBanner";
import { layDanhSachDonHangAdmin } from "../../../services/adminOrderService";
import { dinhDangTienVietNam } from "../../../utils/formatCurrency";
import { formatDateTime } from "../../../utils/formatDate";
import {
  getOrderStatusInfo,
  getPaymentMethodLabel,
  getPaymentStatusInfo,
} from "../../../utils/statusConfig";
import { layThongBaoLoi } from "../../../utils/apiError";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

const cacTrangThaiDonHang = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "cho_xac_nhan", label: "Chờ xác nhận" },
  { value: "da_xac_nhan", label: "Đã xác nhận" },
  { value: "dang_chuan_bi", label: "Đang chuẩn bị" },
  { value: "dang_giao", label: "Đang giao" },
  { value: "da_giao", label: "Đã giao" },
  { value: "da_huy", label: "Đã hủy" },
];

function AdminOrdersPage({ cheDoVanChuyen = false }) {
  const [danhSach, setDanhSach] = useState([]);
  const [trang, setTrang] = useState(1);
  const [tongSoTrang, setTongSoTrang] = useState(0);
  const [tongSoBanGhi, setTongSoBanGhi] = useState(0);
  const [tuKhoa, setTuKhoa] = useState("");
  const [tuKhoaApDung, setTuKhoaApDung] = useState("");
  const [trangThai, setTrangThai] = useState("");
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_orders_filter"],
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (typeof p.tuKhoa === "string") {
        setTuKhoa(p.tuKhoa);
        setTuKhoaApDung(p.tuKhoa.trim());
      }
      if (typeof p.trangThai === "string") {
        setTrangThai(p.trangThai);
      }
      setTrang(1);
      setFsDraftSummary(draft.summary || "FS đã áp dụng bộ lọc đơn hàng.");
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDanhSach() {
      try {
        setDangTai(true);
        setLoi("");

        const ketQua = await layDanhSachDonHangAdmin({
          trang,
          kichThuocTrang: 10,
          trangThai,
          tuKhoa: tuKhoaApDung,
        });

        if (!state.alive) return;

        setDanhSach(ketQua?.items || []);
        setTongSoTrang(ketQua?.tongSoTrang || 0);
        setTongSoBanGhi(ketQua?.tongSoBanGhi || 0);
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
  }, [trang, trangThai, tuKhoaApDung, lanTaiLai]);

  function xuLyTimKiem(event) {
    event.preventDefault();
    setTrang(1);
    setTuKhoaApDung(tuKhoa.trim());
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  function xuLyLocTrangThai(event) {
    setTrangThai(event.target.value);
    setTrang(1);
  }

  function lamMoi() {
    setTuKhoa("");
    setTuKhoaApDung("");
    setTrangThai("");
    setTrang(1);
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  const soDonChoXacNhan = danhSach.filter(
    (x) => x.trangThai === "cho_xac_nhan",
  ).length;
  const soDonDangGiao = danhSach.filter(
    (x) => x.trangThai === "dang_giao",
  ).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">
            ADMIN // {cheDoVanChuyen ? "LOGISTICS" : "ORDERS"}
          </p>
          <h1 className="section-heading mt-3">
            {cheDoVanChuyen ? "Quản lý vận chuyển" : "Quản lý đơn hàng"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {cheDoVanChuyen
              ? "Điều phối các đơn hàng trong quá trình chuẩn bị, lấy hàng và giao nhận."
              : "Theo dõi, xác nhận thanh toán VietQR/COD và xử lý đơn hàng từ khách."}
          </p>
        </div>

        <Button variant="outline" onClick={lamMoi} className="!rounded-pill">
          <RefreshCw size={15} aria-hidden="true" />
          <span>Làm mới</span>
        </Button>
      </div>

      {/* BENTO KPI TILES */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="bento-dark p-6">
          <p className="font-mono text-xs font-semibold uppercase text-white/65">
            Tổng đơn theo bộ lọc
          </p>
          <p className="mt-3 font-mono text-3xl font-bold text-white tabular-nums">
            {tongSoBanGhi.toLocaleString("vi-VN")}
          </p>
        </div>

        <div className="bento-card p-6">
          <p className="font-mono text-xs font-semibold uppercase text-muted">
            Chờ xác nhận (trang này)
          </p>
          <p className="mt-3 font-mono text-3xl font-bold text-warning tabular-nums">
            {soDonChoXacNhan}
          </p>
        </div>

        <div className="bento-card p-6">
          <p className="font-mono text-xs font-semibold uppercase text-muted">
            Đang giao (trang này)
          </p>
          <p className="mt-3 font-mono text-3xl font-bold text-cobalt tabular-nums">
            {soDonDangGiao}
          </p>
        </div>
      </div>

      {/* BỘ LỌC */}
      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />
      <section className="bento-card p-5 md:p-6">
        <form
          onSubmit={xuLyTimKiem}
          className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_240px_auto] md:items-end"
        >
          <div>
            <label
              htmlFor="admin-order-search"
              className="mb-1.5 block text-xs font-bold text-ink-secondary"
            >
              Tìm kiếm đơn hàng
            </label>
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              />
              <input
                id="admin-order-search"
                type="text"
                value={tuKhoa}
                onChange={(event) => setTuKhoa(event.target.value)}
                placeholder="Mã đơn, tên khách, email hoặc số điện thoại..."
                className="field-control !pl-10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-order-status"
              className="mb-1.5 block text-xs font-bold text-ink-secondary"
            >
              Trạng thái đơn hàng
            </label>
            <select
              id="admin-order-status"
              value={trangThai}
              onChange={xuLyLocTrangThai}
              className="field-control"
            >
              {cacTrangThaiDonHang.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" className="w-full md:w-auto">
            <Search size={15} aria-hidden="true" />
            <span>Tìm kiếm</span>
          </Button>
        </form>
      </section>

      {loi && (
        <div className="flex flex-col gap-2">
          <AlertBanner variant="error" message={loi} />
          <div>
            <Button
              variant="outline"
              size="small"
              onClick={() => setLanTaiLai((giaTri) => giaTri + 1)}
            >
              Thử lại
            </Button>
          </div>
        </div>
      )}

      {/* BẢNG ĐƠN HÀNG */}
      <section className="bento-card overflow-hidden">
        <div className="border-b border-line p-5">
          <div className="flex items-center gap-2.5">
            {cheDoVanChuyen ? (
              <Truck size={19} className="text-cobalt" aria-hidden="true" />
            ) : (
              <ClipboardList
                size={19}
                className="text-accent"
                aria-hidden="true"
              />
            )}
            <h2 className="font-display text-lg font-bold text-ink-strong">
              {cheDoVanChuyen
                ? "Danh sách đơn hàng vận chuyển"
                : "Danh sách đơn hàng"}
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted">
            Tổng cộng {tongSoBanGhi} đơn hàng phù hợp.
          </p>
        </div>

        {dangTai ? (
          <Loading label="Đang tải đơn hàng..." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table min-w-[1050px]">
                <thead>
                  <tr>
                    <th>Đơn hàng</th>
                    <th>Khách hàng</th>
                    <th>Người nhận</th>
                    <th className="text-right">Tổng tiền</th>
                    <th>Thanh toán</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th className="text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody>
                  {danhSach.map((donHang) => (
                    <tr key={donHang.id}>
                      <td>
                        <p className="font-mono text-sm font-bold text-ink-strong">
                          {donHang.maDonHang}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                          {donHang.id}
                        </p>
                      </td>
                      <td>
                        <p className="text-sm font-bold text-ink-strong">
                          {donHang.tenKhachHang}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {donHang.emailKhachHang}
                        </p>
                      </td>
                      <td>
                        <p className="text-sm font-medium text-ink">
                          {donHang.tenNguoiNhan}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted">
                          {donHang.soDienThoaiNhan}
                        </p>
                      </td>
                      <td className="text-right">
                        <p className="font-mono text-sm font-bold text-ink-strong tabular-nums">
                          {dinhDangTienVietNam(donHang.tongThanhToan)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {getPaymentMethodLabel(
                            donHang.phuongThucThanhToan,
                            donHang.congThanhToan,
                          )}
                        </p>
                      </td>
                      <td>
                        <StatusBadge
                          label={
                            getPaymentStatusInfo(donHang.trangThaiThanhToan)
                              .label
                          }
                          tone={
                            getPaymentStatusInfo(donHang.trangThaiThanhToan)
                              .tone
                          }
                        />
                      </td>
                      <td>
                        <StatusBadge
                          label={getOrderStatusInfo(donHang.trangThai).label}
                          tone={getOrderStatusInfo(donHang.trangThai).tone}
                        />
                      </td>
                      <td className="font-mono text-xs text-muted tabular-nums">
                        {formatDateTime(donHang.ngayTao)}
                      </td>
                      <td className="text-right">
                        <Link
                          to={`/admin-preview/don-hang/${donHang.id}`}
                          className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-3.5 text-xs font-bold text-ink hover:border-ink hover:bg-surface-muted"
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>Xem</span>
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {danhSach.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-5 py-16 text-center">
                        <ClipboardList
                          size={32}
                          className="mx-auto text-muted-light"
                          aria-hidden="true"
                        />
                        <p className="mt-4 font-display text-sm font-bold text-ink-strong">
                          Không tìm thấy đơn hàng.
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Hãy thử thay đổi từ khóa hoặc trạng thái lọc.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-xs text-muted tabular-nums">
                TỔNG <strong className="text-ink">{tongSoBanGhi}</strong> ĐƠN ·
                TRANG {trang} / {tongSoTrang || 1}
              </p>

              <div className="flex gap-2">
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
                    dangTai || tongSoTrang === 0 || trang >= tongSoTrang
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

export default AdminOrdersPage;
