import { useState } from "react";
import Modal from "../../common/Modal";
import Button from "../../common/Button";
import AlertBanner from "../../common/AlertBanner";
import FsDraftBanner from "../../agent/FsDraftBanner";
import {
  capNhatTrangThaiDonHangAdmin,
  capNhatVanChuyenAdmin,
  adminHuyDonHang,
  xacNhanDaGiaoCODAdmin,
  xacNhanChuyenKhoanAdmin,
} from "../../../services/adminOrderService";
import { layThongBaoLoi } from "../../../utils/apiError";

const cauHinhHanhDong = {
  xac_nhan: {
    tieuDe: "Xác nhận đơn hàng",
    moTa: "Xác nhận tiếp nhận đơn hàng từ khách hàng.",
    nutXacNhan: "Xác nhận đơn",
  },
  chuan_bi: {
    tieuDe: "Bắt đầu chuẩn bị hàng",
    moTa: "Chuyển đơn hàng sang trạng thái đang chuẩn bị.",
    nutXacNhan: "Bắt đầu chuẩn bị",
  },
  ban_giao: {
    tieuDe: "Bàn giao vận chuyển",
    moTa: "Nhập thông tin đơn vị vận chuyển trước khi bàn giao.",
    nutXacNhan: "Xác nhận bàn giao",
  },
  dang_giao: {
    tieuDe: "Cập nhật đang giao",
    moTa: "Xác nhận đơn hàng đã được đơn vị vận chuyển đưa đi giao.",
    nutXacNhan: "Cập nhật trạng thái",
  },
  giao_that_bai: {
    tieuDe: "Ghi nhận giao thất bại",
    moTa: "Ghi nhận đơn vị vận chuyển giao hàng không thành công.",
    nutXacNhan: "Xác nhận thất bại",
  },
  giao_lai: {
    tieuDe: "Bàn giao giao lại",
    moTa: "Cập nhật lại thông tin vận chuyển để giao hàng lần tiếp theo.",
    nutXacNhan: "Xác nhận giao lại",
  },
  huy: {
    tieuDe: "Hủy đơn hàng",
    moTa: "Nhập lý do để hủy đơn hàng.",
    nutXacNhan: "Xác nhận hủy đơn",
  },
  xac_nhan_da_giao: {
    tieuDe: "Xác nhận giao hàng thành công",
    moTa: "Xác nhận khách đã nhận hàng và thanh toán đầy đủ.",
    nutXacNhan: "Xác nhận đã giao",
  },
  xac_nhan_da_giao_online: {
    tieuDe: "Xác nhận đã giao hàng",
    moTa: "Đơn hàng đã thanh toán trực tuyến. Xác nhận khách đã nhận hàng.",
    nutXacNhan: "Xác nhận đã giao",
  },
  xac_nhan_chuyen_khoan: {
    tieuDe: "Xác nhận đã nhận tiền chuyển khoản",
    moTa: "Kiểm tra sao kê Vietcombank (1060862045) và xác nhận đã nhận đủ tiền.",
    nutXacNhan: "Xác nhận đã nhận tiền",
  },
};

