export const ADMIN_ORDERS_UPDATED_EVENT = "fs:admin-orders-updated";

export function thongBaoCapNhatDonHangAdmin() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ADMIN_ORDERS_UPDATED_EVENT));
}

export const GOI_Y_GHI_CHU_HANH_DONG = {
  xac_nhan: [
    "Đã xác nhận đơn hàng, sẵn sàng chuyển kho chuẩn bị.",
    "Đã đối chiếu thông tin người nhận và sản phẩm.",
    "Đã liên hệ xác nhận đơn với khách hàng.",
    "Đơn hợp lệ, ưu tiên xử lý sớm trong ngày.",
  ],
  chuan_bi: [
    "Đang lấy hàng và kiểm tra chất lượng trước khi đóng gói.",
    "Đã đóng gói cẩn thận, chờ đơn vị vận chuyển đến lấy.",
    "Đã kiểm tra đúng size, màu sắc và dán phiếu gửi hàng.",
    "Đang gấp rút hoàn tất đóng gói để kịp chuyến giao.",
  ],
  ban_giao: [
    "Đã bàn giao kiện hàng nguyên vẹn cho đơn vị vận chuyển.",
    "Shipper đã đến lấy hàng và cập nhật mã vận đơn.",
    "Kiện hàng đã xuất kho, dán tem đầy đủ và đúng địa chỉ.",
  ],
  dang_giao: [
    "Đơn hàng đang trên đường giao đến khách hàng.",
    "Đơn vị vận chuyển đã xác nhận xuất kho giao hàng.",
    "Khách vui lòng chú ý điện thoại để nhận kiện hàng.",
  ],
  giao_that_bai: [
    "Không liên lạc được với khách hàng khi giao.",
    "Khách hẹn giao lại vào khung giờ/ngày khác.",
    "Khách đi vắng, shipper chưa thể bàn giao đơn hàng.",
    "Thông tin địa chỉ chưa rõ ràng, cần xác minh lại với khách.",
  ],
  giao_lai: [
    "Đã liên hệ lại khách hàng và sắp xếp giao lại.",
    "Cập nhật mã vận đơn mới để đơn vị vận chuyển giao lại.",
    "Khách xác nhận có mặt nhận hàng, tiến hành giao lại.",
  ],
  huy: [
    "Khách hàng yêu cầu hủy đơn hàng.",
    "Không liên lạc được với khách hàng sau nhiều lần gọi.",
    "Sản phẩm tạm hết hàng trong kho, đã thông báo khách.",
    "Đơn hàng trùng lặp, hủy theo xác nhận của khách.",
    "Quá thời hạn thanh toán nhưng chưa nhận được chuyển khoản.",
  ],
  xac_nhan_da_giao: [
    "Khách đã nhận đủ hàng và thanh toán đầy đủ tiền COD.",
    "Đơn vị vận chuyển đã xác nhận giao thành công và đối soát COD.",
    "Giao hàng hoàn tất, đã thu đủ tiền mặt từ khách.",
  ],
  xac_nhan_da_giao_online: [
    "Khách đã nhận đủ hàng, đơn thanh toán trực tuyến hoàn tất.",
    "Đơn vị vận chuyển báo giao thành công, khách không phản ánh lỗi.",
    "Đã bàn giao tận tay khách hàng, hoàn tất đơn hàng.",
  ],
  xac_nhan_chuyen_khoan: [
    "Đã kiểm tra sao kê Vietcombank và nhận đủ tiền chuyển khoản.",
    "Nội dung và số tiền chuyển khoản khớp hoàn toàn với đơn hàng.",
    "Giao dịch VietQR hợp lệ, chuyển bước xử lý đơn hàng.",
  ],
};

export function layGoiYGhiChuHanhDong(loaiHanhDong) {
  return GOI_Y_GHI_CHU_HANH_DONG[loaiHanhDong] || [];
}

const TEN_TRANG_THAI_DON_ADMIN = {
  cho_xac_nhan: "Chờ xác nhận",
  da_xac_nhan: "Đã xác nhận",
  dang_chuan_bi: "Đang chuẩn bị",
  dang_giao: "Đang giao",
  da_giao: "Đã giao",
  da_huy: "Đã hủy",
};

const TEN_TRANG_THAI_VAN_CHUYEN = {
  cho_xu_ly: "Chờ xử lý",
  da_lay_hang: "Đã lấy hàng",
  dang_giao: "Đang giao",
  giao_that_bai: "Giao thất bại",
  da_giao: "Đã giao",
};

const TEN_THANH_TOAN_ADMIN = {
  cho_thanh_toan: "Chờ thanh toán",
  da_thanh_toan: "Đã thanh toán",
  that_bai: "Thất bại",
  thanh_cong: "Thành công",
  da_hoan_tien: "Đã hoàn tiền",
  hoan_tien_mot_phan: "Hoàn tiền một phần",
};

export function layTenTrangThaiDonAdmin(trangThai) {
  return TEN_TRANG_THAI_DON_ADMIN[trangThai] || trangThai || "Chưa xác định";
}

export function layTenTrangThaiVanChuyen(trangThai) {
  return TEN_TRANG_THAI_VAN_CHUYEN[trangThai] || trangThai || "Chưa có";
}

export function layTenThanhToanAdmin(trangThai) {
  return TEN_THANH_TOAN_ADMIN[trangThai] || trangThai || "Chưa xác định";
}

