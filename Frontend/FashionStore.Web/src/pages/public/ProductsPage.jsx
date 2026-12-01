import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X, ShoppingBag } from "lucide-react";
import ProductCard from "../../components/products/ProductCard";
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

export default function ProductsPage() {
  const reduceMotion = useReducedMotion();
  const [sanPhams, setSanPhams] = useState([]);
  const [danhMucs, setDanhMucs] = useState([]);
  const [thuongHieus, setThuongHieus] = useState([]);
  const [kichCos, setKichCos] = useState([]);
  const [mauSacs, setMauSacs] = useState([]);

  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [trang, setTrang] = useState(1);
  const [tongSoTrang, setTongSoTrang] = useState(0);
  const [tongSoSanPham, setTongSoSanPham] = useState(0);
  const [taiLai, setTaiLai] = useState(0);

  const [moBoLocMobile, setMoBoLocMobile] = useState(false);
  const [tuKhoaNhap, setTuKhoaNhap] = useState("");

  const [boLoc, setBoLoc] = useState({
    tuKhoa: "",
    danhMucId: "",
    thuongHieuId: "",
    kichCoId: "",
    mauSacId: "",
    giaTu: "",
    giaDen: "",
    sapXep: "moi-nhat",
  });

  const [giaTuNhap, setGiaTuNhap] = useState("");
  const [giaDenNhap, setGiaDenNhap] = useState("");

  useEffect(() => {
    let alive = true;
    async function taiDuLieuBoLoc() {
      try {
        const [dm, th, kc, ms] = await Promise.all([
          layDanhSachDanhMuc().catch(() => []),
          layDanhSachThuongHieu().catch(() => []),
          layDanhSachKichCo().catch(() => []),
          layDanhSachMauSac().catch(() => []),
        ]);
        if (alive) {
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
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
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

        const ketQua = await layDanhSachSanPham(params);
        if (!alive) return;
        setSanPhams(ketQua.items || []);
        setTongSoTrang(ketQua.tongSoTrang || 0);
        setTongSoSanPham(ketQua.tongSoBanGhi || 0);
      } catch (error) {
        if (alive) {
          setSanPhams([]);
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (alive) setDangTai(false);
      }
    }
    taiDanhSach();
    return () => {
      alive = false;
    };
  }, [boLoc, trang, taiLai]);

  function capNhatBoLoc(tenTruong, giaTri) {
    setBoLoc((cu) => ({ ...cu, [tenTruong]: giaTri }));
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
  ].filter(Boolean).length;

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-ink-strong">
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span>Bộ lọc</span>
          {soBoLocDangBat > 0 && (
            <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">
              {soBoLocDangBat}
            </span>
          )}
        </div>
        {soBoLocDangBat > 0 && (
          <button
            type="button"
            onClick={xoaBoLoc}
            className="text-xs font-medium text-accent underline underline-offset-4 hover:text-accent-dark"
          >
            Xóa tất cả
          </button>
        )}
      </div>

      {/* DANH MỤC */}
      <div>
        <label
          htmlFor="filter-danh-muc"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted"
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
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted"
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
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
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
                  className={`min-w-9 rounded-control border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    dangChon
                      ? "border-ink bg-ink text-white"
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
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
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
                  className={`h-7 w-7 rounded-full border transition-transform ${
                    dangChon
                      ? "scale-110 border-ink ring-2 ring-accent ring-offset-2"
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
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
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
            className="field-control !px-3 !py-2 text-xs"
          />
          <input
            aria-label="Giá tối đa"
            type="number"
            min="0"
            value={giaDenNhap}
            onChange={(e) => setGiaDenNhap(e.target.value)}
            placeholder="Đến"
            className="field-control !px-3 !py-2 text-xs"
          />
        </div>
        <Button
          variant="outline"
          size="small"
          onClick={xuLyLocGia}
          className="mt-3 w-full"
        >
          Áp dụng giá
        </Button>
      </div>
    </div>
  );

  return (
    <div className="bg-paper py-10 md:py-14">
      <div className="container-shell">
        {/* BREADCRUMB */}
        <nav
          aria-label="Đường dẫn"
          className="mb-6 flex items-center gap-2 text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-ink">Bộ sưu tập sản phẩm</span>
        </nav>

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
          <div>
            <p className="eyebrow">Danh mục thời trang</p>
            <h1 className="section-heading mt-2">Bộ sưu tập 2026</h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Khám phá các thiết kế đương đại được tuyển chọn kỹ về phom dáng và chất
            liệu cho tủ đồ hàng ngày.
          </p>
        </div>

        {/* SEARCH BAR */}
        <form onSubmit={xuLyTimKiem} className="mb-8">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                aria-label="Tìm kiếm sản phẩm"
                value={tuKhoaNhap}
                onChange={(e) => setTuKhoaNhap(e.target.value)}
                placeholder="Tìm kiếm sản phẩm theo tên, chất liệu, mã SKU..."
                className="field-control !h-11 !pl-10"
              />
            </div>
            <Button type="submit" size="medium" className="!h-11 px-6">
              Tìm kiếm
            </Button>
          </div>
        </form>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* DESKTOP SIDEBAR */}
          <aside className="surface-card hidden h-fit p-6 lg:sticky lg:top-28 lg:block">
            {filterContent}
          </aside>

          {/* MOBILE COLLAPSIBLE FILTER */}
          <AnimatePresence initial={false}>
            {moBoLocMobile && (
              <motion.div
                key="mobile-filter"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden lg:hidden"
              >
                <div className="surface-card p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink-strong">
                      Lọc sản phẩm
                    </span>
                    <button
                      type="button"
                      onClick={() => setMoBoLocMobile(false)}
                      aria-label="Đóng bộ lọc"
                      className="rounded-control p-1 text-muted hover:bg-paper-dark hover:text-ink"
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                  {filterContent}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PRODUCT LIST */}
          <section aria-label="Danh sách sản phẩm">
            {/* TOOLBAR */}
            <div className="surface-card mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMoBoLocMobile((prev) => !prev)}
                  className="inline-flex h-9 items-center gap-2 rounded-control border border-line-strong bg-surface px-3 text-xs font-medium text-ink lg:hidden"
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  <span>Bộ lọc</span>
                  {soBoLocDangBat > 0 && (
                    <span className="rounded-full bg-ink px-1.5 py-0.5 text-[10px] text-white">
                      {soBoLocDangBat}
                    </span>
                  )}
                </button>

                <p className="text-xs text-muted tabular-nums">
                  Hiển thị{" "}
                  <strong className="font-semibold text-ink">
                    {tongSoSanPham}
                  </strong>{" "}
                  sản phẩm
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-products"
                  className="text-xs text-muted whitespace-nowrap"
                >
                  Sắp xếp:
                </label>
                <select
                  id="sort-products"
                  value={boLoc.sapXep}
                  onChange={(e) => capNhatBoLoc("sapXep", e.target.value)}
                  className="field-control !w-auto !py-1.5 !text-xs"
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
                  <div key={i} className="surface-card p-3">
                    <Skeleton variant="image" />
                    <div className="mt-3 space-y-2">
                      <Skeleton variant="text" className="w-1/2" />
                      <Skeleton variant="text" />
                      <Skeleton variant="text" className="w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PRODUCTS GRID */}
            {!dangTai && !loi && sanPhams.length > 0 && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {sanPhams.map((sp, index) => (
                    <motion.div
                      key={sp.id}
                      layout
                      initial={
                        reduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 18, scale: 0.97 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.96 }
                      }
                      transition={{
                        duration: 0.32,
                        delay: Math.min(index * 0.035, 0.28),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full"
                    >
                      <ProductCard sanPham={sp} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* EMPTY */}
            {!dangTai && !loi && sanPhams.length === 0 && (
              <EmptyState
                icon={ShoppingBag}
                title="Không tìm thấy sản phẩm"
                description="Thử thay đổi từ khóa hoặc xóa bộ lọc hiện tại để xem thêm sản phẩm."
                action={
                  <Button variant="primary" size="small" onClick={xoaBoLoc}>
                    Xóa bộ lọc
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
