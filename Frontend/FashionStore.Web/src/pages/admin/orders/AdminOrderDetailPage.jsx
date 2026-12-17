import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Package,
  MapPin,
  CreditCard,
  Truck,
  History,
  UserRound,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Button from "../../../components/common/Button";
import Loading from "../../../components/common/Loading";
import AlertBanner from "../../../components/common/AlertBanner";
import StatusBadge from "../../../components/common/StatusBadge";
import AdminOrderActionModal from "../../../components/admin/orders/AdminOrderActionModal";
import { layChiTietDonHangAdmin } from "../../../services/adminOrderService";
import { dinhDangTienVietNam } from "../../../utils/formatCurrency";
import {
  getOrderStatusInfo,
  getPaymentMethodLabel,
} from "../../../utils/statusConfig";
import { layThongBaoLoi } from "../../../utils/apiError";
import { useAiDraft } from "../../../hooks/useAiAgent";

function layTenTrangThai(trangThai) {
  const danhSach = {
    cho_xac_nhan: "Chờ xác nhận",
    da_xac_nhan: "Đã xác nhận",
    dang_chuan_bi: "Đang chuẩn bị",
    dang_giao: "Đang giao",
    da_giao: "Đã giao",
    da_huy: "Đã hủy",
  };
  return danhSach[trangThai] || trangThai || "Chưa xác định";
}

function layTenTrangThaiVanChuyen(trangThai) {
  const danhSach = {
    cho_xu_ly: "Chờ xử lý",
    da_lay_hang: "Đã lấy hàng",
    dang_giao: "Đang giao",
    giao_that_bai: "Giao thất bại",
    da_giao: "Đã giao",
  };
  return danhSach[trangThai] || trangThai || "Chưa có";
}

function layTenThanhToan(trangThai) {
  const danhSach = {
    cho_thanh_toan: "Chờ thanh toán",
    da_thanh_toan: "Đã thanh toán",
    that_bai: "Thất bại",
    thanh_cong: "Thành công",
    da_hoan_tien: "Đã hoàn tiền",
    hoan_tien_mot_phan: "Hoàn tiền một phần",
  };
  return danhSach[trangThai] || trangThai || "Chưa xác định";
}

function dinhDangNgay(ngay) {
  if (!ngay) return "—";
  const giaTriNgay = new Date(ngay);
  if (Number.isNaN(giaTriNgay.getTime())) return "—";
  return giaTriNgay.toLocaleString("vi-VN");
}

function layHanhDongDuocPhep(donHang) {
  if (!donHang) return [];

  const trangThaiDon = donHang.trangThai;
  const trangThaiVanChuyen = donHang.trangThaiVanChuyen;
  const danhSach = [];

  if (trangThaiDon === "da_giao" || trangThaiDon === "da_huy") {
    return danhSach;
  }

  if (
    donHang.phuongThucThanhToan === "chuyen_khoan" &&
    donHang.trangThaiThanhToan !== "da_thanh_toan"
  ) {
    danhSach.push("xac_nhan_chuyen_khoan");
  }

  if (trangThaiDon === "cho_xac_nhan") {
    danhSach.push("xac_nhan");
  }

  if (trangThaiDon === "da_xac_nhan") {
    danhSach.push("chuan_bi");
  }

  if (trangThaiDon === "dang_chuan_bi") {
    if (trangThaiVanChuyen === "cho_xu_ly") {
      danhSach.push("ban_giao");
      if (donHang.trangThaiThanhToan !== "da_thanh_toan") {
        danhSach.push("huy");
      }
    }
    if (trangThaiVanChuyen === "da_lay_hang") {
      danhSach.push("dang_giao");
    }
  }

  if (trangThaiDon === "dang_giao") {
    if (trangThaiVanChuyen === "da_lay_hang") {
      danhSach.push("dang_giao");
    }
    if (trangThaiVanChuyen === "dang_giao") {
      danhSach.push("giao_that_bai");
      if (donHang.phuongThucThanhToan === "cod") {
        danhSach.push("xac_nhan_da_giao");
      } else if (donHang.trangThaiThanhToan === "da_thanh_toan") {
        danhSach.push("xac_nhan_da_giao_online");
      }
    }
    if (trangThaiVanChuyen === "giao_that_bai") {
      danhSach.push("giao_lai");
    }
  }

  if (
    trangThaiDon !== "dang_giao" &&
    trangThaiVanChuyen === "cho_xu_ly" &&
    donHang.trangThaiThanhToan !== "da_thanh_toan" &&
    !danhSach.includes("huy") &&
    (trangThaiDon === "cho_xac_nhan" || trangThaiDon === "da_xac_nhan")
  ) {
    danhSach.push("huy");
  }

  return danhSach;
}