function OrderActionFormBody({
  donHang,
  loaiHanhDong,
  cauHinh,
  initialDraft,
  onClose,
  onSuccess,
}) {
  const [ghiChu, setGhiChu] = useState(() => initialDraft?.ghiChu || "");
  const [lyDoHuy, setLyDoHuy] = useState(() => initialDraft?.lyDoHuy || "");
  const [donViVanChuyen, setDonViVanChuyen] = useState(
    () => initialDraft?.donViVanChuyen || donHang?.donViVanChuyen || "",
  );
  const [maVanDon, setMaVanDon] = useState(
    () => initialDraft?.maVanDon || donHang?.maVanDon || "",
  );
  const [daThuDuTien, setDaThuDuTien] = useState(() =>
    Boolean(initialDraft?.daThuDuTien),
  );
  const [maGiaoDichNganHang, setMaGiaoDichNganHang] = useState(
    () => initialDraft?.maGiaoDichNganHang || "",
  );
  const [dangXuLy, setDangXuLy] = useState(false);
  const [loi, setLoi] = useState("");

  const canNhapVanChuyen =
    loaiHanhDong === "ban_giao" || loaiHanhDong === "giao_lai";
  const laHuyDon = loaiHanhDong === "huy";
  const laXacNhanCOD = loaiHanhDong === "xac_nhan_da_giao";
  const laXacNhanChuyenKhoan = loaiHanhDong === "xac_nhan_chuyen_khoan";

  async function xuLyXacNhan(event) {
    event.preventDefault();
    setLoi("");

    if (!donHang?.id) {
      setLoi("Không tìm thấy thông tin đơn hàng.");
      return;
    }

    if (laHuyDon) {
      if (lyDoHuy.trim().length < 3) {
        setLoi("Lý do hủy phải có ít nhất 3 ký tự.");
        return;
      }
      if (lyDoHuy.trim().length > 500) {
        setLoi("Lý do hủy không được vượt quá 500 ký tự.");
        return;
      }
    }

    if (canNhapVanChuyen) {
      if (!donViVanChuyen.trim()) {
        setLoi("Vui lòng nhập đơn vị vận chuyển.");
        return;
      }
      if (!maVanDon.trim()) {
        setLoi("Vui lòng nhập mã vận đơn.");
        return;
      }
      if (donViVanChuyen.trim().length > 150 || maVanDon.trim().length > 150) {
        setLoi("Thông tin vận chuyển không được vượt quá 150 ký tự.");
        return;
      }
    }

    if (laXacNhanCOD && !daThuDuTien) {
      setLoi("Bạn phải xác nhận đã thu đủ tiền từ khách hàng.");
      return;
    }

    if (ghiChu.length > 1000) {
      setLoi("Ghi chú không được vượt quá 1000 ký tự.");
      return;
    }

    try {
      setDangXuLy(true);
      let ketQua;

      if (loaiHanhDong === "xac_nhan") {
        ketQua = await capNhatTrangThaiDonHangAdmin(donHang.id, {
          trangThaiMoi: "da_xac_nhan",
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "chuan_bi") {
        ketQua = await capNhatTrangThaiDonHangAdmin(donHang.id, {
          trangThaiMoi: "dang_chuan_bi",
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "ban_giao") {
        ketQua = await capNhatVanChuyenAdmin(donHang.id, {
          trangThaiMoi: "da_lay_hang",
          donViVanChuyen: donViVanChuyen.trim(),
          maVanDon: maVanDon.trim(),
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "dang_giao") {
        ketQua = await capNhatVanChuyenAdmin(donHang.id, {
          trangThaiMoi: "dang_giao",
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "giao_that_bai") {
        ketQua = await capNhatVanChuyenAdmin(donHang.id, {
          trangThaiMoi: "giao_that_bai",
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "giao_lai") {
        ketQua = await capNhatVanChuyenAdmin(donHang.id, {
          trangThaiMoi: "da_lay_hang",
          donViVanChuyen: donViVanChuyen.trim(),
          maVanDon: maVanDon.trim(),
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "huy") {
        ketQua = await adminHuyDonHang(donHang.id, lyDoHuy.trim());
      } else if (loaiHanhDong === "xac_nhan_da_giao") {
        ketQua = await xacNhanDaGiaoCODAdmin(donHang.id, {
          daThuDuTien: true,
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiHanhDong === "xac_nhan_da_giao_online") {
        ketQua = await capNhatVanChuyenAdmin(donHang.id, {
          trangThaiMoi: "da_giao",
          ghiChu:
            ghiChu.trim() ||
            "Admin xác nhận đơn thanh toán trực tuyến đã giao thành công.",
        });
      } else if (loaiHanhDong === "xac_nhan_chuyen_khoan") {
        if (!daThuDuTien) {
          setLoi("Vui lòng tích xác nhận đã nhận đủ tiền chuyển khoản.");
          setDangXuLy(false);
          return;
        }
        ketQua = await xacNhanChuyenKhoanAdmin(donHang.id, {
          daNhanDuTien: true,
          maGiaoDichNganHang: maGiaoDichNganHang.trim() || null,
          ghiChu: ghiChu.trim() || null,
        });
      }

      onSuccess?.(ketQua);
      onClose();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangXuLy(false);
    }
  }

  return (
    <form
      id="adminOrderActionForm"
      onSubmit={xuLyXacNhan}
      className="space-y-5"
    >
      <FsDraftBanner summary={initialDraft?.summary} />
      <div className="rounded-2xl border border-line bg-surface-muted/80 p-4">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
          Mã đơn hàng
        </p>
        <p className="mt-1 font-mono text-sm font-bold text-cobalt">
          {donHang?.maDonHang}
        </p>
        <p className="mt-1 text-xs text-muted">
          Khách hàng: <strong className="text-ink">{donHang?.tenKhachHang}</strong>
        </p>
      </div>

      {laHuyDon && (
        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
            Lý do hủy đơn hàng <span className="text-danger">*</span>
          </label>
          <textarea
            value={lyDoHuy}
            onChange={(event) => setLyDoHuy(event.target.value)}
            rows={4}
            minLength={3}
            maxLength={500}
            required
            placeholder="Nhập lý do hủy đơn..."
            className="field-control resize-none"
          />
          <p className="mt-1 text-right font-mono text-[11px] text-muted">
            {lyDoHuy.length}/500 ký tự
          </p>
        </div>
      )}

      {canNhapVanChuyen && (
        <>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
              Đơn vị vận chuyển <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={donViVanChuyen}
              onChange={(event) => setDonViVanChuyen(event.target.value)}
              maxLength={150}
              required
              placeholder="Ví dụ: Giao Hàng Tiết Kiệm"
              className="field-control"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
              Mã vận đơn <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={maVanDon}
              onChange={(event) => setMaVanDon(event.target.value)}
              maxLength={150}
              required
              placeholder="Nhập mã vận đơn..."
              className="field-control font-mono"
            />
          </div>
        </>
      )}

      {(laXacNhanCOD || laXacNhanChuyenKhoan) && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-warning-border bg-warning-bg p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={daThuDuTien}
                onChange={(event) => setDaThuDuTien(event.target.checked)}
                className="mt-1 h-4 w-4 accent-ink"
              />
              <span className="text-xs font-medium leading-relaxed text-ink">
                {laXacNhanChuyenKhoan
                  ? "Tôi xác nhận đã nhận đủ số tiền chuyển khoản VietQR của đơn hàng vào tài khoản ngân hàng."
                  : "Tôi xác nhận khách hàng đã nhận đủ hàng và thanh toán đầy đủ số tiền COD của đơn hàng."}
              </span>
            </label>
          </div>

          {laXacNhanChuyenKhoan && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Mã giao dịch ngân hàng (tùy chọn)
              </label>
              <input
                type="text"
                value={maGiaoDichNganHang}
                onChange={(event) => setMaGiaoDichNganHang(event.target.value)}
                maxLength={120}
                placeholder="Ví dụ: FT26338..."
                className="field-control font-mono"
              />
            </div>
          )}
        </div>
      )}

      {!laHuyDon && (
        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
            Ghi chú
          </label>
          <textarea
            value={ghiChu}
            onChange={(event) => setGhiChu(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Ghi chú cho thao tác xử lý..."
            className="field-control resize-none"
          />
          <p className="mt-1 text-right font-mono text-[11px] text-muted">
            {ghiChu.length}/1000 ký tự
          </p>
        </div>
      )}

      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
        />
      )}

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={dangXuLy}
        >
          Đóng
        </Button>
        <Button
          type="submit"
          variant={laHuyDon ? "danger" : "primary"}
          loading={dangXuLy}
        >
          {cauHinh.nutXacNhan}
        </Button>
      </div>
    </form>
  );
}

function AdminOrderActionModal({
  isOpen,
  onClose,
  donHang,
  loaiHanhDong,
  initialDraft = null,
  onSuccess,
}) {
  const cauHinh = cauHinhHanhDong[loaiHanhDong];
  if (!cauHinh) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={cauHinh.tieuDe}
      description={cauHinh.moTa}
      size="medium"
    >
      {isOpen && (
        <OrderActionFormBody
          key={`${donHang?.id || ""}-${loaiHanhDong}-${initialDraft?.id || "default"}`}
          donHang={donHang}
          loaiHanhDong={loaiHanhDong}
          cauHinh={cauHinh}
          initialDraft={initialDraft}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
}

export default AdminOrderActionModal;
