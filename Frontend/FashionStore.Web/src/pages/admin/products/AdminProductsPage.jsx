import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  RefreshCw,
  Eye,
  Pencil,
  Package,
  Sparkles,
} from "lucide-react";
import { layDanhSachSanPhamAdmin } from "../../../services/adminProductService";
import { layThongBaoLoi } from "../../../utils/apiError";
import StatusBadge from "../../../components/common/StatusBadge";
import AlertBanner from "../../../components/common/AlertBanner";
import Loading from "../../../components/common/Loading";
import Pagination from "../../../components/common/Pagination";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

const CAC_TRANG_THAI = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "nhap", label: "Bản nháp" },
  { value: "dang_ban", label: "Đang kinh doanh" },
  { value: "an", label: "Đang ẩn" },
  { value: "ngung_kinh_doanh", label: "Ngừng kinh doanh" },
];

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

export default function AdminProductsPage() {
  const [danhSachSanPham, setDanhSachSanPham] = useState([]);
  const [tuKhoa, setTuKhoa] = useState("");
  const [tuKhoaDangTim, setTuKhoaDangTim] = useState("");
  const [trangThaiLoc, setTrangThaiLoc] = useState("");
  const [trang, setTrang] = useState(1);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_products_filter"],
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (typeof p.tuKhoa === "string") {
        setTuKhoa(p.tuKhoa);
        setTuKhoaDangTim(p.tuKhoa.trim());
      }
      if (typeof p.trangThai === "string") {
        setTrangThaiLoc(p.trangThai);
      }
      setTrang(1);
      setFsDraftSummary(draft.summary || "FS đã áp dụng bộ lọc danh sách sản phẩm.");
    },
  });

  const kichThuocTrang = 10;

  useEffect(() => {
    const state = { alive: true };

    async function taiDanhSachSanPham() {
      setDangTai(true);
      setLoi("");

      try {
        const ketQua = await layDanhSachSanPhamAdmin(tuKhoaDangTim);
        if (!state.alive) return;
        setDanhSachSanPham(Array.isArray(ketQua) ? ketQua : []);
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

    taiDanhSachSanPham();
    return () => {
      state.alive = false;
    };
  }, [tuKhoaDangTim, lanTaiLai]);

  function xuLyTimKiem(event) {
    event.preventDefault();
    setTrang(1);
    setTuKhoaDangTim(tuKhoa.trim());
  }

  const danhSachSauLoc = danhSachSanPham.filter((sanPham) => {
    if (!trangThaiLoc) return true;
    return sanPham.trangThai === trangThaiLoc;
  });

  const tongSoTrang = Math.max(
    1,
    Math.ceil(danhSachSauLoc.length / kichThuocTrang),
  );
  const trangHienTai = Math.min(trang, tongSoTrang);
  const viTriBatDau = (trangHienTai - 1) * kichThuocTrang;
  const danhSachHienTai = danhSachSauLoc.slice(
    viTriBatDau,
    viTriBatDau + kichThuocTrang,
  );

  if (dangTai) {
    return (
      <div className="space-y-6">
        <div>
          <p className="eyebrow">ADMIN // PRODUCTS</p>
          <h1 className="section-heading mt-3">Quản lý sản phẩm</h1>
        </div>
        <div className="bento-card p-10">
          <Loading label="Đang tải danh sách sản phẩm..." />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div>
          <p className="eyebrow">ADMIN // PRODUCTS</p>
          <h1 className="section-heading mt-3">Quản lý sản phẩm</h1>
          <p className="mt-2 text-sm text-muted">
            Quản lý sản phẩm, biến thể SKU, hình ảnh và mô hình .glb.
          </p>
        </div>

        <Link
          to="/admin-preview/san-pham/them"
          className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-surface-dark px-5 text-xs font-bold text-white shadow-subtle hover:bg-primary-hover"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Thêm sản phẩm mới</span>
        </Link>
      </div>

      {loi && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AlertBanner variant="error" message={loi} className="flex-1" />
          <button
            type="button"
            onClick={() => setLanTaiLai((cu) => cu + 1)}
            className="fs-tactile rounded-pill border border-line-strong bg-surface px-4 py-2 text-xs font-bold text-ink hover:border-ink"
          >
            Thử lại
          </button>
        </div>
      )}

      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />

      {/* BỘ LỌC */}
      <section className="bento-card p-5 md:p-6">
        <form
          onSubmit={xuLyTimKiem}
          className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_240px_auto] md:items-end"
        >
          <div>
            <label
              htmlFor="admin-products-search"
              className="mb-1.5 block text-xs font-bold text-ink-secondary"
            >
              Tìm kiếm sản phẩm
            </label>
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              />
              <input
                id="admin-products-search"
                type="text"
                value={tuKhoa}
                onChange={(event) => setTuKhoa(event.target.value)}
                placeholder="Tên sản phẩm hoặc mã SKU..."
                className="field-control !pl-10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-products-status"
              className="mb-1.5 block text-xs font-bold text-ink-secondary"
            >
              Trạng thái kinh doanh
            </label>
            <select
              id="admin-products-status"
              value={trangThaiLoc}
              onChange={(event) => {
                setTrangThaiLoc(event.target.value);
                setTrang(1);
              }}
              className="field-control"
            >
              {CAC_TRANG_THAI.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="fs-tactile inline-flex h-10.5 flex-1 items-center justify-center gap-2 rounded-control bg-surface-dark px-5 text-xs font-bold text-white hover:bg-primary-hover"
            >
              <Search size={15} aria-hidden="true" />
              <span>Tìm kiếm</span>
            </button>

            <button
              type="button"
              title="Tải lại"
              aria-label="Tải lại danh sách sản phẩm"
              onClick={() => {
                setTuKhoa("");
                setTuKhoaDangTim("");
                setTrangThaiLoc("");
                setTrang(1);
                setLanTaiLai((cu) => cu + 1);
              }}
              className="fs-tactile flex h-10.5 w-10.5 items-center justify-center rounded-control border border-line-strong bg-surface text-ink hover:border-ink hover:bg-surface-muted"
            >
              <RefreshCw size={15} aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>

      {/* THÔNG TIN SỐ LƯỢNG */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-cobalt shadow-subtle">
            <Package size={18} aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-ink-strong">
              {danhSachSauLoc.length} sản phẩm
            </p>
            <p className="text-xs text-muted">Kết quả trong danh sách đã tải</p>
          </div>
        </div>

        <p className="font-mono text-xs text-muted tabular-nums">
          TRANG {trangHienTai}/{tongSoTrang}
        </p>
      </div>

      {/* DANH SÁCH */}
      <section className="bento-card overflow-hidden">
        {danhSachHienTai.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Package size={34} className="text-muted-light" aria-hidden="true" />
            <h2 className="mt-4 font-display text-lg font-bold text-ink-strong">
              Không tìm thấy sản phẩm
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Thử thay đổi từ khóa tìm kiếm hoặc trạng thái lọc.
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Thương hiệu</th>
                    <th>Biến thể</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {danhSachHienTai.map((sanPham) => {
                    const st = layThongTinTrangThai(sanPham.trangThai);
                    return (
                      <tr key={sanPham.id}>
                        <td className="max-w-[320px]">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-display text-sm font-bold text-ink-strong">
                              {sanPham.ten}
                            </p>
                            {sanPham.noiBat && (
                              <span className="inline-flex items-center gap-1 rounded-pill bg-[#FF5B1A] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                <Sparkles size={10} aria-hidden="true" />
                                HOT
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate font-mono text-xs text-muted">
                            {sanPham.slug}
                          </p>
                        </td>

                        <td className="text-sm font-medium">
                          {sanPham.tenDanhMuc || "Chưa phân loại"}
                        </td>

                        <td className="text-sm text-ink-secondary">
                          {sanPham.tenThuongHieu || "Không có"}
                        </td>

                        <td>
                          <p className="font-mono text-sm font-bold text-ink-strong tabular-nums">
                            {sanPham.tongSoBienThe || 0}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            {sanPham.soBienTheDangBan || 0} đang bán
                          </p>
                        </td>

                        <td>
                          <StatusBadge label={st.label} tone={st.tone} />
                        </td>

                        <td>
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/admin-preview/san-pham/${sanPham.id}`}
                              title="Chi tiết & hình ảnh"
                              aria-label={`Chi tiết ${sanPham.ten}`}
                              className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3 text-xs font-bold text-ink hover:border-ink hover:bg-surface-muted"
                            >
                              <Eye size={14} aria-hidden="true" />
                              <span>Chi tiết</span>
                            </Link>

                            <Link
                              to={`/admin-preview/san-pham/${sanPham.id}/chinh-sua`}
                              title="Chỉnh sửa"
                              aria-label={`Chỉnh sửa ${sanPham.ten}`}
                              className="fs-tactile flex h-9 w-9 items-center justify-center rounded-control border border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                            >
                              <Pencil size={14} aria-hidden="true" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE LIST */}
            <div className="divide-y divide-line lg:hidden">
              {danhSachHienTai.map((sanPham) => {
                const st = layThongTinTrangThai(sanPham.trangThai);
                return (
                  <article key={sanPham.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words font-display text-base font-bold text-ink-strong">
                          {sanPham.ten}
                        </h3>
                        <p className="mt-1 break-all font-mono text-xs text-muted">
                          {sanPham.slug}
                        </p>
                      </div>
                      <StatusBadge label={st.label} tone={st.tone} />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface-muted/70 p-3 text-xs">
                      <div>
                        <p className="text-muted">Danh mục</p>
                        <p className="mt-0.5 font-semibold text-ink">
                          {sanPham.tenDanhMuc || "Chưa phân loại"}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted">Thương hiệu</p>
                        <p className="mt-0.5 font-semibold text-ink">
                          {sanPham.tenThuongHieu || "Không có"}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted">Tổng biến thể</p>
                        <p className="mt-0.5 font-mono font-bold text-ink">
                          {sanPham.tongSoBienThe || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted">Đang bán</p>
                        <p className="mt-0.5 font-mono font-bold text-success">
                          {sanPham.soBienTheDangBan || 0}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/admin-preview/san-pham/${sanPham.id}`}
                        className="fs-tactile inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-control bg-surface-dark text-xs font-bold text-white"
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>Chi tiết & 3D</span>
                      </Link>
                      <Link
                        to={`/admin-preview/san-pham/${sanPham.id}/chinh-sua`}
                        className="fs-tactile inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-control border border-line-strong bg-surface text-xs font-bold text-ink"
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Chỉnh sửa</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {danhSachSauLoc.length > kichThuocTrang && (
        <Pagination
          trang={trangHienTai}
          tongSoTrang={tongSoTrang}
          tongSoBanGhi={danhSachSauLoc.length}
          onChangeTrang={setTrang}
        />
      )}

      <p className="text-xs leading-6 text-muted">
        Lưu ý: API quản trị trả về tối đa 100 sản phẩm mới nhất. Tìm kiếm được
        thực hiện tại backend; lọc trạng thái và phân trang hoạt động tức thì
        trên tập dữ liệu đã tải.
      </p>
    </div>
  );
}
