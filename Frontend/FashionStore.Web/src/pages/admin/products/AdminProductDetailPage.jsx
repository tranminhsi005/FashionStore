import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
  Package,
  ExternalLink,
} from "lucide-react";
import {
  layChiTietSanPhamAdmin,
  layDanhSachKichCoAdmin,
  layDanhSachMauSacAdmin,
  capNhatTrangThaiSanPhamAdmin,
  themBienTheAdmin,
  capNhatBienTheAdmin,
  ngungBienTheAdmin,
} from "../../../services/adminProductService";
import { dinhDangTienVietNam } from "../../../utils/formatCurrency";
import { layThongBaoLoi } from "../../../utils/apiError";
import AdminProductImages from "../../../components/admin/products/AdminProductImages";
import ConfirmModal from "../../../components/common/ConfirmModal";
import AlertBanner from "../../../components/common/AlertBanner";
import StatusBadge from "../../../components/common/StatusBadge";
import Loading from "../../../components/common/Loading";
import Button from "../../../components/common/Button";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

const CAC_TRANG_THAI = [
  { value: "nhap", label: "Bản nháp" },
  { value: "dang_ban", label: "Đang kinh doanh" },
  { value: "an", label: "Đang ẩn" },
  { value: "ngung_kinh_doanh", label: "Ngừng kinh doanh" },
];

function hienThiNgay(ngay) {
  if (!ngay) return "Chưa xác định";
  const giaTri = new Date(ngay);
  if (Number.isNaN(giaTri.getTime())) return "Chưa xác định";
  return giaTri.toLocaleString("vi-VN");
}

function layThongTinTrangThai(trangThai) {
  switch (trangThai) {
    case "dang_ban":
      return { label: "Đang kinh doanh", tone: "success" };
    case "an":
      return { label: "Đang ẩn", tone: "warning" };
    case "ngung_kinh_doanh":
      return { label: "Ngừng kinh doanh", tone: "danger" };
    case "nhap":
    default:
      return { label: "Bản nháp", tone: "neutral" };
  }
}

function taoBienTheMacDinh() {
  return {
    kichCoId: "",
    mauSacId: "",
    sku: "",
    giaBan: "",
    giaNiemYet: "",
    soLuongTon: "0",
  };
}

function taoFormSuaBienThe(bienThe) {
  return {
    sku: bienThe.sku || "",
    giaBan: String(bienThe.giaBan ?? ""),
    giaNiemYet: bienThe.giaNiemYet == null ? "" : String(bienThe.giaNiemYet),
    dangBan: Boolean(bienThe.dangBan),
  };
}

