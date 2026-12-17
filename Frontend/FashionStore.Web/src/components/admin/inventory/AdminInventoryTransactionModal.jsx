import { useState } from "react";
import Modal from "../../common/Modal";
import Button from "../../common/Button";
import Input from "../../common/Input";
import AlertBanner from "../../common/AlertBanner";
import FsDraftBanner from "../../agent/FsDraftBanner";
import {
  nhapKhoAdmin,
  xuatKhoAdmin,
  dieuChinhTonKhoAdmin,
} from "../../../services/adminInventoryService";
import { layThongBaoLoi } from "../../../utils/apiError";

const cacLoaiGiaoDich = [
  { ma: "nhap", ten: "Nhập kho" },
  { ma: "xuat", ten: "Xuất kho" },
  { ma: "dieu_chinh", ten: "Điều chỉnh" },
];

function InventoryTransactionFormBody({
  bienThe,
  initialDraft,
  onClose,
  onSuccess,
}) {
  const [loaiGiaoDich, setLoaiGiaoDich] = useState(
    () => initialDraft?.loaiGiaoDich || "nhap",
  );
  const [soLuong, setSoLuong] = useState(() => initialDraft?.soLuong || "");
  const [ghiChu, setGhiChu] = useState(() => initialDraft?.ghiChu || "");
  const [dangXuLy, setDangXuLy] = useState(false);
  const [loi, setLoi] = useState("");

  async function xuLyGiaoDich(event) {
    event.preventDefault();
    setLoi("");

    if (!bienThe) {
      setLoi("Không tìm thấy thông tin biến thể.");
      return;
    }

    const giaTriSoLuong = Number(soLuong);
    if (!Number.isInteger(giaTriSoLuong)) {
      setLoi("Số lượng phải là số nguyên.");
      return;
    }

    if (loaiGiaoDich === "dieu_chinh") {
      if (giaTriSoLuong < 0) {
        setLoi("Số lượng tồn mới không được âm.");
        return;
      }
      if (!ghiChu.trim()) {
        setLoi("Vui lòng nhập lý do điều chỉnh.");
        return;
      }
    } else if (giaTriSoLuong <= 0) {
      setLoi("Số lượng phải lớn hơn 0.");
      return;
    }

    if (ghiChu.length > 500) {
      setLoi("Ghi chú không được vượt quá 500 ký tự.");
      return;
    }

    try {
      setDangXuLy(true);
      let ketQua;

      if (loaiGiaoDich === "nhap") {
        ketQua = await nhapKhoAdmin(bienThe.bienTheSanPhamId, {
          soLuong: giaTriSoLuong,
          ghiChu: ghiChu.trim(),
        });
      } else if (loaiGiaoDich === "xuat") {
        ketQua = await xuatKhoAdmin(bienThe.bienTheSanPhamId, {
          soLuong: giaTriSoLuong,
          ghiChu: ghiChu.trim(),
        });
      } else {
        ketQua = await dieuChinhTonKhoAdmin(bienThe.bienTheSanPhamId, {
          soLuongMoi: giaTriSoLuong,
          ghiChu: ghiChu.trim(),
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
      id="inventoryTransactionForm"
      onSubmit={xuLyGiaoDich}
      className="space-y-5"
    >
      <FsDraftBanner summary={initialDraft?.summary} />
      <div className="rounded-2xl border border-line bg-surface-muted/80 p-4">
        <p className="font-display text-sm font-bold text-ink-strong">
          {bienThe?.tenSanPham || "Sản phẩm"}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
          <span>SKU: {bienThe?.sku || "—"}</span>
          <span>
            Tồn hiện tại:{" "}
            <strong className="text-cobalt">{bienThe?.soLuongTon ?? 0}</strong>
          </span>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold text-ink-secondary">
          Loại giao dịch
        </label>
        <div className="grid grid-cols-3 gap-2">
          {cacLoaiGiaoDich.map((item) => (
            <button
              key={item.ma}
              type="button"
              onClick={() => {
                setLoaiGiaoDich(item.ma);
                setSoLuong("");
                setLoi("");
              }}
              className={`fs-tactile rounded-control border px-2 py-2.5 text-xs font-bold ${
                loaiGiaoDich === item.ma
                  ? "border-surface-dark bg-surface-dark text-white shadow-subtle"
                  : "border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
              }`}
            >
              {item.ten}
            </button>
          ))}
        </div>
      </div>

      <Input
        label={
          loaiGiaoDich === "dieu_chinh"
            ? "Số lượng tồn mới"
            : "Số lượng giao dịch"
        }
        type="number"
        min={loaiGiaoDich === "dieu_chinh" ? 0 : 1}
        step={1}
        value={soLuong}
        onChange={(event) => setSoLuong(event.target.value)}
        placeholder={
          loaiGiaoDich === "dieu_chinh"
            ? "Nhập số lượng tồn mới"
            : "Nhập số lượng"
        }
        required
        hint={
          loaiGiaoDich === "dieu_chinh"
            ? "Hệ thống sẽ tự tính phần chênh lệch so với tồn kho hiện tại."
            : "Số lượng phải là số nguyên lớn hơn 0."
        }
      />

      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          Ghi chú{" "}
          {loaiGiaoDich === "dieu_chinh" && (
            <span className="text-danger">*</span>
          )}
        </label>
        <textarea
          value={ghiChu}
          onChange={(event) => setGhiChu(event.target.value)}
          rows={3}
          maxLength={500}
          required={loaiGiaoDich === "dieu_chinh"}
          placeholder="Nhập ghi chú hoặc lý do giao dịch..."
          className="field-control resize-none"
        />
        <p className="mt-1 text-right font-mono text-[11px] text-muted">
          {ghiChu.length}/500 ký tự
        </p>
      </div>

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
          Hủy
        </Button>
        <Button type="submit" variant="primary" loading={dangXuLy}>
          Xác nhận giao dịch
        </Button>
      </div>
    </form>
  );
}

function AdminInventoryTransactionModal({
  isOpen,
  onClose,
  bienThe,
  initialDraft = null,
  onSuccess,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thực hiện giao dịch kho"
      description="Chọn loại giao dịch và nhập thông tin số lượng."
      size="medium"
    >
      {isOpen && (
        <InventoryTransactionFormBody
          key={`${bienThe?.bienTheSanPhamId || "inv-tx"}-${initialDraft?.id || "default"}`}
          bienThe={bienThe}
          initialDraft={initialDraft}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
}

export default AdminInventoryTransactionModal;
