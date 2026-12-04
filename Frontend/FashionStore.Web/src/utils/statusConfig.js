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
    case "thanh_cong":
      return { label: "Đã thanh toán", tone: "success" };
    case "cho_thanh_toan":
    case "chua_thanh_toan":
      return { label: "Chờ thanh toán", tone: "warning" };
    case "dang_xu_ly":
      return { label: "Đang xử lý", tone: "info" };
    case "da_hoan_tien":
    case "hoan_tien_mot_phan":
      return { label: "Đã hoàn tiền", tone: "info" };
    case "that_bai":
      return { label: "Thanh toán thất bại", tone: "danger" };
    default:
      return { label: trangThai || "—", tone: "neutral" };
  }
}

export function getPaymentMethodLabel(phuongThuc, congThanhToan) {
  if (congThanhToan === "momo" || phuongThuc === "momo") {
    return "Ví điện tử MoMo";
  }
  switch (phuongThuc) {
    case "cod":
      return "Thanh toán khi nhận hàng (COD)";
    case "cong_thanh_toan":
      return "Cổng thanh toán trực tuyến";
    case "chuyen_khoan":
      return "Chuyển khoản ngân hàng";
    case "vnpay":
      return "VNPay";
    default:
      return phuongThuc || "—";
  }
}
