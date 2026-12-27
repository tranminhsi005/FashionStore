export const MA_HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

export const CAU_HINH_CATALOG = {
  "danh-muc": {
    tieuDe: "Quản lý danh mục",
    moTa: "Quản lý cấu trúc danh mục và danh mục cha của sản phẩm.",
    tenTruong: "ten",
    formMacDinh: {
      ten: "",
      danhMucChaId: "",
      moTa: "",
      thuTuHienThi: "0",
    },
    truong: [
      {
        name: "ten",
        label: "Tên danh mục",
        type: "text",
        required: true,
        maxLength: 150,
        placeholder: "Ví dụ: Áo thun Streetwear",
      },
      {
        name: "danhMucChaId",
        label: "Danh mục cha",
        type: "parentCategory",
      },
      {
        name: "moTa",
        label: "Mô tả",
        type: "textarea",
      },
      {
        name: "thuTuHienThi",
        label: "Thứ tự hiển thị",
        type: "number",
      },
    ],
  },
  "thuong-hieu": {
    tieuDe: "Quản lý thương hiệu",
    moTa: "Quản lý các thương hiệu thời trang xuất hiện trên cửa hàng.",
    tenTruong: "ten",
    formMacDinh: {
      ten: "",
      moTa: "",
    },
    truong: [
      {
        name: "ten",
        label: "Tên thương hiệu",
        type: "text",
        required: true,
        minLength: 2,
        maxLength: 150,
        placeholder: "Ví dụ: FashionStore",
      },
      {
        name: "moTa",
        label: "Mô tả",
        type: "textarea",
      },
    ],
  },
  "kich-co": {
    tieuDe: "Quản lý kích cỡ",
    moTa: "Quản lý bảng mã kích cỡ và thứ tự hiển thị.",
    tenTruong: "tenHienThi",
    formMacDinh: {
      ma: "",
      tenHienThi: "",
      thuTuHienThi: "0",
    },
    truong: [
      {
        name: "ma",
        label: "Mã kích cỡ",
        type: "text",
        required: true,
        maxLength: 30,
        placeholder: "Ví dụ: M, L, XL",
      },
      {
        name: "tenHienThi",
        label: "Tên hiển thị",
        type: "text",
        required: true,
        maxLength: 50,
        placeholder: "Ví dụ: Size M",
      },
      {
        name: "thuTuHienThi",
        label: "Thứ tự hiển thị",
        type: "number",
      },
    ],
  },
  "mau-sac": {
    tieuDe: "Quản lý màu sắc",
    moTa: "Quản lý tên màu và mã màu HEX hiển thị trên bộ chọn biến thể.",
    tenTruong: "ten",
    formMacDinh: {
      ten: "",
      maHex: "#0F1115",
      thuTuHienThi: "0",
    },
    truong: [
      {
        name: "ten",
        label: "Tên màu sắc",
        type: "text",
        required: true,
        maxLength: 80,
        placeholder: "Ví dụ: Obsidian Black",
      },
      {
        name: "maHex",
        label: "Mã HEX",
        type: "colorText",
        placeholder: "#0F1115",
      },
      {
        name: "thuTuHienThi",
        label: "Thứ tự hiển thị",
        type: "number",
      },
    ],
  },
};

export function layTenLoaiCatalog(loai) {
  return CAU_HINH_CATALOG[loai]?.tieuDe || "Quản lý dữ liệu";
}

export function layTenHienThiMucCatalog(item) {
  return item.ten || item.tenHienThi || item.ma;
}

export function taoFormTuItemCatalog(cauHinh, loai, item) {
  const formMoi = {};
  cauHinh.truong.forEach((truong) => {
    formMoi[truong.name] = item[truong.name] ?? "";
  });
  if (loai === "danh-muc") {
    formMoi.danhMucChaId = item.danhMucChaId || "";
  }
  return { ...cauHinh.formMacDinh, ...formMoi };
}

export function apDungDraftLenFormCatalog(formGoc, payload) {
  const p = payload || {};
  return {
    ...formGoc,
    ...(p.ten != null ? { ten: p.ten } : {}),
    ...(p.danhMucChaId != null ? { danhMucChaId: p.danhMucChaId } : {}),
    ...(p.moTa != null ? { moTa: p.moTa } : {}),
    ...(p.ma != null ? { ma: p.ma } : {}),
    ...(p.tenHienThi != null ? { tenHienThi: p.tenHienThi } : {}),
    ...(p.maHex != null ? { maHex: p.maHex } : {}),
    ...(p.thuTuHienThi != null ? { thuTuHienThi: String(p.thuTuHienThi) } : {}),
  };
}

export function kiemTraFormCatalog({ cauHinh, loai, form, dangSuaId }) {
  for (const truong of cauHinh.truong) {
    const giaTri = form[truong.name];
    if (truong.required && !String(giaTri ?? "").trim()) {
      return `${truong.label} không được để trống.`;
    }
    if (
      truong.minLength &&
      String(giaTri ?? "").trim().length < truong.minLength
    ) {
      return `${truong.label} phải có ít nhất ${truong.minLength} ký tự.`;
    }
    if (truong.maxLength && String(giaTri ?? "").length > truong.maxLength) {
      return `${truong.label} không được vượt quá ${truong.maxLength} ký tự.`;
    }
  }

  if (loai === "kich-co") {
    const ma = form.ma.trim();
    if (!/^[a-zA-Z0-9_-]+$/.test(ma)) {
      return "Mã kích cỡ chỉ được chứa chữ, số, dấu gạch ngang và gạch dưới.";
    }
  }

  if (loai === "mau-sac") {
    const maHex = form.maHex.trim();
    if (maHex && !MA_HEX_REGEX.test(maHex)) {
      return "Mã HEX phải có định dạng #RRGGBB.";
    }
  }

  if (
    "thuTuHienThi" in form &&
    (!Number.isInteger(Number(form.thuTuHienThi)) ||
      Number(form.thuTuHienThi) < 0)
  ) {
    return "Thứ tự hiển thị phải là số nguyên không âm.";
  }

  if (loai === "danh-muc" && dangSuaId && form.danhMucChaId === dangSuaId) {
    return "Danh mục không thể là cha của chính nó.";
  }

  return "";
}

export function taoPayloadCatalog(loai, form) {
  switch (loai) {
    case "danh-muc":
      return {
        ten: form.ten.trim(),
        danhMucChaId: form.danhMucChaId || null,
        moTa: form.moTa.trim() || null,
        thuTuHienThi: Number(form.thuTuHienThi),
      };
    case "thuong-hieu":
      return {
        ten: form.ten.trim(),
        moTa: form.moTa.trim() || null,
      };
    case "kich-co":
      return {
        ma: form.ma.trim().toUpperCase(),
        tenHienThi: form.tenHienThi.trim(),
        thuTuHienThi: Number(form.thuTuHienThi),
      };
    case "mau-sac":
      return {
        ten: form.ten.trim(),
        maHex: form.maHex.trim() ? form.maHex.trim().toUpperCase() : null,
        thuTuHienThi: Number(form.thuTuHienThi),
      };
    default:
      return {};
  }
}

export function locDanhSachCatalog(danhSach, tuKhoa) {
  const tuKhoaChuan = tuKhoa.trim().toLowerCase();
  if (!tuKhoaChuan) return danhSach;
  return danhSach.filter((item) => {
    const noiDung = [item.ten, item.tenHienThi, item.ma, item.slug, item.maHex]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return noiDung.includes(tuKhoaChuan);
  });
}
