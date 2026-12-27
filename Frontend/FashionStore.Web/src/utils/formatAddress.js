export function dinhDangDiaChiDayDu(diaChi) {
  const {
    diaChiChiTiet = "",
    phuongXa = "",
    quanHuyen = "",
    tinhThanh = "",
  } = diaChi || {};
  const phanQuanHuyen = quanHuyen ? `${quanHuyen}, ` : "";
  return `${diaChiChiTiet}, ${phuongXa}, ${phanQuanHuyen}${tinhThanh}`;
}
