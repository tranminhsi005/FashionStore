import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  X,
  Save,
  Tags,
} from "lucide-react";
import {
  layDanhSachCatalogAdmin,
  taoCatalogAdmin,
  capNhatCatalogAdmin,
  ngungCatalogAdmin,
} from "../../../services/adminCatalogService";
import { layThongBaoLoi } from "../../../utils/apiError";
import {
  MA_HEX_REGEX,
  CAU_HINH_CATALOG,
  layTenLoaiCatalog,
  layTenHienThiMucCatalog,
  taoFormTuItemCatalog,
  apDungDraftLenFormCatalog,
  kiemTraFormCatalog,
  taoPayloadCatalog,
  locDanhSachCatalog,
} from "../../../utils/adminCatalog";
import ConfirmModal from "../../../components/common/ConfirmModal";
import AlertBanner from "../../../components/common/AlertBanner";
import StatusBadge from "../../../components/common/StatusBadge";
import Loading from "../../../components/common/Loading";
import Button from "../../../components/common/Button";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

function layNhanNutLuu(dangLuu, dangSuaId) {
  if (dangLuu) return "Đang lưu...";
  return dangSuaId ? "Lưu thay đổi" : "Tạo mới";
}

function CatalogFormField({
  truong,
  giaTri,
  dangLuu,
  cacDanhMucCha,
  onChange,
}) {
  if (truong.type === "parentCategory") {
    return (
      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          {truong.label}
        </label>
        <select
          value={giaTri}
          onChange={(event) => onChange(truong.name, event.target.value)}
          className="field-control"
        >
          <option value="">Không có danh mục cha</option>
          {cacDanhMucCha.map((item) => (
            <option key={item.id} value={item.id}>
              {item.ten}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (truong.type === "textarea") {
    return (
      <div className="md:col-span-2">
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          {truong.label}
        </label>
        <textarea
          rows={4}
          value={giaTri}
          onChange={(event) => onChange(truong.name, event.target.value)}
          placeholder={`Nhập ${truong.label.toLowerCase()}...`}
          disabled={dangLuu}
          className="field-control resize-y"
        />
      </div>
    );
  }

  if (truong.type === "number") {
    return (
      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          {truong.label}
        </label>
        <input
          type="number"
          min="0"
          step="1"
          value={giaTri}
          onChange={(event) => onChange(truong.name, event.target.value)}
          disabled={dangLuu}
          className="field-control font-mono"
        />
      </div>
    );
  }

  if (truong.type === "colorText") {
    const hexHopLe = MA_HEX_REGEX.test(String(giaTri).trim())
      ? String(giaTri).trim()
      : "#0F1115";

    return (
      <div>
        <label
          htmlFor={`catalog-${truong.name}`}
          className="mb-1.5 block text-xs font-bold text-ink-secondary"
        >
          {truong.label}
          {truong.required ? " *" : ""}
        </label>
        <div className="flex items-center gap-2.5">
          <input
            type="color"
            aria-label="Chọn màu từ bảng màu"
            value={hexHopLe}
            disabled={dangLuu}
            onChange={(event) =>
              onChange(truong.name, event.target.value.toUpperCase())
            }
            className="h-11 w-14 shrink-0 cursor-pointer rounded-control border border-line-strong bg-surface p-1 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <input
            id={`catalog-${truong.name}`}
            type="text"
            required={Boolean(truong.required)}
            maxLength={7}
            value={giaTri}
            onChange={(event) => onChange(truong.name, event.target.value)}
            placeholder={truong.placeholder || "#0F1115"}
            disabled={dangLuu}
            className="field-control font-mono uppercase"
          />
        </div>
        <p className="mt-1.5 text-xs text-muted">
          Bấm ô màu để chọn trực tiếp hoặc nhập mã HEX (ví dụ: #0F1115).
        </p>
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={`catalog-${truong.name}`}
        className="mb-1.5 block text-xs font-bold text-ink-secondary"
      >
        {truong.label}
        {truong.required ? " *" : ""}
      </label>
      <input
        id={`catalog-${truong.name}`}
        type="text"
        required={Boolean(truong.required)}
        minLength={truong.minLength}
        maxLength={truong.maxLength}
        value={giaTri}
        onChange={(event) => onChange(truong.name, event.target.value)}
        placeholder={truong.placeholder || ""}
        disabled={dangLuu}
        className="field-control"
      />
    </div>
  );
}

export default function AdminCatalogPage({ loai }) {
  const cauHinh = CAU_HINH_CATALOG[loai];

  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(Boolean(cauHinh));
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [tuKhoa, setTuKhoa] = useState("");

  const [hienForm, setHienForm] = useState(false);
  const [dangSuaId, setDangSuaId] = useState(null);
  const [form, setForm] = useState(cauHinh?.formMacDinh || {});
  const [dangLuu, setDangLuu] = useState(false);

  const [dangNgungId, setDangNgungId] = useState(null);
  const [itemCanNgung, setItemCanNgung] = useState(null);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_catalog_filter", "admin_catalog_draft"],
    enabled: !dangTai && Boolean(cauHinh),
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (p.loai && p.loai !== loai) {
        return false;
      }

      if (draft.targetType === "admin_catalog_filter") {
        if (typeof p.tuKhoa === "string") setTuKhoa(p.tuKhoa);
        setFsDraftSummary(draft.summary || "FS đã lọc danh sách theo yêu cầu.");
        return true;
      }

      setLoi("");
      setThongBao("");
      const targetItem =
        p.mode === "edit" && p.targetId
          ? danhSach.find((item) => item.id === p.targetId)
          : null;

      if (p.mode === "edit" && !targetItem) {
        setLoi("Không tìm thấy mục cần chỉnh sửa trong danh sách.");
        return true;
      }

      if (targetItem) {
        setDangSuaId(targetItem.id);
        setForm(
          apDungDraftLenFormCatalog(
            taoFormTuItemCatalog(cauHinh, loai, targetItem),
            p,
          ),
        );
      } else {
        setDangSuaId(null);
        setForm(apDungDraftLenFormCatalog(cauHinh.formMacDinh, p));
      }
      setHienForm(true);
      setFsDraftSummary(draft.summary || "FS đã mở biểu mẫu và điền sẵn dữ liệu nháp.");
      return true;
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDanhSach() {
      setDangTai(true);
      setLoi("");
      try {
        const ketQua = await layDanhSachCatalogAdmin(loai);
        if (!state.alive) return;
        setDanhSach(Array.isArray(ketQua) ? ketQua : []);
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

    if (!cauHinh) {
      return undefined;
    }

    taiDanhSach();

    return () => {
      state.alive = false;
    };
  }, [loai, lanTaiLai, cauHinh]);

  function taiLai() {
    setLanTaiLai((cu) => cu + 1);
  }

  function dongForm() {
    setHienForm(false);
    setDangSuaId(null);
    setForm(cauHinh.formMacDinh);
    setLoi("");
  }

  function moFormThem() {
    setDangSuaId(null);
    setForm({ ...cauHinh.formMacDinh });
    setLoi("");
    setThongBao("");
    setHienForm(true);
  }

  function moFormSua(item) {
    setForm(taoFormTuItemCatalog(cauHinh, loai, item));
    setDangSuaId(item.id);
    setLoi("");
    setThongBao("");
    setHienForm(true);
  }

  function capNhatForm(tenTruong, giaTri) {
    setForm((cu) => ({ ...cu, [tenTruong]: giaTri }));
  }

  async function xuLyLuu(event) {
    event.preventDefault();
    if (dangLuu) return;

    setLoi("");
    setThongBao("");
    const thongBaoLoi = kiemTraFormCatalog({
      cauHinh,
      loai,
      form,
      dangSuaId,
    });
    if (thongBaoLoi) {
      setLoi(thongBaoLoi);
      return;
    }

    setDangLuu(true);
    try {
      const payload = taoPayloadCatalog(loai, form);
      const tenLoai = layTenLoaiCatalog(loai).toLowerCase();
      if (dangSuaId) {
        await capNhatCatalogAdmin(loai, dangSuaId, payload);
        setThongBao(`Cập nhật ${tenLoai} thành công.`);
      } else {
        await taoCatalogAdmin(loai, payload);
        setThongBao(`Tạo ${tenLoai} thành công.`);
      }
      dongForm();
      taiLai();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangLuu(false);
    }
  }

  function xuLyNgung(item) {
    if (dangNgungId) return;
    setItemCanNgung(item);
  }

  async function xacNhanNgung() {
    if (!itemCanNgung || dangNgungId) return;

    const item = itemCanNgung;
    const ten = layTenHienThiMucCatalog(item);
    setLoi("");
    setThongBao("");
    setDangNgungId(item.id);

    try {
      await ngungCatalogAdmin(loai, item.id);
      setItemCanNgung(null);
      setThongBao(`Đã ngừng hoạt động "${ten}".`);
      if (dangSuaId === item.id) {
        dongForm();
      }
      taiLai();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangNgungId(null);
    }
  }

  const danhSachHienThi = locDanhSachCatalog(danhSach, tuKhoa);
  const cacDanhMucCha = danhSach.filter(
    (item) => item.dangHoatDong && item.id !== dangSuaId,
  );

  if (!cauHinh) {
    return (
      <AlertBanner
        variant="error"
        message="Loại dữ liệu quản trị không hợp lệ."
      />
    );
  }

  if (dangTai) {
    return (
      <div className="bento-card p-10">
        <Loading label="Đang tải dữ liệu phân loại..." />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div>
          <p className="eyebrow">ADMIN // CATALOG ATTRIBUTES</p>
          <h1 className="section-heading mt-3">{cauHinh.tieuDe}</h1>
          <p className="mt-2 text-sm text-muted">{cauHinh.moTa}</p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={moFormThem}
          className="!rounded-pill"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Thêm mới</span>
        </Button>
      </div>

      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
        />
      )}
      {thongBao && (
        <AlertBanner
          variant="success"
          message={thongBao}
          onClose={() => setThongBao("")}
        />
      )}

      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />

      {hienForm && (
        <section className="fs-fade-in bento-card p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-ink-strong">
                {dangSuaId ? "Cập nhật dữ liệu" : "Thêm dữ liệu mới"}
              </h2>
              <p className="mt-1 text-xs text-muted">
                Điền đầy đủ các trường thông tin bên dưới.
              </p>
            </div>

            <button
              type="button"
              onClick={dongForm}
              disabled={dangLuu}
              className="fs-tactile flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-muted hover:text-ink disabled:opacity-40"
              aria-label="Đóng form"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={xuLyLuu}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {cauHinh.truong.map((truong) => (
                <CatalogFormField
                  key={truong.name}
                  truong={truong}
                  giaTri={form[truong.name] ?? ""}
                  dangLuu={dangLuu}
                  cacDanhMucCha={cacDanhMucCha}
                  onChange={capNhatForm}
                />
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                type="submit"
                variant="primary"
                loading={dangLuu}
                className="!rounded-pill"
              >
                <Save size={15} aria-hidden="true" />
                <span>{layNhanNutLuu(dangLuu, dangSuaId)}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={dongForm}
                disabled={dangLuu}
                className="!rounded-pill"
              >
                Hủy
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* SEARCH BAR */}
      <div className="bento-card flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={tuKhoa}
            onChange={(event) => setTuKhoa(event.target.value)}
            placeholder="Tìm nhanh theo tên hoặc mã..."
            className="field-control !pl-10"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-muted tabular-nums">
            {danhSachHienThi.length} MỤC
          </span>
          <button
            type="button"
            onClick={taiLai}
            title="Tải lại"
            aria-label="Tải lại"
            className="fs-tactile flex h-10 w-10 items-center justify-center rounded-control border border-line-strong bg-surface text-ink hover:border-ink hover:bg-surface-muted"
          >
            <RefreshCw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* TABLE */}
      <section className="bento-card overflow-hidden">
        {danhSachHienThi.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-5 text-center">
            <Tags size={32} className="text-muted-light" aria-hidden="true" />
            <h2 className="mt-4 font-display text-lg font-bold text-ink-strong">
              Không có dữ liệu
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Không tìm thấy mục phù hợp hoặc danh sách đang trống.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Thông tin</th>
                  {loai === "danh-muc" && (
                    <>
                      <th>Danh mục cha</th>
                      <th>Slug</th>
                    </>
                  )}
                  {loai === "thuong-hieu" && <th>Slug</th>}
                  {loai === "kich-co" && <th>Tên hiển thị</th>}
                  {loai === "mau-sac" && <th>Mã HEX</th>}
                  {loai !== "thuong-hieu" && <th>Thứ tự</th>}
                  <th>Trạng thái</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {danhSachHienThi.map((item) => (
                  <tr key={item.id}>
                    <td className="min-w-[180px]">
                      <p className="font-display text-sm font-bold text-ink-strong">
                        {item[cauHinh.tenTruong]}
                      </p>
                      {loai === "kich-co" && (
                        <p className="mt-0.5 font-mono text-xs text-muted">
                          Mã: {item.ma}
                        </p>
                      )}
                      {item.moTa && (
                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                          {item.moTa}
                        </p>
                      )}
                    </td>

                    {loai === "danh-muc" && (
                      <>
                        <td className="text-sm">
                          {item.tenDanhMucCha || "Không có"}
                        </td>
                        <td className="font-mono text-xs text-muted">
                          {item.slug}
                        </td>
                      </>
                    )}

                    {loai === "thuong-hieu" && (
                      <td className="font-mono text-xs text-muted">
                        {item.slug}
                      </td>
                    )}

                    {loai === "kich-co" && (
                      <td className="text-sm font-semibold">{item.tenHienThi}</td>
                    )}

                    {loai === "mau-sac" && (
                      <td>
                        <div className="flex items-center gap-2.5">
                          {item.maHex && (
                            <span
                              className="h-5 w-5 rounded-full border border-line-strong shadow-subtle"
                              style={{ backgroundColor: item.maHex }}
                            />
                          )}
                          <span className="font-mono text-xs font-semibold text-ink-secondary">
                            {item.maHex || "Chưa có"}
                          </span>
                        </div>
                      </td>
                    )}

                    {loai !== "thuong-hieu" && (
                      <td className="font-mono text-sm font-semibold tabular-nums">
                        {item.thuTuHienThi ?? 0}
                      </td>
                    )}

                    <td>
                      <StatusBadge
                        label={item.dangHoatDong ? "Đang hoạt động" : "Đã ngừng"}
                        tone={item.dangHoatDong ? "success" : "neutral"}
                      />
                    </td>

                    <td>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Chỉnh sửa"
                          aria-label={`Chỉnh sửa ${layTenHienThiMucCatalog(item)}`}
                          onClick={() => moFormSua(item)}
                          className="fs-tactile flex h-9 w-9 items-center justify-center rounded-control border border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                        >
                          <Pencil size={14} aria-hidden="true" />
                        </button>

                        {item.dangHoatDong && (
                          <button
                            type="button"
                            title="Ngừng hoạt động"
                            aria-label={`Ngừng hoạt động ${layTenHienThiMucCatalog(item)}`}
                            disabled={dangNgungId === item.id}
                            onClick={() => xuLyNgung(item)}
                            className="fs-tactile flex h-9 w-9 items-center justify-center rounded-control border border-danger-border bg-danger-bg text-danger hover:bg-danger hover:text-white disabled:opacity-40"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-xs leading-6 text-muted">
        Lưu ý: thao tác ngừng hoạt động giữ nguyên lịch sử dữ liệu để bảo toàn
        liên kết với các sản phẩm đã phát sinh.
      </p>

      <ConfirmModal
        isOpen={Boolean(itemCanNgung)}
        onClose={() => setItemCanNgung(null)}
        onConfirm={xacNhanNgung}
        title="Ngừng hoạt động mục này?"
        description={
          itemCanNgung
            ? `Bạn có chắc chắn muốn ngừng hoạt động "${layTenHienThiMucCatalog(itemCanNgung)}"?`
            : ""
        }
        confirmLabel="Ngừng hoạt động"
        loading={Boolean(dangNgungId)}
      />
    </div>
  );
}
