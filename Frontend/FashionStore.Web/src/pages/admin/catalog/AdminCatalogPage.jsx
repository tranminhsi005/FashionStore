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
import ConfirmModal from "../../../components/common/ConfirmModal";
import AlertBanner from "../../../components/common/AlertBanner";
import StatusBadge from "../../../components/common/StatusBadge";
import Loading from "../../../components/common/Loading";
import Button from "../../../components/common/Button";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

const CAU_HINH = {
  "danh-muc": {
    tieuDe: "Quản lý danh mục",
    moTa: "Quản lý cấu trúc danh mục và danh mục cha của sản phẩm.",
    tenTruong: "ten",
    formMacDinh: {
      ten: "",
      danhMucChaId: "",
      moTa: "",
      thuTuHienThi: "0",
    },
    truong: [
      {
        name: "ten",
        label: "Tên danh mục",
        type: "text",
        required: true,
        maxLength: 150,
        placeholder: "Ví dụ: Áo thun Streetwear",
      },
      {
        name: "danhMucChaId",
        label: "Danh mục cha",
        type: "parentCategory",
      },
      {
        name: "moTa",
        label: "Mô tả",
        type: "textarea",
      },
      {
        name: "thuTuHienThi",
        label: "Thứ tự hiển thị",
        type: "number",
      },
    ],
  },
  "thuong-hieu": {
    tieuDe: "Quản lý thương hiệu",
    moTa: "Quản lý các thương hiệu thời trang xuất hiện trên cửa hàng.",
    tenTruong: "ten",
    formMacDinh: {
      ten: "",
      moTa: "",
    },
    truong: [
      {
        name: "ten",
        label: "Tên thương hiệu",
        type: "text",
        required: true,
        minLength: 2,
        maxLength: 150,
        placeholder: "Ví dụ: FashionStore",
      },
      {
        name: "moTa",
        label: "Mô tả",
        type: "textarea",
      },
    ],
  },
  "kich-co": {
    tieuDe: "Quản lý kích cỡ",
    moTa: "Quản lý bảng mã kích cỡ và thứ tự hiển thị.",
    tenTruong: "tenHienThi",
    formMacDinh: {
      ma: "",
      tenHienThi: "",
      thuTuHienThi: "0",
    },
    truong: [
      {
        name: "ma",
        label: "Mã kích cỡ",
        type: "text",
        required: true,
        maxLength: 30,
        placeholder: "Ví dụ: M, L, XL",
      },
      {
        name: "tenHienThi",
        label: "Tên hiển thị",
        type: "text",
        required: true,
        maxLength: 50,
        placeholder: "Ví dụ: Size M",
      },
      {
        name: "thuTuHienThi",
        label: "Thứ tự hiển thị",
        type: "number",
      },
    ],
  },
  "mau-sac": {
    tieuDe: "Quản lý màu sắc",
    moTa: "Quản lý tên màu và mã màu HEX hiển thị trên bộ chọn biến thể.",
    tenTruong: "ten",
    formMacDinh: {
      ten: "",
      maHex: "#0F1115",
      thuTuHienThi: "0",
    },
    truong: [
      {
        name: "ten",
        label: "Tên màu sắc",
        type: "text",
        required: true,
        maxLength: 80,
        placeholder: "Ví dụ: Obsidian Black",
      },
      {
        name: "maHex",
        label: "Mã HEX",
        type: "colorText",
        placeholder: "#0F1115",
      },
      {
        name: "thuTuHienThi",
        label: "Thứ tự hiển thị",
        type: "number",
      },
    ],
  },
};

function layTenLoai(loai) {
  return CAU_HINH[loai]?.tieuDe || "Quản lý dữ liệu";
}

