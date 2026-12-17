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
import AlertBanner from "../../components/common/AlertBanner";
import { useAiDraft } from "../../hooks/useAiAgent";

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
  const [cancelDraft, setCancelDraft] = useState(null);
  const [fsDraftNotice, setFsDraftNotice] = useState("");

  useAiDraft({
    mode: "storefront",
    targetTypes: ["storefront_cancel_order_draft"],
    enabled: !dangTai && Boolean(donHang),
    onDraft: (draft) => {
      const coTheHuy =
        donHang?.trangThai === "cho_xac_nhan" ||
        donHang?.trangThai === "da_xac_nhan";
      if (!coTheHuy) {
        setFsDraftNotice("Đơn hàng hiện tại không còn ở trạng thái cho phép hủy.");
        return;
      }
      setFsDraftNotice("");
      setCancelDraft({
        id: draft.id,
        lyDoHuy: draft.payload?.lyDoHuy || "",
        summary: draft.summary || "FS đã mở form hủy đơn và điền sẵn lý do nháp.",
      });
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiChiTietDonHang() {
      setDangTai(true);
      setLoi("");
      try {
        const ketQua = await layChiTietDonHang(id);
        if (!state.alive) return;
        setDonHang(ketQua);
      } catch (error) {
        if (state.alive) {
          setLoi(layThongBaoLoi(error));
          setDonHang(null);
        }
      } finally {
        if (state.alive) setDangTai(false);
      }
    }

    taiChiTietDonHang();
    return () => {
      state.alive = false;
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
      // Clipboard API unavailable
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
              className="fs-tactile inline-flex h-11 items-center rounded-pill bg-surface-dark px-6 text-sm font-bold text-white hover:bg-primary-hover"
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
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell max-w-5xl">
        {vuaDatHang && (
          <div
            role="status"
            className="mb-7 flex items-start gap-3.5 rounded-2xl border border-success-border bg-success-bg p-5 text-success shadow-subtle"
          >
            <CheckCircle2 size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-bold">
                Đặt hàng thành công!
              </p>
              <p className="mt-1 text-sm opacity-90">
                FashionStore đã tiếp nhận đơn hàng của bạn. Chúng tôi
                sẽ xác nhận và chuẩn bị giao hàng sớm nhất.
              </p>
            </div>
          </div>
        )}

        <nav
          aria-label="Đường dẫn"
          className="mb-5 flex flex-wrap items-center gap-2 font-mono text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/don-hang" className="transition-colors hover:text-ink">
            Đơn hàng
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">{donHang.maDonHang}</span>
        </nav>

        <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">ORDER RECEIPT</p>
            <h1 className="mt-3 font-display text-3xl font-bold text-ink-strong sm:text-4xl">
              Đơn hàng{" "}
              <span className="font-mono text-2xl text-cobalt sm:text-3xl">
                {donHang.maDonHang}
              </span>
            </h1>
            <p className="mt-2 font-mono text-xs text-muted tabular-nums">
              Đặt lúc: {formatDateTime(donHang.ngayTao)}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <span className="font-mono text-[11px] uppercase text-muted">
              Trạng thái xử lý
            </span>
            <StatusBadge label={orderStatus.label} tone={orderStatus.tone} />
          </div>
        </div>

        {/* VIETQR PAYMENT CALLOUT */}
        {canThanhToanVietQr && (
          <section className="bento-card mb-6 overflow-hidden !border-cobalt/35 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cobalt text-white shadow-glow-cobalt">
                  <QrCode size={20} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-ink-strong">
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
              <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border border-line bg-white p-3 shadow-subtle">
                <img
                  src={vietQr.qrUrl}
                  alt={`Mã VietQR thanh toán đơn ${donHang.maDonHang}`}
                  className="mx-auto aspect-square w-full object-contain"
                />
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/70 px-4 py-2.5">
                  <span className="text-muted">Ngân hàng</span>
                  <span className="font-bold text-ink-strong">
                    {vietQr.tenNganHang} ({vietQr.maNganHang})
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/70 px-4 py-2.5">
                  <span className="text-muted">Chủ tài khoản</span>
                  <span className="font-bold text-ink-strong">
                    {vietQr.chuTaiKhoan}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/70 px-4 py-2.5">
                  <span className="text-muted">Số tài khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-ink-strong">
                      {vietQr.soTaiKhoan}
                    </span>
                    <button
                      type="button"
                      onClick={() => xuLySaoChep("stk", vietQr.soTaiKhoan)}
                      className="fs-tactile inline-flex items-center gap-1 rounded-pill border border-line-strong bg-surface px-2.5 py-1 text-xs font-semibold text-[#0A1A3C] hover:bg-[#0A1A3C] hover:text-white"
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

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/70 px-4 py-2.5">
                  <span className="text-muted">Số tiền</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-accent tabular-nums">
                      {dinhDangTienVietNam(vietQr.soTien)}
                    </span>
                    <button
                      type="button"
                      onClick={() => xuLySaoChep("tien", vietQr.soTien)}
                      className="fs-tactile inline-flex items-center gap-1 rounded-pill border border-line-strong bg-surface px-2.5 py-1 text-xs font-semibold text-[#0A1A3C] hover:bg-[#0A1A3C] hover:text-white"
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

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cobalt/35 bg-cobalt-soft/60 px-4 py-2.5">
                  <span className="text-muted">Nội dung chuyển khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-cobalt">
                      {vietQr.noiDungChuyenKhoan}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        xuLySaoChep("noidung", vietQr.noiDungChuyenKhoan)
                      }
                      className="fs-tactile inline-flex items-center gap-1 rounded-pill border border-line-strong bg-surface px-2.5 py-1 text-xs font-semibold text-[#0A1A3C] hover:bg-[#0A1A3C] hover:text-white"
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
                    <span>Kiểm tra trạng thái</span>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {fsDraftNotice && (
          <AlertBanner
            variant="warning"
            message={fsDraftNotice}
            onClose={() => setFsDraftNotice("")}
            className="mb-6"
          />
        )}

        {coTheHuyDon && (
          <CancelOrderSection
            key={cancelDraft?.id || "cancel-default"}
            donHangId={id}
            onHuyThanhCong={xuLySauKhiHuy}
            initialCancelDraft={cancelDraft}
            onDismissDraft={() => setCancelDraft(null)}
          />
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="bento-card p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
              Địa chỉ giao hàng
            </h2>
            <p className="mt-3 font-display text-lg font-bold text-ink-strong">
              {donHang.tenNguoiNhan}
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              {donHang.soDienThoaiNhan}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {donHang.diaChiChiTietNhan}, {donHang.phuongXaNhan},{" "}
              {donHang.quanHuyenNhan && `${donHang.quanHuyenNhan}, `}
              {donHang.tinhThanhNhan}
            </p>
          </section>

          <section className="bento-card p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
              Thông tin thanh toán
            </h2>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted">Phương thức</span>
                <span className="font-semibold text-ink">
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
                <span className="font-mono text-xs font-bold text-ink">
                  {donHang.tienTe || "VND"}
                </span>
              </div>
            </div>
          </section>
        </div>

        <section className="bento-card mt-6 p-6 sm:p-7">
          <h2 className="font-display text-2xl font-bold text-ink-strong">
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
                    <p className="font-display text-base font-bold text-ink-strong">
                      {item.tenSanPham}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">
                      SKU: {item.sku || "—"}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {item.tenKichCo || "Không có size"} ·{" "}
                      {item.tenMauSac || "Không có màu"} · Số lượng:{" "}
                      <strong className="font-mono text-ink">
                        {item.soLuong}
                      </strong>
                    </p>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="font-mono text-sm font-bold text-ink-strong">
                      {dinhDangTienVietNam(item.thanhTien)}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">
                      Đơn giá: {dinhDangTienVietNam(item.donGia)}
                    </p>
                    {item.tienGiamGia > 0 && (
                      <p className="mt-0.5 font-mono text-xs text-success">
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

        <section className="bento-card mt-6 ml-auto max-w-md p-6">
          <h2 className="font-display text-base font-bold text-ink-strong">
            Tổng kết đơn hàng
          </h2>
          <div className="mt-4 space-y-3 border-b border-line pb-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Tiền hàng</span>
              <span className="font-mono font-semibold text-ink tabular-nums">
                {dinhDangTienVietNam(donHang.tongTienHang)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Giảm giá</span>
              <span className="font-mono font-semibold text-success tabular-nums">
                - {dinhDangTienVietNam(donHang.tienGiamGia)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Phí vận chuyển</span>
              <span className="font-mono font-semibold text-ink tabular-nums">
                {dinhDangTienVietNam(donHang.phiVanChuyen)}
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-4 pt-4">
            <span className="text-sm font-bold text-ink">Tổng thanh toán</span>
            <span className="font-mono text-xl font-bold text-accent tabular-nums">
              {dinhDangTienVietNam(donHang.tongThanhToan)}
            </span>
          </div>
        </section>

        {donHang.ghiChuKhachHang && (
          <section className="bento-card mt-6 p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
              Ghi chú đơn hàng
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
              {donHang.ghiChuKhachHang}
            </p>
          </section>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/don-hang"
            className="fs-tactile inline-flex h-10.5 items-center gap-2 rounded-pill bg-surface-dark px-5 text-sm font-bold text-white hover:bg-primary-hover"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Lịch sử đơn hàng</span>
          </Link>
          <Link
            to="/san-pham"
            className="fs-tactile inline-flex h-10.5 items-center rounded-pill border border-line-strong bg-surface px-5 text-sm font-bold text-ink hover:border-ink hover:bg-surface-muted"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
}
