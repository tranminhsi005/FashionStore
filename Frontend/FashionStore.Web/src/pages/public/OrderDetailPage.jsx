import { useEffect, useRef, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  QrCode,
  Copy,
  Check,
  RefreshCw,
} from "lucide-react";
import { layChiTietDonHang } from "../../services/orderService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { formatDateTime } from "../../utils/formatDate";
import {
  getOrderStatusInfo,
  getPaymentMethodLabel,
  getPaymentStatusInfo,
} from "../../utils/statusConfig";
import { layThongBaoLoi } from "../../utils/apiError";
import CancelOrderSection from "../../components/order/CancelOrderSection";
import Loading from "../../components/common/Loading";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";

export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const vuaDatHang = location.state?.vuaDatHang === true;
  const [daSaoChep, setDaSaoChep] = useState("");
  const copyTimerRef = useRef(null);

  const [donHang, setDonHang] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);

  useEffect(() => {
    let componentConTonTai = true;

    async function taiChiTietDonHang() {
      setDangTai(true);
      setLoi("");
      try {
        const ketQua = await layChiTietDonHang(id);
        if (!componentConTonTai) return;
        setDonHang(ketQua);
      } catch (error) {
        if (componentConTonTai) {
          setLoi(layThongBaoLoi(error));
          setDonHang(null);
        }
      } finally {
        if (componentConTonTai) setDangTai(false);
      }
    }

    taiChiTietDonHang();
    return () => {
      componentConTonTai = false;
    };
  }, [id, lanTaiLai]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function xuLySauKhiHuy() {
    setLanTaiLai((giaTriCu) => giaTriCu + 1);
  }

  async function xuLySaoChep(nhan, giaTri) {
    if (!giaTri) return;
    try {
      await navigator.clipboard.writeText(String(giaTri));
      setDaSaoChep(nhan);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setDaSaoChep("");
      }, 2000);
    } catch {
      // Trình duyệt không cho phép clipboard API
    }
  }

  if (dangTai) {
    return (
      <div className="container-shell py-20">
        <Loading label="Đang tải thông tin đơn hàng..." />
      </div>
    );
  }

  if (loi || !donHang) {
    return (
      <div className="container-shell py-20">
        <EmptyState
          icon={ShoppingBag}
          title="Không tìm thấy đơn hàng"
          description={
            loi || "Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn."
          }
          action={
            <Link
              to="/don-hang"
              className="inline-flex h-11 items-center rounded-control bg-ink px-6 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Xem đơn hàng của tôi
            </Link>
          }
        />
      </div>
    );
  }

  const chiTiet = donHang.chiTietDonHangs || [];
  const coTheHuyDon =
    ["cho_xac_nhan", "da_xac_nhan"].includes(donHang.trangThai) &&
    donHang.trangThaiThanhToan !== "da_thanh_toan" &&
    donHang.trangThaiThanhToan !== "da_hoan_tien";
  const canThanhToanVietQr =
    donHang.phuongThucThanhToan === "chuyen_khoan" &&
    donHang.trangThaiThanhToan !== "da_thanh_toan" &&
    donHang.trangThai !== "da_huy" &&
    donHang.trangThai !== "da_giao";
  const vietQr = donHang.thongTinVietQr || {
    maNganHang: "VCB",
    tenNganHang: "Vietcombank",
    soTaiKhoan: "1060862045",
    chuTaiKhoan: "TRAN MINH SI",
    soTien: Math.round(Number(donHang.tongThanhToan || 0)),
    noiDungChuyenKhoan: donHang.maDonHang,
    qrUrl: `https://img.vietqr.io/image/VCB-1060862045-compact2.png?amount=${Math.round(Number(donHang.tongThanhToan || 0))}&addInfo=${encodeURIComponent(donHang.maDonHang || "")}&accountName=${encodeURIComponent("TRAN MINH SI")}`,
  };
  const orderStatus = getOrderStatusInfo(donHang.trangThai);
  const paymentStatus = getPaymentStatusInfo(donHang.trangThaiThanhToan);

  return (
    <div className="bg-paper py-10 md:py-14">
      <div className="container-shell max-w-5xl">
        {/* SUCCESS BANNER */}
        {vuaDatHang && (
          <div
            role="status"
            className="mb-8 flex items-start gap-3.5 rounded-card border border-success-border bg-success-bg p-5 text-success"
          >
            <CheckCircle2 size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-base font-semibold">Đặt hàng thành công!</p>
              <p className="mt-1 text-sm opacity-90">
                FashionStore đã tiếp nhận đơn hàng của bạn. Chúng tôi sẽ xác nhận
                và chuẩn bị giao hàng sớm nhất.
              </p>
            </div>
          </div>
        )}

        {/* BREADCRUMB */}
        <nav
          aria-label="Đường dẫn"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/don-hang" className="transition-colors hover:text-ink">
            Đơn hàng
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-ink">{donHang.maDonHang}</span>
        </nav>

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">Chi tiết đơn hàng</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink-strong sm:text-4xl">
              Đơn hàng{" "}
              <span className="font-mono text-2xl sm:text-3xl">
                {donHang.maDonHang}
              </span>
            </h1>
            <p className="mt-2 text-sm text-muted tabular-nums">
              Đặt lúc: {formatDateTime(donHang.ngayTao)}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <span className="text-xs text-muted">Trạng thái đơn hàng</span>
            <StatusBadge label={orderStatus.label} tone={orderStatus.tone} />
          </div>
        </div>

        {/* VIETQR PAYMENT CALLOUT */}
        {canThanhToanVietQr && (
          <section className="surface-card mb-6 overflow-hidden border border-accent/30 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-dark">
                  <QrCode size={20} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink-strong">
                    Quét mã VietQR để thanh toán đơn hàng
                  </h2>
                  <p className="text-xs text-muted">
                    Mở ứng dụng ngân hàng bất kỳ, quét mã để tự động điền số tiền
                    và nội dung chuyển khoản.
                  </p>
                </div>
              </div>

              <StatusBadge label="Chờ thanh toán" tone="warning" />
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-[260px_minmax(0,1fr)]">
              <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-card border border-line bg-white p-3">
                <img
                  src={vietQr.qrUrl}
                  alt={`Mã VietQR thanh toán đơn ${donHang.maDonHang}`}
                  className="mx-auto aspect-square w-full object-contain"
                />
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-paper-dark/45 px-4 py-2.5">
                  <span className="text-muted">Ngân hàng</span>
                  <span className="font-semibold text-ink-strong">
                    {vietQr.tenNganHang} ({vietQr.maNganHang})
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-paper-dark/45 px-4 py-2.5">
                  <span className="text-muted">Chủ tài khoản</span>
                  <span className="font-semibold text-ink-strong">
                    {vietQr.chuTaiKhoan}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-paper-dark/45 px-4 py-2.5">
                  <span className="text-muted">Số tài khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-ink-strong">
                      {vietQr.soTaiKhoan}
                    </span>
                    <button
                      type="button"
                      onClick={() => xuLySaoChep("stk", vietQr.soTaiKhoan)}
                      className="inline-flex items-center gap-1 rounded-control border border-line bg-white px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-ink"
                    >
                      {daSaoChep === "stk" ? (
                        <>
                          <Check size={12} className="text-success" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-paper-dark/45 px-4 py-2.5">
                  <span className="text-muted">Số tiền</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink-strong tabular-nums">
                      {dinhDangTienVietNam(vietQr.soTien)}
                    </span>
                    <button
                      type="button"
                      onClick={() => xuLySaoChep("tien", vietQr.soTien)}
                      className="inline-flex items-center gap-1 rounded-control border border-line bg-white px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-ink"
                    >
                      {daSaoChep === "tien" ? (
                        <>
                          <Check size={12} className="text-success" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-accent/40 bg-accent/[0.06] px-4 py-2.5">
                  <span className="text-muted">Nội dung chuyển khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-accent-dark">
                      {vietQr.noiDungChuyenKhoan}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        xuLySaoChep("noidung", vietQr.noiDungChuyenKhoan)
                      }
                      className="inline-flex items-center gap-1 rounded-control border border-line bg-white px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-ink"
                    >
                      {daSaoChep === "noidung" ? (
                        <>
                          <Check size={12} className="text-success" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-muted">
                    Sau khi chuyển khoản thành công, quản trị viên sẽ kiểm tra
                    và xác nhận thanh toán cho đơn hàng của bạn.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="small"
                    onClick={() => setLanTaiLai((giaTriCu) => giaTriCu + 1)}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    <span>Tôi đã chuyển khoản · Kiểm tra trạng thái</span>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CANCEL SECTION */}
        {coTheHuyDon && (
          <CancelOrderSection donHangId={id} onHuyThanhCong={xuLySauKhiHuy} />
        )}

        {/* ADDRESS & PAYMENT */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="surface-card p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Địa chỉ giao hàng
            </h2>
            <p className="mt-3 text-base font-semibold text-ink-strong">
              {donHang.tenNguoiNhan}
            </p>
            <p className="mt-1 text-sm text-muted">{donHang.soDienThoaiNhan}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {donHang.diaChiChiTietNhan}, {donHang.phuongXaNhan},{" "}
              {donHang.quanHuyenNhan && `${donHang.quanHuyenNhan}, `}
              {donHang.tinhThanhNhan}
            </p>
          </section>

          <section className="surface-card p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Thông tin thanh toán
            </h2>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted">Phương thức</span>
                <span className="font-medium text-ink">
                  {getPaymentMethodLabel(
                    donHang.phuongThucThanhToan,
                    donHang.congThanhToan,
                  )}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted">Trạng thái</span>
                <StatusBadge
                  label={paymentStatus.label}
                  tone={paymentStatus.tone}
                />
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted">Tiền tệ</span>
                <span className="font-mono text-xs font-medium text-ink">
                  {donHang.tienTe || "VND"}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* ITEMS */}
        <section className="surface-card mt-6 p-6 sm:p-7">
          <h2 className="font-display text-2xl font-semibold text-ink-strong">
            Sản phẩm trong đơn hàng
          </h2>

          <div className="mt-5 divide-y divide-line">
            {chiTiet.length > 0 ? (
              chiTiet.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-strong">
                      {item.tenSanPham}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">
                      SKU: {item.sku || "—"}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {item.tenKichCo || "Không có size"} ·{" "}
                      {item.tenMauSac || "Không có màu"} · Số lượng:{" "}
                      <strong className="text-ink">{item.soLuong}</strong>
                    </p>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-sm font-bold text-ink-strong">
                      {dinhDangTienVietNam(item.thanhTien)}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Đơn giá: {dinhDangTienVietNam(item.donGia)}
                    </p>
                    {item.tienGiamGia > 0 && (
                      <p className="mt-0.5 text-xs text-success">
                        Giảm: {dinhDangTienVietNam(item.tienGiamGia)}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted">
                Không có thông tin sản phẩm trong đơn hàng.
              </p>
            )}
          </div>
        </section>

        {/* SUMMARY */}
        <section className="surface-card ml-auto mt-6 max-w-md p-6">
          <h2 className="text-sm font-semibold text-ink-strong">
            Tổng kết đơn hàng
          </h2>
          <div className="mt-4 space-y-3 border-b border-line pb-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Tiền hàng</span>
              <span className="font-medium text-ink tabular-nums">
                {dinhDangTienVietNam(donHang.tongTienHang)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Giảm giá</span>
              <span className="font-medium text-success tabular-nums">
                - {dinhDangTienVietNam(donHang.tienGiamGia)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Phí vận chuyển</span>
              <span className="font-medium text-ink tabular-nums">
                {dinhDangTienVietNam(donHang.phiVanChuyen)}
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-4 pt-4">
            <span className="text-sm font-semibold text-ink">
              Tổng thanh toán
            </span>
            <span className="text-xl font-bold text-ink-strong tabular-nums">
              {dinhDangTienVietNam(donHang.tongThanhToan)}
            </span>
          </div>
        </section>

        {/* CUSTOMER NOTE */}
        {donHang.ghiChuKhachHang && (
          <section className="surface-card mt-6 p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Ghi chú đơn hàng
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
              {donHang.ghiChuKhachHang}
            </p>
          </section>
        )}

        {/* FOOTER ACTIONS */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/don-hang"
            className="inline-flex h-10 items-center gap-2 rounded-control bg-ink px-5 text-sm font-medium text-white hover:bg-primary-hover"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Lịch sử đơn hàng</span>
          </Link>
          <Link
            to="/san-pham"
            className="inline-flex h-10 items-center rounded-control border border-line-strong bg-surface px-5 text-sm font-medium text-ink hover:border-ink hover:bg-paper-dark"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
}
