import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  Wallet,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import {
  taoLienKetThanhToanMomo,
  xacNhanKetQuaMomo,
} from "../../services/orderService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layThongBaoLoi } from "../../utils/apiError";
import Loading from "../../components/common/Loading";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";
import { getPaymentStatusInfo } from "../../utils/statusConfig";

export default function MomoReturnPage() {
  const [searchParams] = useSearchParams();
  const [ketQua, setKetQua] = useState(null);
  const [dangXacThuc, setDangXacThuc] = useState(() => {
    const partnerCode = searchParams.get("partnerCode");
    const orderId = searchParams.get("orderId");
    const requestId = searchParams.get("requestId");
    const signature = searchParams.get("signature");
    return Boolean(partnerCode && orderId && requestId && signature);
  });
  const [loi, setLoi] = useState(() => {
    const partnerCode = searchParams.get("partnerCode");
    const orderId = searchParams.get("orderId");
    const requestId = searchParams.get("requestId");
    const signature = searchParams.get("signature");
    return partnerCode && orderId && requestId && signature
      ? ""
      : "Thiếu thông tin xác thực giao dịch từ cổng MoMo.";
  });
  const [dangThanhToanLai, setDangThanhToanLai] = useState(false);

  const searchString = searchParams.toString();

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const partnerCode = params.get("partnerCode") || "";
    const orderId = params.get("orderId") || "";
    const requestId = params.get("requestId") || "";
    const signature = params.get("signature") || "";

    if (!partnerCode || !orderId || !requestId || !signature) {
      return undefined;
    }

    const controller = new AbortController();

    xacNhanKetQuaMomo({
      partnerCode,
      orderId,
      requestId,
      amount: Number(params.get("amount") || 0),
      orderInfo: params.get("orderInfo") || "",
      orderType: params.get("orderType") || "",
      transId: Number(params.get("transId") || 0),
      resultCode: Number(params.get("resultCode") ?? -1),
      message: params.get("message") || "",
      payType: params.get("payType") || "",
      responseTime: Number(params.get("responseTime") || 0),
      extraData: params.get("extraData") || "",
      signature,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          setKetQua(data);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoi(layThongBaoLoi(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDangXacThuc(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [searchString]);

  async function xuLyThanhToanLai() {
    if (!ketQua?.donHangId || dangThanhToanLai) return;
    setDangThanhToanLai(true);
    setLoi("");
    try {
      const linkMomo = await taoLienKetThanhToanMomo(ketQua.donHangId);
      if (!linkMomo?.payUrl) {
        throw new Error("Không nhận được liên kết thanh toán từ MoMo.");
      }
      window.location.href = linkMomo.payUrl;
    } catch (error) {
      setLoi(layThongBaoLoi(error));
      setDangThanhToanLai(false);
    }
  }

  if (dangXacThuc) {
    return (
      <div className="bg-paper py-20">
        <div className="container-shell max-w-2xl">
          <Loading label="Đang xác thực kết quả thanh toán với MoMo..." />
        </div>
      </div>
    );
  }

  const paymentStatus = ketQua
    ? getPaymentStatusInfo(ketQua.trangThaiThanhToan)
    : null;

  return (
    <div className="bg-paper py-12 md:py-16">
      <div className="container-shell max-w-2xl">
        {loi && !ketQua ? (
          <div className="surface-card p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-bg text-danger">
              <XCircle size={28} aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold text-ink-strong sm:text-3xl">
              Không thể xác thực giao dịch
            </h1>
            <AlertBanner variant="error" message={loi} className="mt-5 text-left" />
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/don-hang"
                className="inline-flex h-11 items-center rounded-control bg-ink px-6 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Xem đơn hàng của tôi
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center rounded-control border border-line-strong px-6 text-sm font-medium text-ink hover:border-ink"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        ) : (
          <div className="surface-card p-8 sm:p-10">
            <div className="text-center">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                  ketQua?.thanhCong
                    ? "bg-success-bg text-success"
                    : "bg-danger-bg text-danger"
                }`}
              >
                {ketQua?.thanhCong ? (
                  <CheckCircle2 size={32} aria-hidden="true" />
                ) : (
                  <XCircle size={32} aria-hidden="true" />
                )}
              </div>

              <p className="eyebrow mt-5 inline-flex items-center gap-1.5">
                <Wallet size={13} aria-hidden="true" />
                <span>Cổng thanh toán MoMo</span>
              </p>

              <h1 className="mt-2 font-display text-3xl font-semibold text-ink-strong">
                {ketQua?.thanhCong
                  ? "Thanh toán thành công"
                  : "Thanh toán chưa hoàn tất"}
              </h1>

              <p className="mt-2 text-sm text-muted">{ketQua?.thongBao}</p>
            </div>

            {loi && (
              <AlertBanner
                variant="error"
                message={loi}
                onClose={() => setLoi("")}
                className="mt-6"
              />
            )}

            <div className="mt-8 space-y-3 rounded-control border border-line bg-paper-dark/45 p-5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted">Mã đơn hàng</span>
                <span className="font-mono font-semibold text-ink-strong">
                  {ketQua?.maDonHang}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted">Trạng thái thanh toán</span>
                {paymentStatus && (
                  <StatusBadge
                    label={paymentStatus.label}
                    tone={paymentStatus.tone}
                  />
                )}
              </div>

              {ketQua?.maGiaoDichMomo && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted">Mã giao dịch MoMo</span>
                  <span className="font-mono text-xs font-medium text-ink">
                    {ketQua.maGiaoDichMomo}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-muted">Số tiền giao dịch</span>
                <span className="text-base font-bold text-ink-strong tabular-nums">
                  {dinhDangTienVietNam(ketQua?.soTien || 0)}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {!ketQua?.thanhCong && ketQua?.donHangId && (
                <Button
                  type="button"
                  variant="primary"
                  size="large"
                  loading={dangThanhToanLai}
                  onClick={xuLyThanhToanLai}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Thử thanh toán lại qua MoMo</span>
                </Button>
              )}

              {ketQua?.donHangId && (
                <Link
                  to={`/don-hang/${ketQua.donHangId}`}
                  className={`inline-flex h-11 items-center gap-2 rounded-control px-6 text-sm font-medium transition-colors ${
                    ketQua?.thanhCong
                      ? "bg-ink text-white hover:bg-primary-hover"
                      : "border border-line-strong text-ink hover:border-ink"
                  }`}
                >
                  <span>Xem chi tiết đơn hàng</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}

              <Link
                to="/san-pham"
                className="inline-flex h-11 items-center rounded-control border border-line px-6 text-sm font-medium text-muted transition-colors hover:border-ink hover:text-ink"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
