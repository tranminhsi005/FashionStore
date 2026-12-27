export function bienTheCoSan(bt, kiemTraTon = false) {
  return Boolean(bt?.conHang) && (!kiemTraTon || (bt.soLuongTon ?? 1) > 0);
}

export function tinhBienTheMacDinh(
  sanPham,
  preferKichCoId,
  preferMauSacId,
  kiemTraTon = true,
) {
  const bienThes = sanPham?.bienThes || [];
  if (bienThes.length === 0) {
    return { kichCoId: null, mauSacId: null };
  }

  if (preferKichCoId || preferMauSacId) {
    const khop = bienThes.find((bt) => {
      const dungSize = !preferKichCoId || bt.kichCoId === preferKichCoId;
      const dungMau = !preferMauSacId || bt.mauSacId === preferMauSacId;
      return dungSize && dungMau && bienTheCoSan(bt, kiemTraTon);
    });
    if (khop) {
      return {
        kichCoId: khop.kichCoId || null,
        mauSacId: khop.mauSacId || null,
      };
    }
  }

  const conHangDauTien =
    bienThes.find((bt) => bienTheCoSan(bt, kiemTraTon)) || bienThes[0];

  return {
    kichCoId: conHangDauTien?.kichCoId || null,
    mauSacId: conHangDauTien?.mauSacId || null,
  };
}

export function trichXuatPhanLoai(bienThes = [], { kiemTraTon = false } = {}) {
  const kichCos = [];
  const mauSacs = [];

  for (const bt of bienThes) {
    if (bt.kichCoId && !kichCos.some((kc) => kc.id === bt.kichCoId)) {
      kichCos.push({
        id: bt.kichCoId,
        ten: bt.tenKichCo,
        conHang: bienThes.some(
          (item) =>
            item.kichCoId === bt.kichCoId && bienTheCoSan(item, kiemTraTon),
        ),
      });
    }

    if (bt.mauSacId && !mauSacs.some((ms) => ms.id === bt.mauSacId)) {
      mauSacs.push({
        id: bt.mauSacId,
        ten: bt.tenMauSac,
        maHex: bt.maHex,
        conHang: bienThes.some(
          (item) =>
            item.mauSacId === bt.mauSacId && bienTheCoSan(item, kiemTraTon),
        ),
      });
    }
  }

  return { kichCos, mauSacs };
}

export function timBienTheDangChon(
  bienThes,
  kichCos,
  mauSacs,
  kichCoId,
  mauSacId,
) {
  return bienThes.find((bt) => {
    const dungSize = kichCos.length === 0 || bt.kichCoId === kichCoId;
    const dungMau = mauSacs.length === 0 || bt.mauSacId === mauSacId;
    return dungSize && dungMau;
  });
}

export function chonPhanLoaiPhuHop(
  bienThes,
  truongChon,
  giaTriChon,
  truongConLai,
  giaTriConLai,
) {
  const danhSach = bienThes.filter((bt) => bt[truongChon] === giaTriChon);
  const phuHop =
    danhSach.find((bt) => bt[truongConLai] === giaTriConLai && bt.conHang) ||
    danhSach.find((bt) => bt.conHang) ||
    danhSach[0];
  return phuHop?.[truongConLai] || null;
}

export function tinhGioiHanSoLuong(bienTheDangChon, gioHang, soLuong) {
  const soLuongTon =
    bienTheDangChon?.conHang && typeof bienTheDangChon.soLuongTon === "number"
      ? Math.max(0, bienTheDangChon.soLuongTon)
      : 0;

  const soLuongDaTrongGio = bienTheDangChon
    ? Number(
        gioHang?.items?.find(
          (item) => item.bienTheSanPhamId === bienTheDangChon.id,
        )?.soLuong || 0,
      )
    : 0;

  const coThongTinTon =
    typeof bienTheDangChon?.soLuongTon === "number" && bienTheDangChon.conHang;

  const soLuongConCoTheThem = !bienTheDangChon?.conHang
    ? 0
    : coThongTinTon
      ? Math.max(0, soLuongTon - soLuongDaTrongGio)
      : 99;

  const soLuongHienThi =
    soLuong === ""
      ? ""
      : soLuongConCoTheThem > 0
        ? Math.min(Math.max(1, Number(soLuong) || 1), soLuongConCoTheThem)
        : 1;

  return {
    soLuongTon,
    soLuongDaTrongGio,
    coThongTinTon,
    soLuongConCoTheThem,
    soLuongHienThi,
  };
}
