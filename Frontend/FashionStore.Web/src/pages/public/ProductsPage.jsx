import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import {
  Box,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  X,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import ProductCard from "../../components/products/ProductCard";
import ProductCarousel3D from "../../components/products/ProductCarousel3D";
import AlertBanner from "../../components/common/AlertBanner";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/common/Button";
import Skeleton from "../../components/common/Skeleton";
import {
  layDanhSachSanPham,
  layDanhSachDanhMuc,
  layDanhSachThuongHieu,
  layDanhSachKichCo,
  layDanhSachMauSac,
} from "../../services/productService";
import { layThongBaoLoi } from "../../utils/apiError";
import FsDraftBanner from "../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../hooks/useAiAgent";
import {
  getProductsSnapshot,
  saveProductsSnapshot,
} from "../../utils/scrollMemory";

export default function ProductsPage() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [searchParams, setSearchParams] = useSearchParams();
  const chiCo3D = searchParams.get("coMoHinh3D") === "true";
  const routeKey = `${location.pathname}${location.search}`;

  const [initialSnapshot] = useState(() =>
    navigationType === "POP" ? getProductsSnapshot(routeKey) : null,
  );
  const restoredQuerySigRef = useRef(
    initialSnapshot?.sanPhams?.length > 0
      ? JSON.stringify({
          boLoc: initialSnapshot.boLoc,
          chiCo3D: Boolean(initialSnapshot.chiCo3D),
          trang: initialSnapshot.trang,
          taiLai: 0,
        })
      : null,
  );

  const [sanPhams, setSanPhams] = useState(
    () => initialSnapshot?.sanPhams || [],
  );
  const [danhMucs, setDanhMucs] = useState([]);
  const [thuongHieus, setThuongHieus] = useState([]);
  const [kichCos, setKichCos] = useState([]);
  const [mauSacs, setMauSacs] = useState([]);

  const [dangTai, setDangTai] = useState(
    () => !(initialSnapshot?.sanPhams?.length > 0),
  );
  const [loi, setLoi] = useState("");
  const [trang, setTrang] = useState(() => initialSnapshot?.trang || 1);
  const [tongSoTrang, setTongSoTrang] = useState(
    () => initialSnapshot?.tongSoTrang || 0,
  );
  const [tongSoSanPham, setTongSoSanPham] = useState(
    () => initialSnapshot?.tongSoSanPham || 0,
  );
  const [taiLai, setTaiLai] = useState(0);

  const [moBoLocMobile, setMoBoLocMobile] = useState(false);
  const [cheDoHienThi, setCheDoHienThi] = useState(
    () => initialSnapshot?.cheDoHienThi || "grid",
  );
  const [tuKhoaNhap, setTuKhoaNhap] = useState(
    () => initialSnapshot?.tuKhoaNhap || "",
  );

  const [boLoc, setBoLoc] = useState(
    () =>
      initialSnapshot?.boLoc || {
        tuKhoa: "",
        danhMucId: "",
        thuongHieuId: "",
        kichCoId: "",
        mauSacId: "",
        giaTu: "",
        giaDen: "",
        sapXep: "moi-nhat",
      },
  );

  const [giaTuNhap, setGiaTuNhap] = useState(
    () => initialSnapshot?.giaTuNhap || "",
  );
  const [giaDenNhap, setGiaDenNhap] = useState(
    () => initialSnapshot?.giaDenNhap || "",
  );
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "storefront",
    targetTypes: ["storefront_products_filter"],
    onDraft: (draft) => {
      const p = draft.payload || {};
      const nextTuKhoa = p.tuKhoa != null ? String(p.tuKhoa) : "";
      const nextGiaTu = p.giaTu != null ? String(p.giaTu) : "";
      const nextGiaDen = p.giaDen != null ? String(p.giaDen) : "";

      setTuKhoaNhap(nextTuKhoa);
      setGiaTuNhap(nextGiaTu);
      setGiaDenNhap(nextGiaDen);
      setTrang(1);
      setBoLoc({
        tuKhoa: nextTuKhoa,
        danhMucId: p.danhMucId ? String(p.danhMucId) : "",
        thuongHieuId: p.thuongHieuId ? String(p.thuongHieuId) : "",
        kichCoId: p.kichCoId ? String(p.kichCoId) : "",
        mauSacId: p.mauSacId ? String(p.mauSacId) : "",
        giaTu: nextGiaTu,
        giaDen: nextGiaDen,
        sapXep: p.sapXep ? String(p.sapXep) : "moi-nhat",
      });

      if (typeof p.coMoHinh3D === "boolean") {
        const next = new URLSearchParams(searchParams);
        if (p.coMoHinh3D) next.set("coMoHinh3D", "true");
        else next.delete("coMoHinh3D");
        setSearchParams(next, { replace: true });
      }
      setFsDraftSummary(draft.summary || "Đã áp dụng bộ lọc sản phẩm theo yêu cầu của bạn.");
    },
  });

  const boLocDaTaiRef = useRef(false);

  useEffect(() => {
    if (sanPhams.length === 0) return;
    saveProductsSnapshot(routeKey, {
      sanPhams,
      tongSoTrang,
      tongSoSanPham,
      trang,
      cheDoHienThi,
      tuKhoaNhap,
      boLoc,
      chiCo3D,
      giaTuNhap,
      giaDenNhap,
    });
  }, [
    routeKey,
    sanPhams,
    tongSoTrang,
    tongSoSanPham,
    trang,
    cheDoHienThi,
    tuKhoaNhap,
    boLoc,
    chiCo3D,
    giaTuNhap,
    giaDenNhap,
  ]);

  useEffect(() => {
    if (boLocDaTaiRef.current || (dangTai && !moBoLocMobile)) {
      return undefined;
    }

    boLocDaTaiRef.current = true;
    const state = { alive: true };

    async function taiDuLieuBoLoc() {
      try {
        const [dm, th, kc, ms] = await Promise.all([
          layDanhSachDanhMuc().catch(() => []),
          layDanhSachThuongHieu().catch(() => []),
          layDanhSachKichCo().catch(() => []),
          layDanhSachMauSac().catch(() => []),
        ]);
        if (state.alive) {
          setDanhMucs(dm || []);
          setThuongHieus(th || []);
          setKichCos(kc || []);
          setMauSacs(ms || []);
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu bộ lọc:", error);
      }
    }
    taiDuLieuBoLoc();
    return () => {
      state.alive = false;
    };
  }, [dangTai, moBoLocMobile]);

  useEffect(() => {
    const querySig = JSON.stringify({ boLoc, chiCo3D, trang, taiLai });
    if (
      restoredQuerySigRef.current &&
      restoredQuerySigRef.current === querySig
    ) {
      return undefined;
    }
    restoredQuerySigRef.current = null;

    const state = { alive: true };
    async function taiDanhSach() {
      setDangTai(true);
      setLoi("");
      try {
        const params = {
          trang,
          kichThuocTrang: 12,
          sapXep: boLoc.sapXep,
        };
        if (boLoc.tuKhoa) params.tuKhoa = boLoc.tuKhoa;
        if (boLoc.danhMucId) params.danhMucId = boLoc.danhMucId;
        if (boLoc.thuongHieuId) params.thuongHieuId = boLoc.thuongHieuId;
        if (boLoc.kichCoId) params.kichCoId = boLoc.kichCoId;
        if (boLoc.mauSacId) params.mauSacId = boLoc.mauSacId;
        if (boLoc.giaTu !== "") params.giaTu = Number(boLoc.giaTu);
        if (boLoc.giaDen !== "") params.giaDen = Number(boLoc.giaDen);
        if (chiCo3D) params.coMoHinh3D = true;

        const ketQua = await layDanhSachSanPham(params);
        if (!state.alive) return;
        setSanPhams(ketQua.items || []);
        setTongSoTrang(ketQua.tongSoTrang || 0);
        setTongSoSanPham(ketQua.tongSoBanGhi || 0);
      } catch (error) {
        if (state.alive) {
          setSanPhams([]);
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (state.alive) setDangTai(false);
      }
    }
    taiDanhSach();
    return () => {
      state.alive = false;
    };
  }, [boLoc, chiCo3D, trang, taiLai]);

  function capNhatBoLoc(tenTruong, giaTri) {
    setBoLoc((cu) => ({ ...cu, [tenTruong]: giaTri }));
    setTrang(1);
  }

  function toggleChiCo3D() {
    const next = new URLSearchParams(searchParams);
    if (chiCo3D) {
      next.delete("coMoHinh3D");
    } else {
      next.set("coMoHinh3D", "true");
    }
    setSearchParams(next, { replace: true });
    setTrang(1);
  }

  function xuLyTimKiem(e) {
    e.preventDefault();
    capNhatBoLoc("tuKhoa", tuKhoaNhap.trim());
  }

  function xuLyLocGia() {
    if (
      giaTuNhap !== "" &&
      giaDenNhap !== "" &&
      Number(giaTuNhap) > Number(giaDenNhap)
    ) {
      setLoi("Giá thấp nhất không được lớn hơn giá cao nhất.");
      return;
    }
    setLoi("");
    setBoLoc((cu) => ({ ...cu, giaTu: giaTuNhap, giaDen: giaDenNhap }));
    setTrang(1);
    setMoBoLocMobile(false);
  }

  function xoaBoLoc() {
    setTuKhoaNhap("");
    setGiaTuNhap("");
    setGiaDenNhap("");
    setTrang(1);
    if (chiCo3D) {
      const next = new URLSearchParams(searchParams);
      next.delete("coMoHinh3D");
      setSearchParams(next, { replace: true });
    }
    setBoLoc({
      tuKhoa: "",
      danhMucId: "",
      thuongHieuId: "",
      kichCoId: "",
      mauSacId: "",
      giaTu: "",
      giaDen: "",
      sapXep: "moi-nhat",
    });
  }

  const soBoLocDangBat = [
    boLoc.tuKhoa,
    boLoc.danhMucId,
    boLoc.thuongHieuId,
    boLoc.kichCoId,
    boLoc.mauSacId,
    boLoc.giaTu,
    boLoc.giaDen,
    chiCo3D,
  ].filter(Boolean).length;

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink-strong">
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span>Bộ lọc Studio</span>
          {soBoLocDangBat > 0 && (
            <span className="rounded-pill bg-surface-dark px-2 py-0.5 text-[10px] font-bold text-lime">
              {soBoLocDangBat}
            </span>
          )}
        </div>
        {soBoLocDangBat > 0 && (
          <button
            type="button"
            onClick={xoaBoLoc}
            className="text-xs font-bold text-accent underline underline-offset-4 hover:text-accent-dark"
          >
            Đặt lại
          </button>
        )}
      </div>

      {/* DANH MỤC */}
      <div>
        <label
          htmlFor="filter-danh-muc"
          className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted"
        >
          Danh mục
        </label>
        <select
          id="filter-danh-muc"
          value={boLoc.danhMucId}
          onChange={(e) => capNhatBoLoc("danhMucId", e.target.value)}
          className="field-control"
        >
          <option value="">Tất cả danh mục</option>
          {danhMucs.map((dm) => (
            <option key={dm.id} value={dm.id}>
              {dm.ten}
            </option>
          ))}
        </select>
      </div>

      {/* THƯƠNG HIỆU */}
      <div>
        <label
          htmlFor="filter-thuong-hieu"
          className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted"
        >
          Thương hiệu
        </label>
        <select
          id="filter-thuong-hieu"
          value={boLoc.thuongHieuId}
          onChange={(e) => capNhatBoLoc("thuongHieuId", e.target.value)}
          className="field-control"
        >
          <option value="">Tất cả thương hiệu</option>
          {thuongHieus.map((th) => (
            <option key={th.id} value={th.id}>
              {th.ten}
            </option>
          ))}
        </select>
      </div>

      {/* KÍCH CỠ */}
      {kichCos.length > 0 && (
        <div>
          <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            Kích cỡ
          </p>
          <div className="flex flex-wrap gap-1.5">
            {kichCos.map((kc) => {
              const dangChon = boLoc.kichCoId === kc.id;
              return (
                <button
                  key={kc.id}
                  type="button"
                  aria-pressed={dangChon}
                  onClick={() =>
                    capNhatBoLoc("kichCoId", dangChon ? "" : kc.id)
                  }
                  className={`fs-tactile min-w-9.5 rounded-control border px-2.5 py-1.5 font-mono text-xs font-bold ${dangChon
                    ? "border-surface-dark bg-surface-dark text-white shadow-subtle"
                    : "border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                    }`}
                >
                  {kc.tenHienThi}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MÀU SẮC */}
      {mauSacs.length > 0 && (
        <div>
          <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            Màu sắc
          </p>
          <div className="flex flex-wrap gap-2.5">
            {mauSacs.map((ms) => {
              const dangChon = boLoc.mauSacId === ms.id;
              return (
                <button
                  key={ms.id}
                  type="button"
                  title={ms.ten}
                  aria-label={ms.ten}
                  aria-pressed={dangChon}
                  onClick={() =>
                    capNhatBoLoc("mauSacId", dangChon ? "" : ms.id)
                  }
                  className={`fs-tactile h-7.5 w-7.5 rounded-full border ${dangChon
                    ? "scale-110 border-surface-dark ring-2 ring-cobalt ring-offset-2"
                    : "border-line-strong hover:scale-105"
                    }`}
                  style={{ backgroundColor: ms.maHex || "#888888" }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* KHOẢNG GIÁ */}
      <div>
        <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
          Khoảng giá (VNĐ)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            aria-label="Giá tối thiểu"
            type="number"
            min="0"
            value={giaTuNhap}
            onChange={(e) => setGiaTuNhap(e.target.value)}
            placeholder="Từ"
            className="field-control !px-3 !py-2 font-mono text-xs"
          />
          <input
            aria-label="Giá tối đa"
            type="number"
            min="0"
            value={giaDenNhap}
            onChange={(e) => setGiaDenNhap(e.target.value)}
            placeholder="Đến"
            className="field-control !px-3 !py-2 font-mono text-xs"
          />
        </div>
        <Button
          variant="outline"
          size="small"
          onClick={xuLyLocGia}
          className="mt-3 w-full"
        >
          Áp dụng khoảng giá
        </Button>
      </div>
    </div>
  );

  return (
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell">
        {/* BREADCRUMB */}
        <nav
          aria-label="Đường dẫn"
          className="mb-5 flex items-center gap-2 font-mono text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">
            {chiCo3D ? "Mẫu có 3D" : "Sản phẩm"}
          </span>
        </nav>

        {/* BENTO HERO HEADER + SEARCH */}
        <div className="bento-card mb-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">
                {chiCo3D ? "BỘ SƯU TẬP CÓ 3D" : "BỘ SƯU TẬP 2026"}
              </p>
              <h1 className="section-heading mt-3">
                {chiCo3D ? (
                  <>
                    Sản phẩm có <span className="text-cobalt">mô hình 3D</span>
                  </>
                ) : (
                  <>
                    Bộ sưu tập <span className="text-accent">Sản phẩm</span>
                  </>
                )}
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Khám phá các thiết kế đương đại được tuyển chọn kỹ về phom dáng và
              chất liệu cho tủ đồ hàng ngày.
            </p>
          </div>

          {/* SEARCH BAR */}
          <FsDraftBanner
            summary={fsDraftSummary}
            onDismiss={() => setFsDraftSummary("")}
            className="mt-5"
          />
          <form onSubmit={xuLyTimKiem} className="mt-6">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  aria-label="Tìm kiếm sản phẩm"
                  value={tuKhoaNhap}
                  onChange={(e) => setTuKhoaNhap(e.target.value)}
                  placeholder="Tìm kiếm theo tên thiết kế, chất liệu, mã SKU..."
                  className="field-control !h-11.5 !rounded-pill !pl-11"
                />
              </div>
              <Button
                type="submit"
                size="medium"
                className="!h-11.5 !rounded-pill px-7"
              >
                Tìm kiếm
              </Button>
            </div>
          </form>

          {/* QUICK CATEGORY PILLS */}
          {danhMucs.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={boLoc.danhMucId === ""}
                onClick={() => capNhatBoLoc("danhMucId", "")}
                className={`fs-tactile rounded-pill px-3.5 py-1.5 text-xs font-semibold ${boLoc.danhMucId === ""
                    ? "bg-[#0A1A3C] font-bold text-[#FAFAF8] shadow-subtle"
                    : "border border-line-strong bg-white/80 text-ink-secondary hover:border-[#0A1A3C] hover:text-[#0A1A3C]"
                  }`}
              >
                Tất cả
              </button>
              {danhMucs.slice(0, 7).map((dm) => {
                const active = String(boLoc.danhMucId) === String(dm.id);
                return (
                  <button
                    key={dm.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      capNhatBoLoc("danhMucId", active ? "" : dm.id)
                    }
                    className={`fs-tactile rounded-pill px-3.5 py-1.5 text-xs font-semibold ${active
                      ? "bg-[#0A1A3C] font-bold text-[#FAFAF8] shadow-subtle"
                      : "border border-line-strong bg-white/80 text-ink-secondary hover:border-[#0A1A3C] hover:text-[#0A1A3C]"
                      }`}
                  >
                    {dm.ten}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[264px_minmax(0,1fr)]">
          {/* DESKTOP SIDEBAR */}
          <aside className="bento-card hidden h-fit p-6 lg:sticky lg:top-28 lg:block">
            {filterContent}
          </aside>

          {/* MOBILE COLLAPSIBLE FILTER */}
          {moBoLocMobile && (
            <div className="fs-fade-in overflow-hidden lg:hidden">
              <div className="bento-card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-display text-base font-bold text-ink-strong">
                    Lọc sản phẩm
                  </span>
                  <button
                    type="button"
                    onClick={() => setMoBoLocMobile(false)}
                    aria-label="Đóng bộ lọc"
                    className="fs-tactile rounded-full bg-surface-muted p-1.5 text-muted hover:text-ink"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                {filterContent}
              </div>
            </div>
          )}

          {/* PRODUCT LIST */}
          <section aria-label="Danh sách sản phẩm">
            {/* TOOLBAR */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-[#0A1A3C]/10 bg-white/95 px-4 py-3.5 shadow-subtle sm:px-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMoBoLocMobile((prev) => !prev)}
                  className="fs-tactile inline-flex h-9 items-center gap-2 rounded-pill border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink lg:hidden"
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  <span>Bộ lọc</span>
                  {soBoLocDangBat > 0 && (
                    <span className="rounded-pill bg-[#FF5B1A] px-1.5 py-0.5 font-mono text-[10px] text-white">
                      {soBoLocDangBat}
                    </span>
                  )}
                </button>

                <p className="font-mono text-xs text-muted tabular-nums">
                  <strong className="font-bold text-ink">{tongSoSanPham}</strong>{" "}
                  THIẾT KẾ
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  aria-pressed={chiCo3D}
                  onClick={toggleChiCo3D}
                  className={`fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border px-3.5 text-xs font-bold ${chiCo3D
                    ? "border-[#FF5B1A] bg-[#FF5B1A] text-[#FAFAF8] shadow-subtle"
                    : "border-line-strong bg-white/85 text-ink-secondary hover:border-[#FF5B1A] hover:text-[#FF5B1A]"
                    }`}
                >
                  <Box size={13} aria-hidden="true" />
                  <span>Chỉ có 3D</span>
                  {chiCo3D && <Sparkles size={12} aria-hidden="true" />}
                </button>

                <div
                  role="group"
                  aria-label="Kiểu hiển thị sản phẩm"
                  className="inline-flex items-center rounded-pill border border-line-strong bg-surface-muted p-1"
                >
                  <button
                    type="button"
                    aria-pressed={cheDoHienThi === "grid"}
                    onClick={() => setCheDoHienThi("grid")}
                    className={`fs-tactile inline-flex h-7.5 items-center gap-1.5 rounded-pill px-3 text-xs font-bold ${cheDoHienThi === "grid"
                      ? "bg-[#0A1A3C] text-[#FAFAF8] shadow-subtle"
                      : "text-ink-secondary hover:text-[#0A1A3C]"
                      }`}
                  >
                    <LayoutGrid size={13} aria-hidden="true" />
                    <span>Lưới</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={cheDoHienThi === "3d"}
                    onClick={() => setCheDoHienThi("3d")}
                    className={`fs-tactile inline-flex h-7.5 items-center gap-1.5 rounded-pill px-3 text-xs font-bold ${cheDoHienThi === "3d"
                      ? "bg-[#0A1A3C] text-[#FAFAF8] shadow-subtle"
                      : "text-ink-secondary hover:text-[#0A1A3C]"
                      }`}
                  >
                    <Box size={13} aria-hidden="true" />
                    <span>Lướt ngang</span>
                  </button>
                </div>

                <label
                  htmlFor="sort-products"
                  className="sr-only"
                >
                  Sắp xếp
                </label>
                <select
                  id="sort-products"
                  value={boLoc.sapXep}
                  onChange={(e) => capNhatBoLoc("sapXep", e.target.value)}
                  className="field-control !h-9 !w-auto !rounded-pill !py-1 !pr-8 !pl-3.5 !text-xs font-semibold"
                >
                  <option value="moi-nhat">Mới nhất</option>
                  <option value="cu-nhat">Cũ nhất</option>
                  <option value="gia-tang">Giá tăng dần</option>
                  <option value="gia-giam">Giá giảm dần</option>
                  <option value="ten-a-z">Tên A - Z</option>
                  <option value="ten-z-a">Tên Z - A</option>
                </select>
              </div>
            </div>

            {loi && (
              <div className="mb-6 flex flex-col gap-2">
                <AlertBanner variant="error" message={loi} />
                <div>
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => setTaiLai((c) => c + 1)}
                  >
                    Thử lại
                  </Button>
                </div>
              </div>
            )}

            {/* LOADING */}
            {dangTai && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex flex-col overflow-hidden rounded-card border border-line bg-surface"
                  >
                    <Skeleton variant="image" className="!rounded-none" />
                    <div className="flex flex-1 flex-col p-4">
                      <Skeleton variant="text" className="!h-3 w-1/2" />
                      <Skeleton variant="text" className="mt-2.5 !h-4" />
                      <Skeleton variant="text" className="mt-1.5 !h-4 w-3/4" />
                      <Skeleton variant="text" className="mt-4 !h-4 w-1/2" />
                      <Skeleton variant="text" className="mt-3 !h-9 rounded-pill" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PRODUCTS SHOWROOM / GRID */}
            {!dangTai && !loi && sanPhams.length > 0 && cheDoHienThi === "3d" && (
              <ProductCarousel3D
                key={`${trang}-${boLoc.sapXep}-${chiCo3D}-${sanPhams[0]?.id || ""}`}
                sanPhams={sanPhams}
              />
            )}

            {!dangTai && !loi && sanPhams.length > 0 && cheDoHienThi === "grid" && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {sanPhams.map((sp, index) => (
                  <div key={sp.id} className="h-full [contain:layout_style]">
                    <ProductCard
                      sanPham={sp}
                      loadMode={
                        index === 0 ? "lcp" : index === 1 ? "eager" : "deferred"
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {/* EMPTY */}
            {!dangTai && !loi && sanPhams.length === 0 && (
              <EmptyState
                icon={ShoppingBag}
                title="Không tìm thấy thiết kế phù hợp"
                description="Thử thay đổi từ khóa hoặc đặt lại bộ lọc để xem thêm sản phẩm."
                action={
                  <Button variant="primary" size="small" onClick={xoaBoLoc}>
                    Đặt lại bộ lọc
                  </Button>
                }
              />
            )}

            {/* PAGINATION */}
            {!dangTai && tongSoTrang > 1 && (
              <div className="mt-10">
                <Pagination
                  trang={trang}
                  tongSoTrang={tongSoTrang}
                  tongSoBanGhi={tongSoSanPham}
                  onChangeTrang={setTrang}
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
