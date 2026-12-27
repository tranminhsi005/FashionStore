export const FORM_SAN_PHAM_MAC_DINH = {
  ten: "",
  danhMucId: "",
  thuongHieuId: "",
  moTa: "",
  chatLieu: "",
  doiTuong: "",
  noiBat: false,
};

export function taoBienTheMacDinh() {
  return {
    kichCoId: "",
    mauSacId: "",
    sku: "",
    giaBan: "",
    giaNiemYet: "",
    soLuongTon: "0",
  };
}

export function taoFormSuaBienThe(bienThe) {
  return {
    sku: bienThe.sku || "",
    giaBan: String(bienThe.giaBan ?? ""),
    giaNiemYet: bienThe.giaNiemYet == null ? "" : String(bienThe.giaNiemYet),
    dangBan: Boolean(bienThe.dangBan),
  };
}

export function locDangHoatDong(danhSach, choPhepUndefined = false) {
  if (!Array.isArray(danhSach)) return [];
  return danhSach.filter((item) =>
    choPhepUndefined
      ? item.dangHoatDong !== false
      : item.dangHoatDong === true,
  );
}

export function kiemTraFormSanPham({ form, bienThes, laChinhSua }) {
  const ten = form.ten.trim();

  if (ten.length < 2 || ten.length > 250) {
    return "Tên sản phẩm phải từ 2 đến 250 ký tự.";
  }
  if (!form.danhMucId) {
    return "Vui lòng chọn danh mục sản phẩm.";
  }
  if (form.chatLieu.trim().length > 200) {
    return "Chất liệu không được vượt quá 200 ký tự.";
  }
  if (laChinhSua) {
    return "";
  }
  if (bienThes.length === 0) {
    return "Sản phẩm phải có ít nhất một biến thể.";
  }

  const danhSachSku = new Set();
  const danhSachToHop = new Set();

  for (let i = 0; i < bienThes.length; i += 1) {
    const bienThe = bienThes[i];
    const sku = bienThe.sku.trim();

    if (!sku) {
      return `Biến thể ${i + 1}: SKU không được để trống.`;
    }
    if (sku.length > 100) {
      return `Biến thể ${i + 1}: SKU không được vượt quá 100 ký tự.`;
    }

    const skuChuanHoa = sku.toLowerCase();
    if (danhSachSku.has(skuChuanHoa)) {
      return `SKU "${sku}" đang bị trùng trong form.`;
    }
    danhSachSku.add(skuChuanHoa);

    if (
      bienThe.giaBan === "" ||
      !Number.isFinite(Number(bienThe.giaBan)) ||
      Number(bienThe.giaBan) < 0
    ) {
      return `Biến thể ${i + 1}: Giá bán không hợp lệ.`;
    }

    if (
      bienThe.giaNiemYet !== "" &&
      (!Number.isFinite(Number(bienThe.giaNiemYet)) ||
        Number(bienThe.giaNiemYet) < Number(bienThe.giaBan))
    ) {
      return `Biến thể ${i + 1}: Giá niêm yết phải lớn hơn hoặc bằng giá bán.`;
    }

    const soLuongTon = Number(bienThe.soLuongTon);
    if (!Number.isInteger(soLuongTon) || soLuongTon < 0) {
      return `Biến thể ${i + 1}: Số lượng tồn phải là số nguyên không âm.`;
    }

    const toHop = `${bienThe.kichCoId || "null"}_${bienThe.mauSacId || "null"}`;
    if (danhSachToHop.has(toHop)) {
      return `Biến thể ${i + 1}: Tổ hợp kích cỡ và màu sắc đang bị trùng.`;
    }
    danhSachToHop.add(toHop);
  }

  return "";
}

export function kiemTraBienTheChiTiet(
  formBienThe,
  { kiemTraTonKho = false } = {},
) {
  const sku = formBienThe.sku.trim();
  const giaBan = Number(formBienThe.giaBan);
  const giaNiemYet =
    formBienThe.giaNiemYet === "" ? null : Number(formBienThe.giaNiemYet);

  if (!sku || sku.length > 100) {
    return "SKU phải có từ 1 đến 100 ký tự.";
  }
  if (!Number.isFinite(giaBan) || giaBan < 0) {
    return "Giá bán không hợp lệ.";
  }
  if (
    giaNiemYet !== null &&
    (!Number.isFinite(giaNiemYet) || giaNiemYet < giaBan)
  ) {
    return "Giá niêm yết phải lớn hơn hoặc bằng giá bán.";
  }
  if (kiemTraTonKho) {
    const soLuongTon = Number(formBienThe.soLuongTon);
    if (!Number.isInteger(soLuongTon) || soLuongTon < 0) {
      return "Số lượng tồn phải là số nguyên không âm.";
    }
  }

  return "";
}

export function taoPayloadThongTinSanPham(form) {
  return {
    ten: form.ten.trim(),
    danhMucId: form.danhMucId,
    thuongHieuId: form.thuongHieuId || null,
    moTa: form.moTa.trim() || null,
    chatLieu: form.chatLieu.trim() || null,
    doiTuong: form.doiTuong || null,
    noiBat: form.noiBat,
  };
}

export function taoPayloadBienTheMoi(item) {
  return {
    kichCoId: item.kichCoId || null,
    mauSacId: item.mauSacId || null,
    sku: item.sku.trim(),
    giaBan: Number(item.giaBan),
    giaNiemYet: item.giaNiemYet === "" ? null : Number(item.giaNiemYet),
    soLuongTon: Number(item.soLuongTon),
  };
}

export function taoPayloadCapNhatBienThe(formSua) {
  return {
    sku: formSua.sku.trim(),
    giaBan: Number(formSua.giaBan),
    giaNiemYet: formSua.giaNiemYet === "" ? null : Number(formSua.giaNiemYet),
    dangBan: formSua.dangBan,
  };
}