export function layHanhDongDuocPhep(donHang) {
  if (!donHang) return [];

  const { trangThai: trangThaiDon, trangThaiVanChuyen, phuongThucThanhToan, trangThaiThanhToan } =
    donHang;
  if (trangThaiDon === "da_giao" || trangThaiDon === "da_huy") {
    return [];
  }

  const chuaThanhToan = trangThaiThanhToan !== "da_thanh_toan";
  const danhSach = [];

  if (phuongThucThanhToan === "chuyen_khoan" && chuaThanhToan) {
    danhSach.push("xac_nhan_chuyen_khoan");
  }

  if (trangThaiDon === "cho_xac_nhan") {
    danhSach.push("xac_nhan");
  } else if (trangThaiDon === "da_xac_nhan") {
    danhSach.push("chuan_bi");
  } else if (trangThaiDon === "dang_chuan_bi") {
    if (trangThaiVanChuyen === "cho_xu_ly") {
      danhSach.push("ban_giao");
      if (chuaThanhToan) {
        danhSach.push("huy");
      }
    }
    if (trangThaiVanChuyen === "da_lay_hang") {
      danhSach.push("dang_giao");
    }
  } else if (trangThaiDon === "dang_giao") {
    if (trangThaiVanChuyen === "da_lay_hang") {
      danhSach.push("dang_giao");
    }
    if (trangThaiVanChuyen === "dang_giao") {
      danhSach.push("giao_that_bai");
      if (phuongThucThanhToan === "cod") {
        danhSach.push("xac_nhan_da_giao");
      } else if (!chuaThanhToan) {
        danhSach.push("xac_nhan_da_giao_online");
      }
    }
    if (trangThaiVanChuyen === "giao_that_bai") {
      danhSach.push("giao_lai");
    }
  }

  if (
    trangThaiVanChuyen === "cho_xu_ly" &&
    chuaThanhToan &&
    (trangThaiDon === "cho_xac_nhan" || trangThaiDon === "da_xac_nhan")
  ) {
    danhSach.push("huy");
  }

  return danhSach;
}

export function kiemTraDuLieuHanhDongDonHang({
  donHang,
  loaiHanhDong,
  ghiChu,
  lyDoHuy,
  donViVanChuyen,
  maVanDon,
  daThuDuTien,
}) {
  if (!donHang?.id) {
    return "Không tìm thấy thông tin đơn hàng.";
  }

  if (loaiHanhDong === "huy") {
    const doDaiLyDo = lyDoHuy.trim().length;
    if (doDaiLyDo < 3) {
      return "Lý do hủy phải có ít nhất 3 ký tự.";
    }
    if (doDaiLyDo > 500) {
      return "Lý do hủy không được vượt quá 500 ký tự.";
    }
  }

  if (loaiHanhDong === "ban_giao" || loaiHanhDong === "giao_lai") {
    if (!donViVanChuyen.trim()) {
      return "Vui lòng nhập đơn vị vận chuyển.";
    }
    if (!maVanDon.trim()) {
      return "Vui lòng nhập mã vận đơn.";
    }
    if (donViVanChuyen.trim().length > 150 || maVanDon.trim().length > 150) {
      return "Thông tin vận chuyển không được vượt quá 150 ký tự.";
    }
  }

  if (loaiHanhDong === "xac_nhan_da_giao" && !daThuDuTien) {
    return "Bạn phải xác nhận đã thu đủ tiền từ khách hàng.";
  }

  if (ghiChu.length > 1000) {
    return "Ghi chú không được vượt quá 1000 ký tự.";
  }

  // Giữ sau kiểm tra ghiChu để bảo toàn đúng thứ tự ưu tiên lỗi của bản gốc.
  if (loaiHanhDong === "xac_nhan_chuyen_khoan" && !daThuDuTien) {
    return "Vui lòng tích xác nhận đã nhận đủ tiền chuyển khoản.";
  }

  return "";
}

export function taoYeuCauHanhDongDonHang(
  loaiHanhDong,
  { ghiChu, lyDoHuy, donViVanChuyen, maVanDon, maGiaoDichNganHang },
) {
  const ghiChuTrim = ghiChu.trim();

  switch (loaiHanhDong) {
    case "xac_nhan":
      return {
        loaiApi: "trangThai",
        payload: { trangThaiMoi: "da_xac_nhan", ghiChu: ghiChuTrim },
      };
    case "chuan_bi":
      return {
        loaiApi: "trangThai",
        payload: { trangThaiMoi: "dang_chuan_bi", ghiChu: ghiChuTrim },
      };
    case "ban_giao":
    case "giao_lai":
      return {
        loaiApi: "vanChuyen",
        payload: {
          trangThaiMoi: "da_lay_hang",
          donViVanChuyen: donViVanChuyen.trim(),
          maVanDon: maVanDon.trim(),
          ghiChu: ghiChuTrim,
        },
      };
    case "dang_giao":
      return {
        loaiApi: "vanChuyen",
        payload: { trangThaiMoi: "dang_giao", ghiChu: ghiChuTrim },
      };
    case "giao_that_bai":
      return {
        loaiApi: "vanChuyen",
        payload: { trangThaiMoi: "giao_that_bai", ghiChu: ghiChuTrim },
      };
    case "huy":
      return {
        loaiApi: "huy",
        payload: lyDoHuy.trim(),
      };
    case "xac_nhan_da_giao":
      return {
        loaiApi: "cod",
        payload: { daThuDuTien: true, ghiChu: ghiChuTrim },
      };
    case "xac_nhan_da_giao_online":
      return {
        loaiApi: "vanChuyen",
        payload: {
          trangThaiMoi: "da_giao",
          ghiChu:
            ghiChuTrim ||
            "Admin xác nhận đơn thanh toán trực tuyến đã giao thành công.",
        },
      };
    case "xac_nhan_chuyen_khoan":
      return {
        loaiApi: "chuyenKhoan",
        payload: {
          daNhanDuTien: true,
          maGiaoDichNganHang: maGiaoDichNganHang.trim() || null,
          ghiChu: ghiChuTrim || null,
        },
      };
    default:
      return null;
  }
}