export default function AdminCatalogPage({ loai }) {
  const cauHinh = CAU_HINH[loai];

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
        const base = {};
        cauHinh.truong.forEach((truong) => {
          base[truong.name] = targetItem[truong.name] ?? "";
        });
        if (loai === "danh-muc") {
          base.danhMucChaId = targetItem.danhMucChaId || "";
        }
        setDangSuaId(targetItem.id);
        setForm({
          ...cauHinh.formMacDinh,
          ...base,
          ...(p.ten != null ? { ten: p.ten } : {}),
          ...(p.danhMucChaId != null ? { danhMucChaId: p.danhMucChaId } : {}),
          ...(p.moTa != null ? { moTa: p.moTa } : {}),
          ...(p.ma != null ? { ma: p.ma } : {}),
          ...(p.tenHienThi != null ? { tenHienThi: p.tenHienThi } : {}),
          ...(p.maHex != null ? { maHex: p.maHex } : {}),
          ...(p.thuTuHienThi != null ? { thuTuHienThi: String(p.thuTuHienThi) } : {}),
        });
      } else {
        setDangSuaId(null);
        setForm({
          ...cauHinh.formMacDinh,
          ...(p.ten != null ? { ten: p.ten } : {}),
          ...(p.danhMucChaId != null ? { danhMucChaId: p.danhMucChaId } : {}),
          ...(p.moTa != null ? { moTa: p.moTa } : {}),
          ...(p.ma != null ? { ma: p.ma } : {}),
          ...(p.tenHienThi != null ? { tenHienThi: p.tenHienThi } : {}),
          ...(p.maHex != null ? { maHex: p.maHex } : {}),
          ...(p.thuTuHienThi != null ? { thuTuHienThi: String(p.thuTuHienThi) } : {}),
        });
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
    const formMoi = {};
    cauHinh.truong.forEach((truong) => {
      formMoi[truong.name] = item[truong.name] ?? "";
    });
    if (loai === "danh-muc") {
      formMoi.danhMucChaId = item.danhMucChaId || "";
    }
    setForm({ ...cauHinh.formMacDinh, ...formMoi });
    setDangSuaId(item.id);
    setLoi("");
    setThongBao("");
    setHienForm(true);
  }

  function capNhatForm(tenTruong, giaTri) {
    setForm((cu) => ({ ...cu, [tenTruong]: giaTri }));
  }

  function kiemTraForm() {
    for (const truong of cauHinh.truong) {
      const giaTri = form[truong.name];
      if (truong.required && !String(giaTri ?? "").trim()) {
        return `${truong.label} không được để trống.`;
      }
      if (
        truong.minLength &&
        String(giaTri ?? "").trim().length < truong.minLength
      ) {
        return `${truong.label} phải có ít nhất ${truong.minLength} ký tự.`;
      }
      if (truong.maxLength && String(giaTri ?? "").length > truong.maxLength) {
        return `${truong.label} không được vượt quá ${truong.maxLength} ký tự.`;
      }
    }

    if (loai === "kich-co") {
      const ma = form.ma.trim();
      if (!/^[a-zA-Z0-9_-]+$/.test(ma)) {
        return "Mã kích cỡ chỉ được chứa chữ, số, dấu gạch ngang và gạch dưới.";
      }
    }

    if (loai === "mau-sac") {
      const maHex = form.maHex.trim();
      if (maHex && !/^#[0-9a-fA-F]{6}$/.test(maHex)) {
        return "Mã HEX phải có định dạng #RRGGBB.";
      }
    }

    if (
      "thuTuHienThi" in form &&
      (!Number.isInteger(Number(form.thuTuHienThi)) ||
        Number(form.thuTuHienThi) < 0)
    ) {
      return "Thứ tự hiển thị phải là số nguyên không âm.";
    }

    if (loai === "danh-muc" && dangSuaId && form.danhMucChaId === dangSuaId) {
      return "Danh mục không thể là cha của chính nó.";
    }

    return "";
  }

  function taoPayload() {
    if (loai === "danh-muc") {
      return {
        ten: form.ten.trim(),
        danhMucChaId: form.danhMucChaId || null,
        moTa: form.moTa.trim() || null,
        thuTuHienThi: Number(form.thuTuHienThi),
      };
    }
    if (loai === "thuong-hieu") {
      return {
        ten: form.ten.trim(),
        moTa: form.moTa.trim() || null,
      };
    }
    if (loai === "kich-co") {
      return {
        ma: form.ma.trim().toUpperCase(),
        tenHienThi: form.tenHienThi.trim(),
        thuTuHienThi: Number(form.thuTuHienThi),
      };
    }
    if (loai === "mau-sac") {
      return {
        ten: form.ten.trim(),
        maHex: form.maHex.trim() ? form.maHex.trim().toUpperCase() : null,
        thuTuHienThi: Number(form.thuTuHienThi),
      };
    }
    return {};
  }

  async function xuLyLuu(event) {
    event.preventDefault();
    if (dangLuu) return;

    setLoi("");
    setThongBao("");
    const thongBaoLoi = kiemTraForm();
    if (thongBaoLoi) {
      setLoi(thongBaoLoi);
      return;
    }

    setDangLuu(true);
    try {
      const payload = taoPayload();
      if (dangSuaId) {
        await capNhatCatalogAdmin(loai, dangSuaId, payload);
        setThongBao(`Cập nhật ${layTenLoai(loai).toLowerCase()} thành công.`);
      } else {
        await taoCatalogAdmin(loai, payload);
        setThongBao(`Tạo ${layTenLoai(loai).toLowerCase()} thành công.`);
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
    const ten = item.ten || item.tenHienThi || item.ma;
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

  const danhSachHienThi = danhSach.filter((item) => {
    const tuKhoaChuan = tuKhoa.trim().toLowerCase();
    if (!tuKhoaChuan) return true;
    const noiDung = [item.ten, item.tenHienThi, item.ma, item.slug, item.maHex]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return noiDung.includes(tuKhoaChuan);
  });

  function renderTruong(truong) {
    const giaTri = form[truong.name] ?? "";

    if (truong.type === "parentCategory") {
      const cacDanhMucCha = danhSach.filter(
        (item) => item.dangHoatDong && item.id !== dangSuaId,
      );
      return (
        <div key={truong.name}>
          <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
            {truong.label}
          </label>
          <select
            value={giaTri}
            onChange={(event) => capNhatForm(truong.name, event.target.value)}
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
        <div key={truong.name} className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
            {truong.label}
          </label>
          <textarea
            rows={4}
            value={giaTri}
            onChange={(event) => capNhatForm(truong.name, event.target.value)}
            placeholder={`Nhập ${truong.label.toLowerCase()}...`}
            disabled={dangLuu}
            className="field-control resize-y"
          />
        </div>
      );
    }

    if (truong.type === "number") {
      return (
        <div key={truong.name}>
          <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
            {truong.label}
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={giaTri}
            onChange={(event) => capNhatForm(truong.name, event.target.value)}
            disabled={dangLuu}
            className="field-control font-mono"
          />
        </div>
      );
    }

    if (truong.type === "colorText") {
      const hexHopLe = /^#[0-9a-fA-F]{6}$/.test(String(giaTri).trim())
        ? String(giaTri).trim()
        : "#0F1115";

      return (
        <div key={truong.name}>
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
                capNhatForm(truong.name, event.target.value.toUpperCase())
              }
              className="h-11 w-14 shrink-0 cursor-pointer rounded-control border border-line-strong bg-surface p-1 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <input
              id={`catalog-${truong.name}`}
              type="text"
              required={Boolean(truong.required)}
              maxLength={7}
              value={giaTri}
              onChange={(event) => capNhatForm(truong.name, event.target.value)}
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
      <div key={truong.name}>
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
          onChange={(event) => capNhatForm(truong.name, event.target.value)}
          placeholder={truong.placeholder || ""}
          disabled={dangLuu}
          className="field-control"
        />
      </div>
    );
  }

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
              {cauHinh.truong.map(renderTruong)}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                type="submit"
                variant="primary"
                loading={dangLuu}
                className="!rounded-pill"
              >
                <Save size={15} aria-hidden="true" />
                <span>
                  {dangLuu
                    ? "Đang lưu..."
                    : dangSuaId
                      ? "Lưu thay đổi"
                      : "Tạo mới"}
                </span>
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
                          aria-label={`Chỉnh sửa ${item.ten || item.tenHienThi || item.ma}`}
                          onClick={() => moFormSua(item)}
                          className="fs-tactile flex h-9 w-9 items-center justify-center rounded-control border border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                        >
                          <Pencil size={14} aria-hidden="true" />
                        </button>

                        {item.dangHoatDong && (
                          <button
                            type="button"
                            title="Ngừng hoạt động"
                            aria-label={`Ngừng hoạt động ${item.ten || item.tenHienThi || item.ma}`}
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
            ? `Bạn có chắc chắn muốn ngừng hoạt động "${itemCanNgung.ten || itemCanNgung.tenHienThi || itemCanNgung.ma}"?`
            : ""
        }
        confirmLabel="Ngừng hoạt động"
        loading={Boolean(dangNgungId)}
      />
    </div>
  );
}
