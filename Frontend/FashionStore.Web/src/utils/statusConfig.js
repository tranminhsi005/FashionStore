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

export const PRODUCT_STATUS_MAP = {
  nhap: { label: "Bản nháp", tone: "neutral" },
  dang_ban: { label: "Đang kinh doanh", tone: "success" },
  an: { label: "Đang ẩn", tone: "warning" },
  ngung_kinh_doanh: { label: "Ngừng kinh doanh", tone: "danger" },
};

export const PRODUCT_STATUS_OPTIONS = [
  { value: "nhap", label: "Bản nháp" },
  { value: "dang_ban", label: "Đang kinh doanh" },
  { value: "an", label: "Đang ẩn" },
  { value: "ngung_kinh_doanh", label: "Ngừng kinh doanh" },
];

export function getProductStatusInfo(trangThai) {
  return PRODUCT_STATUS_MAP[trangThai] || PRODUCT_STATUS_MAP.nhap;
}

export function getPaymentMethodLabel(phuongThuc, congThanhToan) {
  if (phuongThuc === "chuyen_khoan" || congThanhToan === "vietqr") {
    return "Chuyển khoản ngân hàng (VietQR)";
  }
  switch (phuongThuc) {
    case "cod":
      return "Thanh toán khi nhận hàng (COD)";
    case "cong_thanh_toan":
      return "Cổng thanh toán trực tuyến";
    default:
      return phuongThuc || "—";
  }
}