const cauHinhNut = {
  xac_nhan: { ten: "Xác nhận đơn", variant: "primary" },
  chuan_bi: { ten: "Bắt đầu chuẩn bị", variant: "primary" },
  ban_giao: { ten: "Bàn giao vận chuyển", variant: "cobalt" },
  dang_giao: { ten: "Cập nhật đang giao", variant: "cobalt" },
  giao_that_bai: { ten: "Ghi nhận giao thất bại", variant: "danger" },
  giao_lai: { ten: "Bàn giao giao lại", variant: "cobalt" },
  xac_nhan_da_giao: { ten: "Xác nhận đã giao COD", variant: "primary" },
  xac_nhan_da_giao_online: { ten: "Xác nhận đã giao", variant: "primary" },
  xac_nhan_chuyen_khoan: { ten: "Xác nhận đã nhận tiền", variant: "cobalt" },
  huy: { ten: "Hủy đơn hàng", variant: "danger" },
};

function AdminOrderDetailPage() {
  const { id } = useParams();

  const [donHang, setDonHang] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [hanhDongDangChon, setHanhDongDangChon] = useState("");
  const [orderActionDraft, setOrderActionDraft] = useState(null);

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_order_action_draft"],
    enabled: !dangTai && Boolean(donHang),
    onDraft: (draft) => {
      const p = draft.payload || {};
      const loaiHanhDong = p.loaiHanhDong;
      const duocPhep = layHanhDongDuocPhep(donHang);

      if (!loaiHanhDong || !duocPhep.includes(loaiHanhDong)) {
        setLoi(
          `Thao tác "${loaiHanhDong || "không xác định"}" không khả dụng với trạng thái hiện tại của đơn hàng (${layTenTrangThai(donHang?.trangThai)}).`,
        );
        return;
      }

      setLoi("");
      setOrderActionDraft({
        id: draft.id,
        ghiChu: p.ghiChu || "",
        lyDoHuy: p.lyDoHuy || "",
        donViVanChuyen: p.donViVanChuyen || "",
        maVanDon: p.maVanDon || "",
        daThuDuTien: Boolean(p.daThuDuTien),
        maGiaoDichNganHang: p.maGiaoDichNganHang || "",
        summary:
          draft.summary ||
          "FS đã mở hộp thoại xử lý đơn hàng và điền sẵn bản nháp.",
      });
      setHanhDongDangChon(loaiHanhDong);
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiChiTiet() {
      try {
        setDangTai(true);
        setLoi("");
        const ketQua = await layChiTietDonHangAdmin(id);
        if (!state.alive) return;
        setDonHang(ketQua);
      } catch (error) {
        if (state.alive) {
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (state.alive) {
          setDangTai(false);
        }
      }
    }

    taiChiTiet();
    return () => {
      state.alive = false;
    };
  }, [id, lanTaiLai]);

  function lamMoi() {
    setThongBao("");
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  function xuLyThanhCong() {
    setHanhDongDangChon("");
    setThongBao("Đã xử lý đơn hàng thành công. Dữ liệu đang được cập nhật.");
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  if (dangTai && !donHang) {
    return (
      <div className="bento-card p-10">
        <Loading label="Đang tải chi tiết đơn hàng..." />
      </div>
    );
  }

  if (loi && !donHang) {
    return (
      <div className="space-y-5">
        <Link
          to="/admin-preview/don-hang"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Quay lại danh sách</span>
        </Link>
        <AlertBanner variant="error" message={loi} />
      </div>
    );
  }

  if (!donHang) return null;

  const danhSachHanhDong = layHanhDongDuocPhep(donHang);
  const diaChiGiaoHang = [
    donHang.diaChiChiTietNhan,
    donHang.phuongXaNhan,
    donHang.quanHuyenNhan,
    donHang.tinhThanhNhan,
  ]
    .filter(Boolean)
    .join(", ");
  const st = getOrderStatusInfo(donHang.trangThai);

  return (
    <div className="space-y-7">
      <div>
        <Link
          to="/admin-preview/don-hang"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Quay lại danh sách đơn hàng</span>
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">ADMIN // ORDER PROCESSING</p>
            <h1 className="section-heading mt-3">
              Đơn hàng{" "}
              <span className="font-mono text-cobalt">{donHang.maDonHang}</span>
            </h1>
            <p className="mt-2 font-mono text-xs text-muted">
              Đặt lúc: {dinhDangNgay(donHang.ngayTao)}
            </p>
          </div>

          <Button
            variant="outline"
            onClick={lamMoi}
            disabled={dangTai}
            className="!rounded-pill"
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Làm mới</span>
          </Button>
        </div>
      </div>

      {thongBao && (
        <AlertBanner
          variant="success"
          message={thongBao}
          onClose={() => setThongBao("")}
        />
      )}
      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
        />
      )}

      {/* TRẠNG THÁI VÀ HÀNH ĐỘNG */}
      <section className="bento-card p-6">
        <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Trạng thái xử lý
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <StatusBadge label={st.label} tone={st.tone} />
              <span className="text-xs text-muted">
                Thanh toán:{" "}
                <strong className="font-semibold text-ink">
                  {getPaymentMethodLabel(
                    donHang.phuongThucThanhToan,
                    donHang.congThanhToan,
                  )}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {danhSachHanhDong.map((maHanhDong) => {
              const cauHinh = cauHinhNut[maHanhDong];
              return (
                <Button
                  key={maHanhDong}
                  variant={cauHinh.variant}
                  onClick={() => {
                    setThongBao("");
                    setHanhDongDangChon(maHanhDong);
                  }}
                  className="!rounded-pill"
                >
                  {cauHinh.ten}
                </Button>
              );
            })}
          </div>
        </div>

        {danhSachHanhDong.length === 0 && (
          <p className="mt-4 border-t border-line pt-4 text-xs text-muted">
            Đơn hàng hiện không có thao tác quản trị tiếp theo.
          </p>
        )}
      </section>

      {/* KHÁCH HÀNG & ĐỊA CHỈ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="bento-card p-6">
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <UserRound size={18} className="text-cobalt" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink-strong">
              Thông tin khách hàng
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Họ tên khách hàng</p>
              <p className="mt-1 text-sm font-bold text-ink-strong">
                {donHang.tenKhachHang}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Email</p>
              <p className="mt-1 break-all text-sm font-semibold text-ink">
                {donHang.emailKhachHang}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted">Mã người dùng</p>
              <p className="mt-1 break-all font-mono text-xs text-muted">
                {donHang.nguoiDungId}
              </p>
            </div>
          </div>
        </section>

        <section className="bento-card p-6">
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <MapPin size={18} className="text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink-strong">
              Thông tin nhận hàng
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-ink-strong">
                {donHang.tenNguoiNhan}
              </span>
              <span className="font-mono text-xs text-muted">
                · {donHang.soDienThoaiNhan}
              </span>
            </div>
            <p className="leading-relaxed text-ink-secondary">
              {diaChiGiaoHang || "Không có thông tin địa chỉ."}
            </p>
            {donHang.ghiChuKhachHang && (
              <div className="rounded-xl bg-surface-muted p-3 text-xs">
                <span className="font-bold text-ink">Ghi chú khách: </span>
                <span className="text-ink-secondary">
                  {donHang.ghiChuKhachHang}
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* SẢN PHẨM TRONG ĐƠN */}
      <section className="bento-card overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-line p-5">
          <Package size={18} className="text-cobalt" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink-strong">
            Sản phẩm trong đơn hàng
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table min-w-[850px]">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>SKU</th>
                <th>Phân loại</th>
                <th className="text-center">Số lượng</th>
                <th className="text-right">Đơn giá</th>
                <th className="text-right">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {(donHang.chiTietDonHangs || []).map((item) => (
                <tr key={item.id}>
                  <td>
                    <p className="max-w-[260px] font-display text-sm font-bold text-ink-strong">
                      {item.tenSanPham}
                    </p>
                  </td>
                  <td className="font-mono text-xs text-muted">{item.sku}</td>
                  <td className="text-xs text-ink-secondary">
                    {item.tenKichCo || "—"} / {item.tenMauSac || "—"}
                  </td>
                  <td className="text-center font-mono text-sm font-bold tabular-nums">
                    {item.soLuong}
                  </td>
                  <td className="text-right font-mono text-sm tabular-nums">
                    {dinhDangTienVietNam(item.donGia)}
                  </td>
                  <td className="text-right font-mono text-sm font-bold text-ink-strong tabular-nums">
                    {dinhDangTienVietNam(item.thanhTien)}
                  </td>
                </tr>
              ))}
              {(!donHang.chiTietDonHangs ||
                donHang.chiTietDonHangs.length === 0) && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-muted"
                  >
                    Đơn hàng không có chi tiết sản phẩm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* THANH TOÁN & VẬN CHUYỂN */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="bento-card p-6">
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <CreditCard size={18} className="text-cobalt" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink-strong">
              Thanh toán
            </h2>
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted">Phương thức</span>
              <strong className="text-right">
                {getPaymentMethodLabel(
                  donHang.phuongThucThanhToan,
                  donHang.congThanhToan,
                )}
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Trạng thái</span>
              <strong>{layTenThanhToan(donHang.trangThaiThanhToan)}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Giao dịch</span>
              <strong>
                {layTenThanhToan(donHang.trangThaiGiaoDichThanhToan)}
              </strong>
            </div>
            {donHang.soTienThanhToan !== null &&
              donHang.soTienThanhToan !== undefined && (
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Số tiền</span>
                  <strong className="font-mono tabular-nums">
                    {dinhDangTienVietNam(donHang.soTienThanhToan)}
                  </strong>
                </div>
              )}
          </div>
        </div>

        <div className="bento-card p-6">
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <Truck size={18} className="text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink-strong">
              Vận chuyển
            </h2>
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted">Trạng thái</span>
              <strong>
                {layTenTrangThaiVanChuyen(donHang.trangThaiVanChuyen)}
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Đơn vị</span>
              <strong>{donHang.donViVanChuyen || "Chưa bàn giao"}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Mã vận đơn</span>
              <strong className="font-mono">
                {donHang.maVanDon || "Chưa có"}
              </strong>
            </div>
          </div>
        </div>

        <div className="bento-dark p-6">
          <h2 className="border-b border-white/12 pb-4 font-display text-lg font-bold text-white">
            Tổng kết đơn hàng
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 text-white/75">
              <span>Tiền hàng</span>
              <span className="font-mono tabular-nums">
                {dinhDangTienVietNam(donHang.tongTienHang)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-lime">
              <span>Giảm giá</span>
              <span className="font-mono tabular-nums">
                -{dinhDangTienVietNam(donHang.tienGiamGia)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-white/75">
              <span>Phí vận chuyển</span>
              <span className="font-mono tabular-nums">
                {dinhDangTienVietNam(donHang.phiVanChuyen)}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-white/12 pt-4">
              <strong className="text-sm text-white">Tổng thanh toán</strong>
              <strong className="font-mono text-xl text-lime tabular-nums">
                {dinhDangTienVietNam(donHang.tongThanhToan)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="bento-card p-6">
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <History size={18} className="text-cobalt" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink-strong">
            Lịch sử trạng thái đơn hàng
          </h2>
        </div>

        <div className="mt-5 space-y-5">
          {[...(donHang.lichSuTrangThai || [])].reverse().map((item, index) => (
            <div key={`${item.ngayTao}-${index}`} className="flex gap-3.5">
              <div className="mt-0.5">
                {item.trangThaiMoi === "da_huy" ? (
                  <XCircle size={19} className="text-danger" aria-hidden="true" />
                ) : (
                  <CheckCircle2
                    size={19}
                    className="text-success"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 border-b border-line pb-4 last:border-0 last:pb-0">
                <p className="font-display text-sm font-bold text-ink-strong">
                  {layTenTrangThai(item.trangThaiMoi)}
                </p>
                {item.trangThaiCu && (
                  <p className="mt-0.5 text-xs text-muted">
                    Từ: {layTenTrangThai(item.trangThaiCu)}
                  </p>
                )}
                {item.ghiChu && (
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {item.ghiChu}
                  </p>
                )}
                <p className="mt-1.5 font-mono text-[11px] text-muted tabular-nums">
                  {dinhDangNgay(item.ngayTao)}
                </p>
              </div>
            </div>
          ))}

          {(!donHang.lichSuTrangThai ||
            donHang.lichSuTrangThai.length === 0) && (
            <p className="text-sm text-muted">
              Chưa có lịch sử thay đổi trạng thái.
            </p>
          )}
        </div>
      </section>

      <AdminOrderActionModal
        isOpen={Boolean(hanhDongDangChon)}
        onClose={() => {
          setHanhDongDangChon("");
          setOrderActionDraft(null);
        }}
        donHang={donHang}
        loaiHanhDong={hanhDongDangChon}
        initialDraft={orderActionDraft}
        onSuccess={xuLyThanhCong}
      />
    </div>
  );
}

export default AdminOrderDetailPage;
