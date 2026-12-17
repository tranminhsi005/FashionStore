import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ArrowRight } from "lucide-react";
import { layDanhSachDonHang } from "../../services/orderService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { formatDateTime } from "../../utils/formatDate";
import {
  getOrderStatusInfo,
  getPaymentMethodLabel,
  getPaymentStatusInfo,
} from "../../utils/statusConfig";
import { layThongBaoLoi } from "../../utils/apiError";
import StatusBadge from "../../components/common/StatusBadge";
import AlertBanner from "../../components/common/AlertBanner";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import Skeleton from "../../components/common/Skeleton";
import Button from "../../components/common/Button";
import FsDraftBanner from "../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../hooks/useAiAgent";

const CAC_TRANG_THAI = [
  { value: "", label: "Tất cả" },
  { value: "cho_xac_nhan", label: "Chờ xác nhận" },
  { value: "da_xac_nhan", label: "Đã xác nhận" },
  { value: "dang_chuan_bi", label: "Đang chuẩn bị" },
  { value: "dang_giao", label: "Đang giao" },
  { value: "da_giao", label: "Đã giao" },
  { value: "da_huy", label: "Đã hủy" },
];

export default function OrdersPage() {
  const [danhSachDonHang, setDanhSachDonHang] = useState([]);
  const [trangThai, setTrangThai] = useState("");
  const [trang, setTrang] = useState(1);
  const [tongSoTrang, setTongSoTrang] = useState(0);
  const [tongSoBanGhi, setTongSoBanGhi] = useState(0);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [taiLai, setTaiLai] = useState(0);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "storefront",
    targetTypes: ["storefront_orders_filter"],
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (typeof p.trangThai === "string") {
        setTrangThai(p.trangThai);
        setTrang(1);
      }
      setFsDraftSummary(draft.summary || "Đã lọc danh sách đơn hàng theo yêu cầu.");
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDonHang() {
      setDangTai(true);
      setLoi("");
      try {
        const ketQua = await layDanhSachDonHang({
          trang,
          kichThuocTrang: 10,
          trangThai,
        });
        if (!state.alive) return;
        setDanhSachDonHang(ketQua.items || []);
        setTongSoTrang(ketQua.tongSoTrang || 0);
        setTongSoBanGhi(ketQua.tongSoBanGhi || 0);
      } catch (error) {
        if (state.alive) {
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (state.alive) setDangTai(false);
      }
    }

    taiDonHang();
    return () => {
      state.alive = false;
    };
  }, [trang, trangThai, taiLai]);

  function xuLyDoiTrangThai(giaTri) {
    setTrangThai(giaTri);
    setTrang(1);
  }

  return (
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell max-w-5xl">
        <nav
          aria-label="Đường dẫn"
          className="mb-5 flex items-center gap-2 font-mono text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/tai-khoan" className="transition-colors hover:text-ink">
            Tài khoản
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">Đơn hàng</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">ORDER TRACKING</p>
            <h1 className="section-heading mt-3">Đơn hàng của tôi</h1>
          </div>
          <span className="rounded-pill bg-surface-dark px-3.5 py-1.5 font-mono text-xs font-bold text-lime tabular-nums">
            {tongSoBanGhi} ĐƠN HÀNG
          </span>
        </div>

        <FsDraftBanner
          summary={fsDraftSummary}
          onDismiss={() => setFsDraftSummary("")}
          className="mb-6"
        />

        {/* TACTILE STATUS PILL FILTER */}
        <div
          role="group"
          aria-label="Lọc theo trạng thái đơn hàng"
          className="mb-6 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {CAC_TRANG_THAI.map((item) => {
            const active = trangThai === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => xuLyDoiTrangThai(item.value)}
                className={`fs-tactile shrink-0 rounded-pill px-4 py-2 text-xs font-bold ${
                  active
                    ? "bg-surface-dark text-white shadow-subtle"
                    : "border border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {loi && (
          <div className="mb-6 flex flex-col gap-2">
            <AlertBanner variant="error" message={loi} />
            <div>
              <Button
                variant="outline"
                size="small"
                onClick={() => setTaiLai((c) => c + 1)}
              >
                Thử lại
              </Button>
            </div>
          </div>
        )}

        {dangTai && (
          <div className="space-y-4">
            <Skeleton variant="card" count={3} className="h-40" />
          </div>
        )}

        {!dangTai && !loi && danhSachDonHang.length === 0 && (
          <EmptyState
            icon={Package}
            title="Chưa có đơn hàng nào"
            description="Bạn chưa có đơn hàng phù hợp với trạng thái đã chọn."
            action={
              <Link
                to="/san-pham"
                className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-surface-dark px-6 text-sm font-bold text-white hover:bg-primary-hover"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        )}

        {!dangTai && !loi && danhSachDonHang.length > 0 && (
          <div className="space-y-4">
            {danhSachDonHang.map((donHang) => {
              const status = getOrderStatusInfo(donHang.trangThai);
              return (
                <article
                  key={donHang.id}
                  className="bento-card p-5 hover:border-ink/25 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                        MÃ ĐƠN HÀNG
                      </p>
                      <h2 className="mt-1 font-mono text-base font-bold text-ink-strong">
                        {donHang.maDonHang}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-muted tabular-nums">
                        {formatDateTime(donHang.ngayTao)}
                      </p>
                    </div>

                    <StatusBadge label={status.label} tone={status.tone} />
                  </div>

                  <div className="grid grid-cols-1 gap-4 py-4 text-sm sm:grid-cols-3">
                    <div>
                      <p className="font-mono text-[11px] uppercase text-muted">
                        Người nhận
                      </p>
                      <p className="mt-1 font-semibold text-ink">
                        {donHang.tenNguoiNhan}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-muted">
                        Sản phẩm
                      </p>
                      <p className="mt-1 font-semibold text-ink tabular-nums">
                        {donHang.soLoaiSanPham} loại ·{" "}
                        {donHang.tongSoLuongSanPham} sản phẩm
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-muted">
                        Thanh toán
                      </p>
                      <p className="mt-1 font-semibold text-ink">
                        {getPaymentMethodLabel(
                          donHang.phuongThucThanhToan,
                          donHang.congThanhToan,
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {getPaymentStatusInfo(donHang.trangThaiThanhToan).label}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                    <div>
                      <p className="text-xs text-muted">Tổng thanh toán</p>
                      <p className="mt-0.5 font-mono text-lg font-bold text-accent tabular-nums">
                        {dinhDangTienVietNam(donHang.tongThanhToan)}
                      </p>
                    </div>

                    <Link
                      to={`/don-hang/${donHang.id}`}
                      className="fs-tactile inline-flex h-9.5 items-center gap-1.5 rounded-pill bg-surface-dark px-4 text-xs font-bold text-white hover:bg-primary-hover"
                    >
                      <span>Xem chi tiết</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!dangTai && tongSoTrang > 1 && (
          <div className="mt-8">
            <Pagination
              trang={trang}
              tongSoTrang={tongSoTrang}
              tongSoBanGhi={tongSoBanGhi}
              onChangeTrang={setTrang}
            />
          </div>
        )}
      </div>
    </div>
  );
}
