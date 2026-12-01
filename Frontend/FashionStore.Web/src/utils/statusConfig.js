export const ORDER_STATUS_MAP = {
  cho_xac_nhan: { label: "Chờ xác nhận", tone: "warning" },
  da_xac_nhan: { label: "Đã xác nhận", tone: "info" },
  dang_chuan_bi: { label: "Đang chuẩn bị", tone: "accent" },
  dang_giao: { label: "Đang giao hàng", tone: "info" },
  da_giao: { label: "Đã giao", tone: "success" },
  da_huy: { label: "Đã hủy", tone: "danger" },
};

export function getOrderStatusInfo(trangThai) {
  return (
    ORDER_STATUS_MAP[trangThai] || {
      label: trangThai || "Không xác định",
      tone: "neutral",
    }
  );
}

export function getPaymentStatusInfo(trangThai) {
  switch (trangThai) {
    case "da_thanh_toan":
      return { label: "Đã thanh toán", tone: "success" };
    case "chua_thanh_toan":
      return { label: "Chưa thanh toán", tone: "warning" };
    case "da_hoan_tien":
      return { label: "Đã hoàn tiền", tone: "info" };
    case "that_bai":
      return { label: "Thanh toán lỗi", tone: "danger" };
    default:
      return { label: trangThai || "—", tone: "neutral" };
  }
}

export function getPaymentMethodLabel(phuongThuc) {
  switch (phuongThuc) {
    case "cod":
      return "Thanh toán khi nhận hàng (COD)";
    case "chuyen_khoan":
      return "Chuyển khoản ngân hàng";
    case "vnpay":
      return "VNPay";
    case "momo":
      return "Ví MoMo";
    default:
      return phuongThuc || "—";
  }
}
