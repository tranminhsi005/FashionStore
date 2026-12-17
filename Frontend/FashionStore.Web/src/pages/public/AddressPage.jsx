import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
import FsDraftBanner from "../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../hooks/useAiAgent";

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
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "storefront",
    targetTypes: ["storefront_address_draft"],
    enabled: !dangTai,
    onDraft: (draft) => {
      const p = draft.payload || {};
      setLoi("");
      setThongBao("");

      const targetItem =
        p.mode === "edit" && p.diaChiId
          ? danhSachDiaChi.find((dc) => dc.id === p.diaChiId)
          : null;

      if (targetItem) {
        setDangSuaId(targetItem.id);
        setForm({
          tenNguoiNhan: p.tenNguoiNhan ?? targetItem.tenNguoiNhan ?? "",
          soDienThoai: p.soDienThoai ?? targetItem.soDienThoai ?? "",
          tinhThanh: p.tinhThanh ?? targetItem.tinhThanh ?? "",
          quanHuyen: p.quanHuyen ?? targetItem.quanHuyen ?? "",
          phuongXa: p.phuongXa ?? targetItem.phuongXa ?? "",
          diaChiChiTiet: p.diaChiChiTiet ?? targetItem.diaChiChiTiet ?? "",
          laMacDinh:
            typeof p.laMacDinh === "boolean" ? p.laMacDinh : Boolean(targetItem.laMacDinh),
        });
      } else {
        setDangSuaId(null);
        setForm({
          tenNguoiNhan: p.tenNguoiNhan ?? "",
          soDienThoai: p.soDienThoai ?? "",
          tinhThanh: p.tinhThanh ?? "",
          quanHuyen: p.quanHuyen ?? "",
          phuongXa: p.phuongXa ?? "",
          diaChiChiTiet: p.diaChiChiTiet ?? "",
          laMacDinh:
            typeof p.laMacDinh === "boolean"
              ? p.laMacDinh
              : danhSachDiaChi.length === 0,
        });
      }
      setHienForm(true);
      setFsDraftSummary(draft.summary || "FS đã mở biểu mẫu và điền sẵn địa chỉ nháp.");
    },
  });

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
    const state = { alive: true };
    layDanhSachDiaChi()
      .then((ketQua) => {
        if (!state.alive) return;
        setDanhSachDiaChi(Array.isArray(ketQua) ? ketQua : []);
      })
      .catch((error) => {
        if (!state.alive) return;
        setLoi(layThongBaoLoi(error));
      })
      .finally(() => {
        if (state.alive) setDangTai(false);
      });
    return () => {
      state.alive = false;
    };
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
      <div className="container-shell min-h-[60vh] py-20">
        <Loading label="Đang tải sổ địa chỉ..." />
      </div>
    );
  }

  return (
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell max-w-5xl">
        <nav
          aria-label="Đường dẫn"
          className="mb-5 flex items-center gap-2 font-mono text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/tai-khoan" className="transition-colors hover:text-ink">
            Tài khoản
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">Địa chỉ giao hàng</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">ADDRESS BOOK</p>
            <h1 className="section-heading mt-3">Địa chỉ giao hàng</h1>
            <p className="mt-2 text-sm text-muted">
              Quản lý các địa chỉ nhận hàng để đặt đơn chỉ với một chạm.
            </p>
          </div>

          <Button
            variant="primary"
            size="medium"
            onClick={moFormThemMoi}
            className="!rounded-pill"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Thêm địa chỉ</span>
          </Button>
        </div>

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

        <FsDraftBanner
          summary={fsDraftSummary}
          onDismiss={() => setFsDraftSummary("")}
          className="mb-6"
        />

        {hienForm && (
          <form
            onSubmit={xuLyLuuDiaChi}
            className="fs-fade-in bento-card mb-8 p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-display text-2xl font-bold text-ink-strong">
                {dangSuaId ? "Cập nhật địa chỉ" : "Thêm địa chỉ mới"}
              </h2>
              <button
                type="button"
                onClick={dongForm}
                aria-label="Đóng biểu mẫu"
                className="fs-tactile rounded-full bg-surface-muted p-2 text-muted hover:text-ink"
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
                  className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
                >
                  Địa chỉ chi tiết
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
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

            <label className="mt-5 inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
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
          </form>
        )}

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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {danhSachDiaChi.map((diaChi) => (
              <article
                key={diaChi.id}
                className={`bento-card flex flex-col justify-between p-5 sm:p-6 ${
                  diaChi.laMacDinh ? "!border-cobalt/40" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-ink-strong">
                          {diaChi.tenNguoiNhan}
                        </h3>
                        {diaChi.laMacDinh && (
                          <StatusBadge
                            label="Mặc định"
                            tone="cobalt"
                            showDot={false}
                          />
                        )}
                      </div>
                      <p className="mt-1 font-mono text-xs text-muted">
                        {diaChi.soDienThoai}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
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

                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {diaChi.diaChiChiTiet}, {diaChi.phuongXa},{" "}
                    {diaChi.quanHuyen && `${diaChi.quanHuyen}, `}
                    {diaChi.tinhThanh}
                  </p>
                </div>

                {!diaChi.laMacDinh && (
                  <div className="mt-5 border-t border-line pt-4">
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
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink"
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
