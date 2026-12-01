import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MapPin, Plus, Pencil, Trash2, ArrowLeft, X } from "lucide-react";
import {
  layDanhSachDiaChi,
  themDiaChi,
  capNhatDiaChi,
  datDiaChiMacDinh,
  xoaDiaChi,
} from "../../services/addressService";
import { layThongBaoLoi } from "../../utils/apiError";
import Loading from "../../components/common/Loading";
import AlertBanner from "../../components/common/AlertBanner";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import ConfirmModal from "../../components/common/ConfirmModal";

const FORM_MAC_DINH = {
  tenNguoiNhan: "",
  soDienThoai: "",
  tinhThanh: "",
  quanHuyen: "",
  phuongXa: "",
  diaChiChiTiet: "",
  laMacDinh: false,
};

export default function AddressPage() {
  const reduceMotion = useReducedMotion();
  const [danhSachDiaChi, setDanhSachDiaChi] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [dangSuaId, setDangSuaId] = useState(null);
  const [hienForm, setHienForm] = useState(false);
  const [form, setForm] = useState(FORM_MAC_DINH);
  const [diaChiCanXoa, setDiaChiCanXoa] = useState(null);
  const [dangXoa, setDangXoa] = useState(false);

  async function taiDanhSachDiaChi() {
    setDangTai(true);
    setLoi("");
    try {
      const ketQua = await layDanhSachDiaChi();
      setDanhSachDiaChi(Array.isArray(ketQua) ? ketQua : []);
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangTai(false);
    }
  }

  useEffect(() => {
    taiDanhSachDiaChi();
  }, []);

  function capNhatForm(tenTruong, giaTri) {
    setForm((cu) => ({ ...cu, [tenTruong]: giaTri }));
  }

  function moFormThemMoi() {
    setDangSuaId(null);
    setForm({
      ...FORM_MAC_DINH,
      laMacDinh: danhSachDiaChi.length === 0,
    });
    setLoi("");
    setThongBao("");
    setHienForm(true);
  }

  function moFormCapNhat(diaChi) {
    setDangSuaId(diaChi.id);
    setForm({
      tenNguoiNhan: diaChi.tenNguoiNhan || "",
      soDienThoai: diaChi.soDienThoai || "",
      tinhThanh: diaChi.tinhThanh || "",
      quanHuyen: diaChi.quanHuyen || "",
      phuongXa: diaChi.phuongXa || "",
      diaChiChiTiet: diaChi.diaChiChiTiet || "",
      laMacDinh: diaChi.laMacDinh,
    });
    setLoi("");
    setThongBao("");
    setHienForm(true);
  }

  function dongForm() {
    setHienForm(false);
    setDangSuaId(null);
    setForm(FORM_MAC_DINH);
  }

  async function xuLyLuuDiaChi(event) {
    event.preventDefault();
    if (dangGui) return;

    setLoi("");
    setThongBao("");
    setDangGui(true);

    const thongTin = {
      tenNguoiNhan: form.tenNguoiNhan.trim(),
      soDienThoai: form.soDienThoai.trim(),
      tinhThanh: form.tinhThanh.trim(),
      quanHuyen: form.quanHuyen.trim() || null,
      phuongXa: form.phuongXa.trim(),
      diaChiChiTiet: form.diaChiChiTiet.trim(),
      laMacDinh: form.laMacDinh,
    };

    try {
      if (dangSuaId) {
        await capNhatDiaChi(dangSuaId, thongTin);
        setThongBao("Cập nhật địa chỉ thành công.");
      } else {
        await themDiaChi(thongTin);
        setThongBao("Thêm địa chỉ giao hàng thành công.");
      }
      dongForm();
      await taiDanhSachDiaChi();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGui(false);
    }
  }

  async function xuLyDatMacDinh(diaChi) {
    setLoi("");
    setThongBao("");
    try {
      await datDiaChiMacDinh(diaChi.id);
      await taiDanhSachDiaChi();
      setThongBao("Đã cập nhật địa chỉ mặc định.");
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    }
  }

  async function xacNhanXoaDiaChi() {
    if (!diaChiCanXoa) return;
    setDangXoa(true);
    setLoi("");
    setThongBao("");
    try {
      await xoaDiaChi(diaChiCanXoa.id);
      setDiaChiCanXoa(null);
      await taiDanhSachDiaChi();
      setThongBao("Đã xóa địa chỉ giao hàng.");
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangXoa(false);
    }
  }

  if (dangTai) {
    return (
      <div className="container-shell py-20">
        <Loading label="Đang tải sổ địa chỉ..." />
      </div>
    );
  }

  return (
    <div className="bg-paper py-10 md:py-14">
      <div className="container-shell max-w-5xl">
        {/* BREADCRUMB */}
        <nav
          aria-label="Đường dẫn"
          className="mb-6 flex items-center gap-2 text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/tai-khoan" className="transition-colors hover:text-ink">
            Tài khoản
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-ink">Địa chỉ giao hàng</span>
        </nav>

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">Sổ địa chỉ</p>
            <h1 className="section-heading mt-2">Địa chỉ giao hàng</h1>
            <p className="mt-2 text-sm text-muted">
              Quản lý các địa chỉ nhận hàng của bạn để thanh toán nhanh chóng hơn.
            </p>
          </div>

          <Button variant="primary" size="medium" onClick={moFormThemMoi}>
            <Plus size={16} aria-hidden="true" />
            <span>Thêm địa chỉ</span>
          </Button>
        </div>

        {/* ALERTS */}
        {loi && (
          <AlertBanner
            variant="error"
            message={loi}
            onClose={() => setLoi("")}
            className="mb-6"
          />
        )}
        {thongBao && (
          <AlertBanner
            variant="success"
            message={thongBao}
            onClose={() => setThongBao("")}
            className="mb-6"
          />
        )}

        {/* FORM */}
        <AnimatePresence initial={false}>
          {hienForm && (
            <motion.form
              key="address-form"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={xuLyLuuDiaChi}
              className="surface-card mb-8 p-6 sm:p-8"
            >
            <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-display text-2xl font-semibold text-ink-strong">
                {dangSuaId ? "Cập nhật địa chỉ" : "Thêm địa chỉ mới"}
              </h2>
              <button
                type="button"
                onClick={dongForm}
                aria-label="Đóng biểu mẫu"
                className="rounded-control p-1.5 text-muted hover:bg-paper-dark hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                id="addr-tenNguoiNhan"
                label="Tên người nhận"
                required
                maxLength={150}
                value={form.tenNguoiNhan}
                onChange={(e) => capNhatForm("tenNguoiNhan", e.target.value)}
                placeholder="Nguyễn Văn A"
              />

              <Input
                id="addr-soDienThoai"
                label="Số điện thoại"
                type="tel"
                required
                maxLength={30}
                value={form.soDienThoai}
                onChange={(e) => capNhatForm("soDienThoai", e.target.value)}
                placeholder="0912345678"
              />

              <Input
                id="addr-tinhThanh"
                label="Tỉnh / Thành phố"
                required
                maxLength={150}
                value={form.tinhThanh}
                onChange={(e) => capNhatForm("tinhThanh", e.target.value)}
                placeholder="TP. Hồ Chí Minh"
              />

              <Input
                id="addr-quanHuyen"
                label="Quận / Huyện"
                maxLength={150}
                value={form.quanHuyen}
                onChange={(e) => capNhatForm("quanHuyen", e.target.value)}
                placeholder="Quận 1"
              />

              <Input
                id="addr-phuongXa"
                label="Phường / Xã"
                required
                maxLength={150}
                value={form.phuongXa}
                onChange={(e) => capNhatForm("phuongXa", e.target.value)}
                placeholder="Phường Bến Nghé"
              />

              <div className="sm:col-span-2">
                <label
                  htmlFor="addr-diaChiChiTiet"
                  className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-secondary"
                >
                  Địa chỉ chi tiết
                  <span className="ml-0.5 text-danger" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="addr-diaChiChiTiet"
                  rows={3}
                  maxLength={300}
                  required
                  value={form.diaChiChiTiet}
                  onChange={(e) => capNhatForm("diaChiChiTiet", e.target.value)}
                  placeholder="Số nhà, tên đường, tòa nhà..."
                  className="field-control resize-none"
                />
              </div>
            </div>

            <label className="mt-5 inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.laMacDinh}
                onChange={(e) => capNhatForm("laMacDinh", e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              <span>Đặt làm địa chỉ mặc định</span>
            </label>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
              <Button type="submit" variant="primary" loading={dangGui}>
                {dangGui ? "Đang lưu..." : "Lưu địa chỉ"}
              </Button>
              <Button type="button" variant="outline" onClick={dongForm}>
                Hủy
              </Button>
            </div>
          </motion.form>
          )}
        </AnimatePresence>

        {/* ADDRESS LIST */}
        {danhSachDiaChi.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="Chưa có địa chỉ giao hàng"
            description="Hãy thêm địa chỉ nhận hàng để thuận tiện cho việc đặt đơn."
            action={
              <Button variant="primary" size="small" onClick={moFormThemMoi}>
                <Plus size={15} aria-hidden="true" />
                <span>Thêm địa chỉ</span>
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {danhSachDiaChi.map((diaChi) => (
              <article key={diaChi.id} className="surface-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-semibold text-ink-strong">
                        {diaChi.tenNguoiNhan}
                      </h3>
                      {diaChi.laMacDinh && (
                        <StatusBadge
                          label="Mặc định"
                          tone="accent"
                          showDot={false}
                        />
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-muted">
                      {diaChi.soDienThoai}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {diaChi.diaChiChiTiet}, {diaChi.phuongXa},{" "}
                      {diaChi.quanHuyen && `${diaChi.quanHuyen}, `}
                      {diaChi.tinhThanh}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="ghost"
                      size="small"
                      onClick={() => moFormCapNhat(diaChi)}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span>Sửa</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="small"
                      onClick={() => setDiaChiCanXoa(diaChi)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Xóa</span>
                    </Button>
                  </div>
                </div>

                {!diaChi.laMacDinh && (
                  <div className="mt-4 border-t border-line pt-4">
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => xuLyDatMacDinh(diaChi)}
                    >
                      Đặt làm mặc định
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <div className="mt-8">
          <Link
            to="/thanh-toan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Quay lại thanh toán</span>
          </Link>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(diaChiCanXoa)}
        onClose={() => setDiaChiCanXoa(null)}
        onConfirm={xacNhanXoaDiaChi}
        title="Xóa địa chỉ giao hàng?"
        description={
          diaChiCanXoa
            ? `Bạn có chắc chắn muốn xóa địa chỉ của ${diaChiCanXoa.tenNguoiNhan}?`
            : ""
        }
        confirmLabel="Xóa địa chỉ"
        loading={dangXoa}
      />
    </div>
  );
}
