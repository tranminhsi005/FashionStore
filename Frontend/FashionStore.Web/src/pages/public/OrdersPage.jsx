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

const CAC_TRANG_THAI = [
  { value: "", label: "Tất cả đơn hàng" },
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

  useEffect(() => {
    let componentConTonTai = true;

    async function taiDonHang() {
      setDangTai(true);
      setLoi("");
      try {
        const ketQua = await layDanhSachDonHang({
          trang,
          kichThuocTrang: 10,
          trangThai,
        });
        if (!componentConTonTai) return;
        setDanhSachDonHang(ketQua.items || []);
        setTongSoTrang(ketQua.tongSoTrang || 0);
        setTongSoBanGhi(ketQua.tongSoBanGhi || 0);
      } catch (error) {
        if (componentConTonTai) {
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (componentConTonTai) setDangTai(false);
      }
    }

    taiDonHang();
    return () => {
      componentConTonTai = false;
    };
  }, [trang, trangThai, taiLai]);

  function xuLyDoiTrangThai(giaTri) {
    setTrangThai(giaTri);
    setTrang(1);
  }

  return (
    <div className="bg-paper py-10 md:py-14">
      <div className="container-shell max-w-5xl">
        {/* BREADCRUMB */}
        <nav
          aria-label="Đường dẫn"
          className="mb-6 flex items-center gap-2 text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/tai-khoan" className="transition-colors hover:text-ink">
            Tài khoản
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-ink">Đơn hàng của tôi</span>
        </nav>

        {/* HEADER */}
        <div className="mb-8 border-b border-line pb-6">
          <p className="eyebrow">Lịch sử mua sắm</p>
          <h1 className="section-heading mt-2">Đơn hàng của tôi</h1>
          <p className="mt-2 text-sm text-muted">
            Theo dõi trạng thái xử lý và chi tiết các đơn hàng bạn đã đặt.
          </p>
        </div>

        {/* FILTER */}
        <div className="surface-card mb-6 flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <p className="text-sm text-muted tabular-nums">
            Tổng cộng{" "}
            <strong className="font-semibold text-ink">{tongSoBanGhi}</strong> đơn
            hàng
          </p>

          <div className="flex items-center gap-2">
            <label htmlFor="order-status-filter" className="text-xs text-muted">
              Trạng thái:
            </label>
            <select
              id="order-status-filter"
              value={trangThai}
              onChange={(event) => xuLyDoiTrangThai(event.target.value)}
              className="field-control !w-auto !py-1.5 !text-xs"
            >
              {CAC_TRANG_THAI.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ERROR */}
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

        {/* LOADING */}
        {dangTai && (
          <div className="space-y-4">
            <Skeleton variant="card" count={3} className="h-40" />
          </div>
        )}

        {/* EMPTY */}
        {!dangTai && !loi && danhSachDonHang.length === 0 && (
          <EmptyState
            icon={Package}
            title="Chưa có đơn hàng nào"
            description="Bạn chưa có đơn hàng phù hợp với trạng thái đã chọn."
            action={
              <Link
                to="/san-pham"
                className="inline-flex h-11 items-center gap-2 rounded-control bg-ink px-6 text-sm font-medium text-white hover:bg-primary-hover"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        )}

        {/* LIST */}
        {!dangTai && !loi && danhSachDonHang.length > 0 && (
          <div className="space-y-4">
            {danhSachDonHang.map((donHang) => {
              const status = getOrderStatusInfo(donHang.trangThai);
              return (
                <article
                  key={donHang.id}
                  className="surface-card p-5 transition-colors hover:border-line-strong sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Mã đơn hàng
                      </p>
                      <h2 className="mt-1 font-mono text-sm font-bold text-ink-strong">
                        {donHang.maDonHang}
                      </h2>
                      <p className="mt-1 text-xs text-muted tabular-nums">
                        {formatDateTime(donHang.ngayTao)}
                      </p>
                    </div>

                    <StatusBadge label={status.label} tone={status.tone} />
                  </div>

                  <div className="grid grid-cols-1 gap-4 py-4 text-sm sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-muted">Người nhận</p>
                      <p className="mt-1 font-medium text-ink">
                        {donHang.tenNguoiNhan}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Sản phẩm</p>
                      <p className="mt-1 font-medium text-ink tabular-nums">
                        {donHang.soLoaiSanPham} loại ·{" "}
                        {donHang.tongSoLuongSanPham} sản phẩm
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Thanh toán</p>
                      <p className="mt-1 font-medium text-ink">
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
                      <p className="mt-0.5 text-lg font-bold text-ink-strong tabular-nums">
                        {dinhDangTienVietNam(donHang.tongThanhToan)}
                      </p>
                    </div>

                    <Link
                      to={`/don-hang/${donHang.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-control border border-ink px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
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

        {/* PAGINATION */}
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
