import { useState } from "react";
import { huyDonHang } from "../../services/orderService";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../common/AlertBanner";
import Button from "../common/Button";
import FsDraftBanner from "../agent/FsDraftBanner";

export default function CancelOrderSection({
  donHangId,
  onHuyThanhCong,
  initialCancelDraft = null,
  onDismissDraft,
}) {
  const [hienForm, setHienForm] = useState(() => Boolean(initialCancelDraft));
  const [lyDoHuy, setLyDoHuy] = useState(() => initialCancelDraft?.lyDoHuy || "");
  const [dangHuy, setDangHuy] = useState(false);
  const [loi, setLoi] = useState("");

  async function xuLyHuyDon(event) {
    event.preventDefault();
    if (dangHuy) return;

    const lyDo = lyDoHuy.trim();
    if (lyDo.length < 3) {
      setLoi("Lý do hủy phải có ít nhất 3 ký tự.");
      return;
    }
    if (lyDo.length > 500) {
      setLoi("Lý do hủy không được vượt quá 500 ký tự.");
      return;
    }

    setLoi("");
    setDangHuy(true);

    try {
      await huyDonHang(donHangId, lyDo);
      setHienForm(false);
      setLyDoHuy("");
      if (onHuyThanhCong) {
        onHuyThanhCong();
      }
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangHuy(false);
    }
  }

  return (
    <section className="bento-card !border-danger-border p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-danger">
            Hủy đơn hàng
          </p>
          <p className="mt-1.5 text-sm text-muted">
            Bạn có thể yêu cầu hủy đơn hàng khi đơn đang ở trạng thái chờ xác nhận
            hoặc đã xác nhận.
          </p>
        </div>

        {!hienForm && (
          <Button
            variant="danger"
            size="small"
            onClick={() => {
              setLoi("");
              setHienForm(true);
            }}
          >
            Yêu cầu hủy đơn
          </Button>
        )}
      </div>

      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
          className="mt-4"
        />
      )}

      {hienForm && (
        <form
          onSubmit={xuLyHuyDon}
          className="fs-fade-in mt-5 overflow-hidden border-t border-line pt-5"
        >
          <FsDraftBanner
            summary={initialCancelDraft?.summary}
            onDismiss={onDismissDraft}
            className="mb-4"
          />
          <label
            htmlFor="lyDoHuyDon"
            className="mb-1.5 block text-xs font-bold text-ink-secondary"
          >
            Lý do hủy đơn hàng<span className="ml-0.5 text-danger">*</span>
          </label>
          <textarea
            id="lyDoHuyDon"
            value={lyDoHuy}
            onChange={(event) => {
              setLyDoHuy(event.target.value);
              setLoi("");
            }}
            rows={3}
            minLength={3}
            maxLength={500}
            required
            disabled={dangHuy}
            placeholder="Ví dụ: Tôi muốn thay đổi sản phẩm hoặc địa chỉ giao hàng..."
            className="field-control resize-none"
          />
          <p className="mt-1 text-right font-mono text-xs text-muted-light tabular-nums">
            {lyDoHuy.length}/500 ký tự
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button type="submit" variant="danger" size="small" loading={dangHuy}>
              {dangHuy ? "Đang xử lý..." : "Xác nhận hủy đơn"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="small"
              disabled={dangHuy}
              onClick={() => {
                setHienForm(false);
                setLoi("");
              }}
            >
              Đóng
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
