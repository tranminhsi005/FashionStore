export function dinhDangTienVietNam(gia) {
  if (gia === null || gia === undefined) {
    return "Liên hệ";
  }

  return Number(gia).toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });
}

export function dinhDangKhoangGia(giaThapNhat, giaCaoNhat) {
  const thap = Number(giaThapNhat || 0);
  const cao = Number(giaCaoNhat || 0);
  return thap === cao
    ? dinhDangTienVietNam(thap)
    : `${dinhDangTienVietNam(thap)} – ${dinhDangTienVietNam(cao)}`;
}