export default function AdminProductDetailPage() {
  const { id } = useParams();

  const [sanPham, setSanPham] = useState(null);
  const [kichCos, setKichCos] = useState([]);
  const [mauSacs, setMauSacs] = useState([]);

  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [loiThaoTac, setLoiThaoTac] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [bienTheCanNgung, setBienTheCanNgung] = useState(null);

  const [trangThaiMoi, setTrangThaiMoi] = useState("");
  const [dangCapNhatTrangThai, setDangCapNhatTrangThai] = useState(false);

  const [hienFormThemBienThe, setHienFormThemBienThe] = useState(false);
  const [formBienTheMoi, setFormBienTheMoi] = useState(taoBienTheMacDinh());
  const [dangThemBienThe, setDangThemBienThe] = useState(false);

  const [bienTheDangSuaId, setBienTheDangSuaId] = useState(null);
  const [formSuaBienThe, setFormSuaBienThe] = useState({
    sku: "",
    giaBan: "",
    giaNiemYet: "",
    dangBan: true,
  });
  const [dangLuuBienThe, setDangLuuBienThe] = useState(false);
  const [dangNgungBienTheId, setDangNgungBienTheId] = useState(null);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: [
      "admin_product_status_draft",
      "admin_variant_create_draft",
      "admin_variant_edit_draft",
    ],
    enabled: !dangTai && Boolean(sanPham),
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (draft.targetType === "admin_product_status_draft") {
        if (p.trangThaiMoi) setTrangThaiMoi(String(p.trangThaiMoi));
      } else if (draft.targetType === "admin_variant_create_draft") {
        setHienFormThemBienThe(true);
        setFormBienTheMoi((cu) => ({
          kichCoId: p.kichCoId ?? cu.kichCoId,
          mauSacId: p.mauSacId ?? cu.mauSacId,
          sku: p.sku ?? cu.sku,
          giaBan: p.giaBan ?? cu.giaBan,
          giaNiemYet: p.giaNiemYet ?? cu.giaNiemYet,
          soLuongTon: p.soLuongTon ?? cu.soLuongTon,
        }));
      } else if (draft.targetType === "admin_variant_edit_draft") {
        const listBt = sanPham?.bienThes || [];
        const targetBt = listBt.find((bt) => bt.id === p.bienTheId);
        if (!targetBt) {
          setLoiThaoTac("Không tìm thấy biến thể cần chỉnh sửa trên sản phẩm này.");
          return;
        }
        setBienTheDangSuaId(targetBt.id);
        setFormSuaBienThe({
          sku: p.sku ?? targetBt.sku ?? "",
          giaBan: p.giaBan ?? String(targetBt.giaBan ?? ""),
          giaNiemYet:
            p.giaNiemYet ??
            (targetBt.giaNiemYet == null ? "" : String(targetBt.giaNiemYet)),
          dangBan:
            typeof p.dangBan === "boolean" ? p.dangBan : Boolean(targetBt.dangBan),
        });
      }
      setFsDraftSummary(draft.summary || "FS đã mở biểu mẫu và điền sẵn thông tin nháp.");
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDuLieu() {
      setDangTai(true);
      setLoi("");
      setLoiThaoTac("");

      try {
        const ketQua = await Promise.all([
          layChiTietSanPhamAdmin(id),
          layDanhSachKichCoAdmin(),
          layDanhSachMauSacAdmin(),
        ]);

        if (!state.alive) return;

        const sanPhamHienTai = ketQua[0];
        setSanPham(sanPhamHienTai);
        setTrangThaiMoi(sanPhamHienTai?.trangThai || "");
        setKichCos(
          Array.isArray(ketQua[1])
            ? ketQua[1].filter((item) => item.dangHoatDong === true)
            : [],
        );
        setMauSacs(
          Array.isArray(ketQua[2])
            ? ketQua[2].filter((item) => item.dangHoatDong === true)
            : [],
        );
      } catch (error) {
        if (state.alive) {
          setLoi(layThongBaoLoi(error));
          setSanPham(null);
        }
      } finally {
        if (state.alive) {
          setDangTai(false);
        }
      }
    }

    taiDuLieu();
    return () => {
      state.alive = false;
    };
  }, [id, lanTaiLai]);

  function taiLaiThongTin() {
    setLanTaiLai((cu) => cu + 1);
  }

  async function xuLyCapNhatTrangThai(event) {
    event.preventDefault();
    if (dangCapNhatTrangThai) return;
    if (!trangThaiMoi) {
      setLoiThaoTac("Vui lòng chọn trạng thái sản phẩm.");
      return;
    }

    setLoiThaoTac("");
    setThongBao("");
    setDangCapNhatTrangThai(true);

    try {
      await capNhatTrangThaiSanPhamAdmin(id, trangThaiMoi);
      setThongBao("Cập nhật trạng thái sản phẩm thành công.");
      taiLaiThongTin();
    } catch (error) {
      setLoiThaoTac(layThongBaoLoi(error));
    } finally {
      setDangCapNhatTrangThai(false);
    }
  }

  function capNhatFormBienTheMoi(tenTruong, giaTri) {
    setFormBienTheMoi((cu) => ({ ...cu, [tenTruong]: giaTri }));
  }

  async function xuLyThemBienThe(event) {
    event.preventDefault();
    if (dangThemBienThe) return;

    const sku = formBienTheMoi.sku.trim();
    const giaBan = Number(formBienTheMoi.giaBan);
    const giaNiemYet =
      formBienTheMoi.giaNiemYet === ""
        ? null
        : Number(formBienTheMoi.giaNiemYet);
    const soLuongTon = Number(formBienTheMoi.soLuongTon);

    if (!sku || sku.length > 100) {
      setLoiThaoTac("SKU phải có từ 1 đến 100 ký tự.");
      return;
    }
    if (!Number.isFinite(giaBan) || giaBan < 0) {
      setLoiThaoTac("Giá bán không hợp lệ.");
      return;
    }
    if (
      giaNiemYet !== null &&
      (!Number.isFinite(giaNiemYet) || giaNiemYet < giaBan)
    ) {
      setLoiThaoTac("Giá niêm yết phải lớn hơn hoặc bằng giá bán.");
      return;
    }
    if (!Number.isInteger(soLuongTon) || soLuongTon < 0) {
      setLoiThaoTac("Số lượng tồn phải là số nguyên không âm.");
      return;
    }

    setLoiThaoTac("");
    setThongBao("");
    setDangThemBienThe(true);

    try {
      await themBienTheAdmin(id, {
        kichCoId: formBienTheMoi.kichCoId || null,
        mauSacId: formBienTheMoi.mauSacId || null,
        sku,
        giaBan,
        giaNiemYet,
        soLuongTon,
      });

      setThongBao("Thêm biến thể thành công.");
      setFormBienTheMoi(taoBienTheMacDinh());
      setHienFormThemBienThe(false);
      taiLaiThongTin();
    } catch (error) {
      setLoiThaoTac(layThongBaoLoi(error));
    } finally {
      setDangThemBienThe(false);
    }
  }

  function moFormSuaBienThe(bienThe) {
    setLoiThaoTac("");
    setThongBao("");
    setBienTheDangSuaId(bienThe.id);
    setFormSuaBienThe(taoFormSuaBienThe(bienThe));
  }

  function dongFormSuaBienThe() {
    setBienTheDangSuaId(null);
    setFormSuaBienThe({
      sku: "",
      giaBan: "",
      giaNiemYet: "",
      dangBan: true,
    });
  }

  function capNhatFormSuaBienThe(tenTruong, giaTri) {
    setFormSuaBienThe((cu) => ({ ...cu, [tenTruong]: giaTri }));
  }

  async function xuLyLuuBienThe(event) {
    event.preventDefault();
    if (dangLuuBienThe || !bienTheDangSuaId) return;

    const sku = formSuaBienThe.sku.trim();
    const giaBan = Number(formSuaBienThe.giaBan);
    const giaNiemYet =
      formSuaBienThe.giaNiemYet === ""
        ? null
        : Number(formSuaBienThe.giaNiemYet);

    if (!sku || sku.length > 100) {
      setLoiThaoTac("SKU phải có từ 1 đến 100 ký tự.");
      return;
    }
    if (!Number.isFinite(giaBan) || giaBan < 0) {
      setLoiThaoTac("Giá bán không hợp lệ.");
      return;
    }
    if (
      giaNiemYet !== null &&
      (!Number.isFinite(giaNiemYet) || giaNiemYet < giaBan)
    ) {
      setLoiThaoTac("Giá niêm yết phải lớn hơn hoặc bằng giá bán.");
      return;
    }

    setLoiThaoTac("");
    setThongBao("");
    setDangLuuBienThe(true);

    try {
      await capNhatBienTheAdmin(bienTheDangSuaId, {
        sku,
        giaBan,
        giaNiemYet,
        dangBan: formSuaBienThe.dangBan,
      });

      setThongBao("Cập nhật biến thể thành công.");
      dongFormSuaBienThe();
      taiLaiThongTin();
    } catch (error) {
      setLoiThaoTac(layThongBaoLoi(error));
    } finally {
      setDangLuuBienThe(false);
    }
  }

  function xuLyNgungBienThe(bienThe) {
    if (dangNgungBienTheId) return;
    setBienTheCanNgung(bienThe);
  }

  async function xacNhanNgungBienThe() {
    if (!bienTheCanNgung || dangNgungBienTheId) return;

    const bienThe = bienTheCanNgung;
    setLoiThaoTac("");
    setThongBao("");
    setDangNgungBienTheId(bienThe.id);

    try {
      await ngungBienTheAdmin(bienThe.id);
      setBienTheCanNgung(null);
      setThongBao(`Đã ngừng kinh doanh biến thể ${bienThe.sku}.`);
      taiLaiThongTin();
    } catch (error) {
      setLoiThaoTac(layThongBaoLoi(error));
    } finally {
      setDangNgungBienTheId(null);
    }
  }

  if (dangTai) {
    return (
      <div className="bento-card p-10">
        <Loading label="Đang tải chi tiết sản phẩm..." />
      </div>
    );
  }

  if (loi || !sanPham) {
    return (
      <div className="bento-card space-y-4 p-7">
        <AlertBanner
          variant="error"
          message={loi || "Không thể tải thông tin sản phẩm."}
        />
        <Link
          to="/admin-preview/san-pham"
          className="fs-tactile inline-flex h-10 items-center gap-2 rounded-pill bg-surface-dark px-5 text-xs font-bold text-white"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Quay lại danh sách</span>
        </Link>
      </div>
    );
  }

  const bienThes = sanPham.bienThes || [];
  const soBienTheDangBan = bienThes.filter((item) => item.dangBan).length;
  const coTheNgungBienTheCuoiCung =
    sanPham.trangThai === "dang_ban" && soBienTheDangBan <= 1;
  const st = layThongTinTrangThai(sanPham.trangThai);

  return (
    <div className="space-y-7">
      <Link
        to="/admin-preview/san-pham"
        className="inline-flex items-center gap-2 text-xs font-bold text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Quay lại danh sách sản phẩm</span>
      </Link>

      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-5 border-b border-line pb-6">
        <div className="min-w-0">
          <p className="eyebrow">ADMIN // PRODUCT STUDIO</p>
          <h1 className="section-heading mt-3 break-words">{sanPham.ten}</h1>
          <p className="mt-2 break-all font-mono text-xs text-muted">
            SLUG: {sanPham.slug}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {sanPham.trangThai === "dang_ban" && sanPham.slug && (
            <Link
              to={`/san-pham/${sanPham.slug}`}
              className="fs-tactile inline-flex h-10.5 items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-4 text-xs font-bold text-ink hover:border-ink hover:bg-surface-muted"
            >
              <span>Xem trên cửa hàng</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>
          )}
          <Link
            to={`/admin-preview/san-pham/${id}/chinh-sua`}
            className="fs-tactile inline-flex h-10.5 items-center gap-2 rounded-pill bg-surface-dark px-5 text-xs font-bold text-white hover:bg-primary-hover"
          >
            <Pencil size={14} aria-hidden="true" />
            <span>Chỉnh sửa thông tin</span>
          </Link>
        </div>
      </div>

      {loiThaoTac && (
        <AlertBanner
          variant="error"
          message={loiThaoTac}
          onClose={() => setLoiThaoTac("")}
        />
      )}
      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />
      {thongBao && (
        <AlertBanner
          variant="success"
          message={thongBao}
          onClose={() => setThongBao("")}
        />
      )}

      {/* THÔNG TIN SẢN PHẨM */}
      <section className="bento-card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-ink-strong">
              Thông tin sản phẩm
            </h2>
            <p className="mt-1 text-xs text-muted">
              Thông tin chung và trạng thái kinh doanh hiện tại.
            </p>
          </div>
          <StatusBadge label={st.label} tone={st.tone} />
        </div>

        <div className="grid grid-cols-1 gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-line bg-surface-muted/60 p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Danh mục
            </p>
            <p className="mt-1.5 text-sm font-bold text-ink">
              {sanPham.tenDanhMuc || "Chưa phân loại"}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface-muted/60 p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Thương hiệu
            </p>
            <p className="mt-1.5 text-sm font-bold text-ink">
              {sanPham.tenThuongHieu || "Không có"}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface-muted/60 p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Chất liệu / Đối tượng
            </p>
            <p className="mt-1.5 text-sm font-bold text-ink">
              {sanPham.chatLieu || "Chưa cập nhật"} ·{" "}
              {sanPham.doiTuong || "Unisex"}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface-muted/60 p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Biến thể & Nổi bật
            </p>
            <p className="mt-1.5 font-mono text-sm font-bold text-ink">
              {sanPham.soBienTheDangBan}/{sanPham.tongSoBienThe} bán ·{" "}
              {sanPham.noiBat ? "HOT DROP" : "Thường"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-6 font-mono text-xs text-muted">
          <span>Tạo: {hienThiNgay(sanPham.ngayTao)}</span>
          <span>Cập nhật: {hienThiNgay(sanPham.ngayCapNhat)}</span>
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            Mô tả thiết kế
          </p>
          <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-ink-secondary">
            {sanPham.moTa || "Chưa có mô tả sản phẩm."}
          </p>
        </div>
      </section>

      {/* QUẢN LÝ HÌNH ẢNH & 3D GLB */}
      <AdminProductImages sanPhamId={id} />

      {/* CẬP NHẬT TRẠNG THÁI */}
      <section className="bento-card p-6 md:p-8">
        <h2 className="font-display text-xl font-bold text-ink-strong">
          Trạng thái kinh doanh
        </h2>
        <p className="mt-1.5 text-xs leading-6 text-muted">
          Sản phẩm mới mặc định ở trạng thái bản nháp. Chỉ chuyển sang đang kinh
          doanh khi đã có ít nhất một biến thể đang bán.
        </p>

        <form
          onSubmit={xuLyCapNhatTrangThai}
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <select
            value={trangThaiMoi}
            onChange={(event) => setTrangThaiMoi(event.target.value)}
            className="field-control sm:max-w-xs"
          >
            {CAC_TRANG_THAI.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <Button
            type="submit"
            variant="primary"
            disabled={
              dangCapNhatTrangThai || trangThaiMoi === sanPham.trangThai
            }
            loading={dangCapNhatTrangThai}
            className="!rounded-pill"
          >
            <Save size={15} aria-hidden="true" />
            <span>
              {dangCapNhatTrangThai ? "Đang cập nhật..." : "Lưu trạng thái"}
            </span>
          </Button>
        </form>
      </section>

      {/* DANH SÁCH BIẾN THỂ */}
      <section className="bento-card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-ink-strong">
              Biến thể sản phẩm ({bienThes.length})
            </h2>
            <p className="mt-1 text-xs text-muted">
              Quản lý SKU, giá bán và trạng thái từng biến thể.
            </p>
          </div>

          {sanPham.trangThai !== "ngung_kinh_doanh" && (
            <Button
              type="button"
              variant={hienFormThemBienThe ? "outline" : "primary"}
              size="small"
              onClick={() => {
                setHienFormThemBienThe(!hienFormThemBienThe);
                setLoiThaoTac("");
              }}
              className="!rounded-pill"
            >
              {hienFormThemBienThe ? (
                <X size={15} aria-hidden="true" />
              ) : (
                <Plus size={15} aria-hidden="true" />
              )}
              <span>{hienFormThemBienThe ? "Đóng form" : "Thêm biến thể"}</span>
            </Button>
          )}
        </div>

        {hienFormThemBienThe && (
          <form
            onSubmit={xuLyThemBienThe}
            className="mt-6 rounded-2xl border-2 border-dashed border-line-strong bg-surface-muted/60 p-5"
          >
            <h3 className="font-display text-base font-bold text-ink-strong">
              Thêm biến thể mới
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                  Kích cỡ
                </label>
                <select
                  value={formBienTheMoi.kichCoId}
                  onChange={(event) =>
                    capNhatFormBienTheMoi("kichCoId", event.target.value)
                  }
                  className="field-control"
                >
                  <option value="">Không chọn</option>
                  {kichCos.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.tenHienThi}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                  Màu sắc
                </label>
                <select
                  value={formBienTheMoi.mauSacId}
                  onChange={(event) =>
                    capNhatFormBienTheMoi("mauSacId", event.target.value)
                  }
                  className="field-control"
                >
                  <option value="">Không chọn</option>
                  {mauSacs.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.ten}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                  SKU <span className="text-danger">*</span>
                </label>
                <input
                  required
                  maxLength={100}
                  value={formBienTheMoi.sku}
                  onChange={(event) =>
                    capNhatFormBienTheMoi("sku", event.target.value)
                  }
                  placeholder="VD: AT-TRANG-M"
                  className="field-control font-mono"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                  Giá bán (VNĐ) <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  value={formBienTheMoi.giaBan}
                  onChange={(event) =>
                    capNhatFormBienTheMoi("giaBan", event.target.value)
                  }
                  className="field-control font-mono"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                  Giá niêm yết (VNĐ)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={formBienTheMoi.giaNiemYet}
                  onChange={(event) =>
                    capNhatFormBienTheMoi("giaNiemYet", event.target.value)
                  }
                  className="field-control font-mono"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                  Tồn kho ban đầu <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={formBienTheMoi.soLuongTon}
                  onChange={(event) =>
                    capNhatFormBienTheMoi("soLuongTon", event.target.value)
                  }
                  className="field-control font-mono"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button
                type="submit"
                variant="primary"
                size="small"
                loading={dangThemBienThe}
              >
                {dangThemBienThe ? "Đang thêm..." : "Lưu biến thể"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="small"
                disabled={dangThemBienThe}
                onClick={() => {
                  setHienFormThemBienThe(false);
                  setFormBienTheMoi(taoBienTheMacDinh());
                }}
              >
                Hủy
              </Button>
            </div>
          </form>
        )}

        <div className="mt-6 space-y-4">
          {bienThes.length === 0 && (
            <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-line text-center">
              <Package size={28} className="text-muted-light" aria-hidden="true" />
              <p className="mt-3 text-sm text-muted">
                Sản phẩm chưa có biến thể.
              </p>
            </div>
          )}

          {bienThes.map((bienThe) => {
            const dangSua = bienTheDangSuaId === bienThe.id;
            const dangNgung = dangNgungBienTheId === bienThe.id;
            const coTheNgungBienThe =
              bienThe.dangBan && !coTheNgungBienTheCuoiCung;

            return (
              <article
                key={bienThe.id}
                className="rounded-2xl border border-line bg-surface p-5 shadow-subtle"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="break-all font-mono text-sm font-bold text-ink-strong">
                      SKU: {bienThe.sku}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span className="rounded-pill bg-surface-muted px-2.5 py-0.5 font-semibold text-ink">
                        Size: {bienThe.tenKichCo || "Không có"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-muted px-2.5 py-0.5 font-semibold text-ink">
                        {bienThe.maHex && (
                          <span
                            className="h-3 w-3 rounded-full border border-line-strong"
                            style={{ backgroundColor: bienThe.maHex }}
                            aria-hidden="true"
                          />
                        )}
                        <span>Màu: {bienThe.tenMauSac || "Không có"}</span>
                      </span>
                    </div>
                  </div>

                  <StatusBadge
                    label={
                      bienThe.dangBan ? "Đang kinh doanh" : "Ngừng kinh doanh"
                    }
                    tone={bienThe.dangBan ? "success" : "neutral"}
                  />
                </div>

                {!dangSua && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-muted">Giá bán</p>
                      <p className="mt-1 font-mono text-sm font-bold text-ink-strong">
                        {dinhDangTienVietNam(bienThe.giaBan)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Giá niêm yết</p>
                      <p className="mt-1 font-mono text-sm font-medium text-ink-secondary">
                        {bienThe.giaNiemYet == null
                          ? "Không có"
                          : dinhDangTienVietNam(bienThe.giaNiemYet)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Số lượng tồn</p>
                      <p className="mt-1 font-mono text-sm font-bold text-ink-strong">
                        {bienThe.soLuongTon}
                      </p>
                    </div>
                  </div>
                )}

                {dangSua && (
                  <form
                    onSubmit={xuLyLuuBienThe}
                    className="mt-5 border-t border-line pt-5"
                  >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                          SKU <span className="text-danger">*</span>
                        </label>
                        <input
                          required
                          maxLength={100}
                          value={formSuaBienThe.sku}
                          onChange={(event) =>
                            capNhatFormSuaBienThe("sku", event.target.value)
                          }
                          className="field-control font-mono"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                          Giá bán (VNĐ) <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="1000"
                          value={formSuaBienThe.giaBan}
                          onChange={(event) =>
                            capNhatFormSuaBienThe("giaBan", event.target.value)
                          }
                          className="field-control font-mono"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                          Giá niêm yết (VNĐ)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1000"
                          value={formSuaBienThe.giaNiemYet}
                          onChange={(event) =>
                            capNhatFormSuaBienThe(
                              "giaNiemYet",
                              event.target.value,
                            )
                          }
                          className="field-control font-mono"
                        />
                      </div>

                      <div className="flex items-center pt-5">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
                          <input
                            type="checkbox"
                            checked={formSuaBienThe.dangBan}
                            onChange={(event) =>
                              capNhatFormSuaBienThe(
                                "dangBan",
                                event.target.checked,
                              )
                            }
                            className="h-4 w-4 accent-ink"
                          />
                          <span>Đang kinh doanh</span>
                        </label>
                      </div>
                    </div>

                    <p className="mt-4 rounded-xl bg-surface-muted p-3 text-xs text-muted">
                      Kích cỡ, màu sắc và số lượng tồn được quản lý riêng trong
                      phân hệ Tồn kho.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <Button
                        type="submit"
                        variant="primary"
                        size="small"
                        loading={dangLuuBienThe}
                      >
                        <Save size={14} aria-hidden="true" />
                        <span>
                          {dangLuuBienThe ? "Đang lưu..." : "Lưu biến thể"}
                        </span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="small"
                        disabled={dangLuuBienThe}
                        onClick={dongFormSuaBienThe}
                      >
                        <X size={14} aria-hidden="true" />
                        <span>Hủy chỉnh sửa</span>
                      </Button>
                    </div>
                  </form>
                )}

                {!dangSua && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="small"
                      onClick={() => moFormSuaBienThe(bienThe)}
                    >
                      <Pencil size={13} aria-hidden="true" />
                      <span>Chỉnh sửa</span>
                    </Button>

                    {bienThe.dangBan && (
                      <Button
                        type="button"
                        variant="danger"
                        size="small"
                        disabled={!coTheNgungBienThe || dangNgung}
                        title={
                          coTheNgungBienThe
                            ? "Ngừng kinh doanh biến thể"
                            : "Không thể ngừng biến thể cuối cùng của sản phẩm đang kinh doanh"
                        }
                        onClick={() => xuLyNgungBienThe(bienThe)}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                        <span>
                          {dangNgung ? "Đang xử lý..." : "Ngừng kinh doanh"}
                        </span>
                      </Button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {coTheNgungBienTheCuoiCung && (
          <p className="mt-5 rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning">
            Sản phẩm đang kinh doanh và chỉ còn một biến thể đang bán. Hãy
            chuyển sản phẩm sang trạng thái ẩn hoặc bản nháp trước khi ngừng
            biến thể cuối cùng.
          </p>
        )}
      </section>

      <ConfirmModal
        isOpen={Boolean(bienTheCanNgung)}
        onClose={() => setBienTheCanNgung(null)}
        onConfirm={xacNhanNgungBienThe}
        title="Ngừng kinh doanh biến thể?"
        description={
          bienTheCanNgung
            ? `Bạn có chắc chắn muốn ngừng kinh doanh biến thể ${bienTheCanNgung.sku}?`
            : ""
        }
        confirmLabel="Ngừng kinh doanh"
        loading={Boolean(dangNgungBienTheId)}
      />
    </div>
  );
}
