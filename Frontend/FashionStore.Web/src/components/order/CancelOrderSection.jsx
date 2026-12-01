import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { huyDonHang } from "../../services/orderService";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../common/AlertBanner";
import Button from "../common/Button";

export default function CancelOrderSection({ donHangId, onHuyThanhCong }) {
  const reduceMotion = useReducedMotion();
  const [hienForm, setHienForm] = useState(false);
  const [lyDoHuy, setLyDoHuy] = useState("");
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
    <section className="rounded-card border border-danger-border bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-wider text-danger">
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

      <AnimatePresence initial={false}>
        {hienForm && (
          <motion.form
            key="cancel-order-form"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={xuLyHuyDon}
            className="mt-5 overflow-hidden border-t border-line pt-5"
          >
          <label
            htmlFor="lyDoHuyDon"
            className="mb-1.5 block text-xs font-semibold text-ink-secondary"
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
          <p className="mt-1 text-right text-xs text-muted-light tabular-nums">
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
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
