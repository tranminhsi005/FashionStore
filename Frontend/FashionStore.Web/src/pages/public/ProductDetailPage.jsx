import { Suspense, useEffect, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Image as ImageIcon,
  Minus,
  Plus,
  ShoppingBag,
  ImageOff,
  Sparkles,
  Zap,
} from "lucide-react";
import { Tilt3DCard } from "../../components/ui";
import { layChiTietSanPham } from "../../services/productService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layThongBaoLoi } from "../../utils/apiError";
import {
  laMoHinh3D,
  layAnh2DChinh,
  tachMediaSanPham,
} from "../../utils/mediaType";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import AlertBanner from "../../components/common/AlertBanner";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import Skeleton from "../../components/common/Skeleton";
import ChunkErrorBoundary from "../../components/common/ChunkErrorBoundary";
import FsDraftBanner from "../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../hooks/useAiAgent";
import { lazyWithRetry } from "../../utils/lazyWithRetry";

const AddToCartModal = lazyWithRetry(() =>
  import("../../components/products/AddToCartModal"),
);

const ProductModelViewer = lazyWithRetry(() =>
  import("../../components/products/ProductModelViewer"),
);

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { daDangNhap, coVaiTro } = useAuth();
  const { gioHang } = useCart();

  const previewMatch =
    location.state?.previewProduct?.slug === slug
      ? location.state.previewProduct
      : null;
  const prefer3D = location.state?.initialView === "3d";

  const [sanPham, setSanPham] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");

  const [anhDangChon, setAnhDangChon] = useState("");
  const [moHinh3DDangChon, setMoHinh3DDangChon] = useState("");
  const [cheDoXem, setCheDoXem] = useState("2d");
  const [kichCoId, setKichCoId] = useState(null);
  const [mauSacId, setMauSacId] = useState(null);

  const [soLuongThem, setSoLuongThem] = useState(1);
  const [cheDoModal, setCheDoModal] = useState(null); // null | "cart" | "buy"
  const [thongBaoGioHang, setThongBaoGioHang] = useState("");
  const [loiGioHang, setLoiGioHang] = useState("");
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  const daCoChiTietDayDuReady = sanPham?.slug === slug;

  useAiDraft({
    mode: "storefront",
    targetTypes: ["storefront_product_detail", "storefront_add_to_cart"],
    enabled: daCoChiTietDayDuReady && !dangTai,
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (p.cheDoXem === "3d" && (sanPham?.anhSanPhams || []).some((a) =>
        a.loaiMedia === "mo_hinh_3d" || String(a.duongDanAnh || "").toLowerCase().includes(".glb")
      )) {
        setCheDoXem("3d");
      }

      const listBienThe = sanPham?.bienThes || [];
      if (p.mauSacId) {
        const matchMau = listBienThe.find((bt) => bt.mauSacId === p.mauSacId);
        if (matchMau) setMauSacId(matchMau.mauSacId);
      }
      if (p.kichCoId) {
        const matchSize = listBienThe.find((bt) => bt.kichCoId === p.kichCoId);
        if (matchSize) setKichCoId(matchSize.kichCoId);
      }
      if (p.soLuong) {
        setSoLuongThem(Math.max(1, Number(p.soLuong) || 1));
      }

      if (draft.targetType === "storefront_add_to_cart") {
        if (!daDangNhap) {
          setLoiGioHang("Vui lòng đăng nhập tài khoản khách hàng để thêm vào giỏ hoặc mua ngay.");
        } else if (!coVaiTro("khach_hang")) {
          setLoiGioHang("Chỉ tài khoản khách hàng mới được sử dụng giỏ hàng.");
        } else {
          setCheDoModal(p.muaNgay ? "buy" : "cart");
        }
      }
      setFsDraftSummary(draft.summary || draft.label || "");
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiChiTiet() {
      setDangTai(true);
      setLoi("");
      setSanPham(null);
      setAnhDangChon("");
      setMoHinh3DDangChon("");
      setCheDoXem("2d");
      setKichCoId(null);
      setMauSacId(null);
      setThongBaoGioHang("");
      setLoiGioHang("");

      try {
        const ketQua = await layChiTietSanPham(slug);
        if (!state.alive) return;

        setSanPham(ketQua);
        const { danhSachAnh2D, danhSachMoHinh3D } = tachMediaSanPham(
          ketQua.anhSanPhams || [],
        );
        setAnhDangChon(layAnh2DChinh(ketQua));
        setMoHinh3DDangChon(danhSachMoHinh3D[0]?.duongDanAnh || "");
        setCheDoXem(
          danhSachMoHinh3D.length > 0 &&
            (prefer3D || danhSachAnh2D.length === 0)
            ? "3d"
            : "2d",
        );

        const bienTheMacDinh =
          ketQua.bienThes?.find((bt) => bt.conHang) || ketQua.bienThes?.[0];
        setKichCoId(bienTheMacDinh?.kichCoId || null);
        setMauSacId(bienTheMacDinh?.mauSacId || null);
      } catch (error) {
        if (state.alive) {
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (state.alive) setDangTai(false);
      }
    }

    taiChiTiet();
    return () => {
      state.alive = false;
    };
  }, [slug, prefer3D]);

  const sanPhamHienThi = sanPham?.slug === slug ? sanPham : previewMatch;
  const daCoChiTietDayDu = sanPham?.slug === slug;

  const bienThes = daCoChiTietDayDu ? sanPham.bienThes || [] : [];
  const anhSanPhams = daCoChiTietDayDu ? sanPham.anhSanPhams || [] : [];

  const kichCos = [];
  bienThes.forEach((bienThe) => {
    if (!bienThe.kichCoId) return;
    if (!kichCos.some((kc) => kc.id === bienThe.kichCoId)) {
      kichCos.push({
        id: bienThe.kichCoId,
        ten: bienThe.tenKichCo,
        conHang: bienThes.some(
          (item) => item.kichCoId === bienThe.kichCoId && item.conHang,
        ),
      });
    }
  });

  const mauSacs = [];
  bienThes.forEach((bienThe) => {
    if (!bienThe.mauSacId) return;
    if (!mauSacs.some((ms) => ms.id === bienThe.mauSacId)) {
      mauSacs.push({
        id: bienThe.mauSacId,
        ten: bienThe.tenMauSac,
        maHex: bienThe.maHex,
        conHang: bienThes.some(
          (item) => item.mauSacId === bienThe.mauSacId && item.conHang,
        ),
      });
    }
  });

  const bienTheDangChon = bienThes.find((bienThe) => {
    const dungKichCo = kichCos.length === 0 || bienThe.kichCoId === kichCoId;
    const dungMauSac = mauSacs.length === 0 || bienThe.mauSacId === mauSacId;
    return dungKichCo && dungMauSac;
  });

  const soLuongTonBienThe =
    bienTheDangChon?.conHang && typeof bienTheDangChon.soLuongTon === "number"
      ? Math.max(0, bienTheDangChon.soLuongTon)
      : 0;

  const soLuongDaTrongGio = bienTheDangChon
    ? Number(
        gioHang?.items?.find(
          (item) => item.bienTheSanPhamId === bienTheDangChon.id,
        )?.soLuong || 0,
      )
    : 0;

  const coThongTinTon =
    typeof bienTheDangChon?.soLuongTon === "number" && bienTheDangChon.conHang;

  const soLuongConCoTheThem = !bienTheDangChon?.conHang
    ? 0
    : coThongTinTon
      ? Math.max(0, soLuongTonBienThe - soLuongDaTrongGio)
      : 99;

  const soLuongHienThi =
    soLuongThem === ""
      ? ""
      : soLuongConCoTheThem > 0
        ? Math.min(Math.max(1, Number(soLuongThem) || 1), soLuongConCoTheThem)
        : 1;

  function chonKichCo(id) {
    setKichCoId(id);
    setSoLuongThem(1);
    setLoiGioHang("");
    setThongBaoGioHang("");
    const bienThesTheoKichCo = bienThes.filter((bt) => bt.kichCoId === id);
    const bienTheTheoMau = bienThesTheoKichCo.find(
      (bt) => bt.mauSacId === mauSacId && bt.conHang,
    );
    const bienTheMacDinh =
      bienTheTheoMau ||
      bienThesTheoKichCo.find((bt) => bt.conHang) ||
      bienThesTheoKichCo[0];

    if (bienTheMacDinh) {
      setMauSacId(bienTheMacDinh.mauSacId || null);
    }
  }

  function chonMauSac(id) {
    setMauSacId(id);
    setSoLuongThem(1);
    setLoiGioHang("");
    setThongBaoGioHang("");
    const bienThesTheoMau = bienThes.filter((bt) => bt.mauSacId === id);
    const bienTheTheoKichCo = bienThesTheoMau.find(
      (bt) => bt.kichCoId === kichCoId && bt.conHang,
    );
    const bienTheMacDinh =
      bienTheTheoKichCo ||
      bienThesTheoMau.find((bt) => bt.conHang) ||
      bienThesTheoMau[0];

    if (bienTheMacDinh) {
      setKichCoId(bienTheMacDinh.kichCoId || null);
    }
  }

  function xuLyQuayLai() {
    if (
      window.history.state &&
      typeof window.history.state.idx === "number" &&
      window.history.state.idx > 0
    ) {
      navigate(-1);
    } else {
      navigate("/san-pham");
    }
  }

  function xuLyMoFormThemVaoGio(mode = "cart") {
    if (!daDangNhap) {
      navigate("/dang-nhap", {
        state: { from: { pathname: location.pathname } },
      });
      return;
    }

    if (!coVaiTro("khach_hang")) {
      setLoiGioHang("Chỉ tài khoản khách hàng mới được sử dụng giỏ hàng.");
      return;
    }

    setLoiGioHang("");
    setThongBaoGioHang("");
    setCheDoModal(mode);
  }

  if (dangTai && !sanPhamHienThi) {
    return (
      <div className="bg-paper py-10 md:py-14">
        <div className="container-shell">
          <div className="mb-8 flex items-center gap-3">
            <button
              type="button"
              onClick={xuLyQuayLai}
              className="fs-tactile inline-flex h-9 items-center gap-2 rounded-pill border border-[#0A1A3C]/22 bg-white px-4 text-xs font-bold text-[#0A1A3C] shadow-subtle hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Quay lại</span>
            </button>
            <Skeleton variant="text" className="!h-4 w-56" />
          </div>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="aspect-square w-full animate-pulse rounded-[24px] border border-line bg-surface-subtle" />
            <div className="bento-card min-h-[580px] space-y-5 p-6 sm:p-8">
              <Skeleton variant="text" className="!h-3 w-28" />
              <Skeleton variant="title" className="!h-9 w-4/5" />
              <Skeleton variant="text" className="!h-8 w-44" />
              <Skeleton variant="card" className="!h-20" />
              <Skeleton variant="text" className="!h-10 w-64" />
              <Skeleton variant="text" className="!h-12 w-full" />
            </div>
          </div>
          <div className="bento-card mt-12 min-h-[180px] space-y-4 p-6 sm:p-8">
            <Skeleton variant="text" className="!h-3 w-32" />
            <Skeleton variant="title" className="!h-7 w-52" />
            <Skeleton variant="text" count={3} />
          </div>
        </div>
      </div>
    );
  }

  if (loi || !sanPhamHienThi) {
    return (
      <div className="container-shell min-h-[65vh] py-20">
        <div className="bento-card mx-auto max-w-lg px-8 py-14 text-center">
          <p className="eyebrow justify-center">404 // PRODUCT NOT FOUND</p>
          <h1 className="mt-4 font-display text-3xl font-bold text-ink-strong">
            Sản phẩm không tồn tại
          </h1>
          <p className="mt-3 text-sm text-muted">
            {loi || "Sản phẩm có thể đã bị ẩn hoặc không còn được kinh doanh."}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={xuLyQuayLai}
              className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill border border-[#0A1A3C]/22 bg-white px-6 text-sm font-bold text-[#0A1A3C] shadow-subtle hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Quay lại</span>
            </button>
            <Link
              to="/san-pham"
              className="fs-tactile inline-flex h-11 items-center rounded-pill bg-[#FF5B1A] px-6 text-sm font-bold text-[#FAFAF8] hover:bg-[#E0480C]"
            >
              Quay lại cửa hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let hienThiGia = "";
  if (bienTheDangChon) {
    hienThiGia = dinhDangTienVietNam(bienTheDangChon.giaBan);
  } else if (sanPhamHienThi.giaThapNhat === sanPhamHienThi.giaCaoNhat) {
    hienThiGia = dinhDangTienVietNam(sanPhamHienThi.giaThapNhat);
  } else {
    hienThiGia = `${dinhDangTienVietNam(sanPhamHienThi.giaThapNhat)} – ${dinhDangTienVietNam(sanPhamHienThi.giaCaoNhat)}`;
  }

  const tenMauDangChon = mauSacs.find((ms) => ms.id === mauSacId)?.ten;
  const { danhSachAnh2D, danhSachMoHinh3D } = tachMediaSanPham(anhSanPhams);
  const coMoHinh3D = danhSachMoHinh3D.length > 0;
  const dangXem3D = cheDoXem === "3d" && Boolean(moHinh3DDangChon);
  const anhChinhHienThi = daCoChiTietDayDu
    ? anhDangChon
    : !laMoHinh3D(sanPhamHienThi.duongDanAnhChinh)
      ? sanPhamHienThi.duongDanAnhChinh || ""
      : "";

  return (
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell">
        {/* TOP BACK BUTTON & BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={xuLyQuayLai}
            aria-label="Quay lại trang trước"
            className="fs-tactile inline-flex h-9.5 items-center gap-2 rounded-pill border border-[#0A1A3C]/22 bg-white px-4 text-xs font-bold text-[#0A1A3C] shadow-subtle hover:border-[#FF5B1A] hover:bg-[#FF5B1A] hover:text-[#FAFAF8]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Quay lại</span>
          </button>

          <nav
            aria-label="Đường dẫn"
            className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted"
          >
            <Link to="/" className="transition-colors hover:text-ink">
              Trang chủ
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/san-pham" className="transition-colors hover:text-ink">
              Sản phẩm
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-ink">{sanPhamHienThi.ten}</span>
          </nav>
        </div>

        <FsDraftBanner
          summary={fsDraftSummary}
          onDismiss={() => setFsDraftSummary("")}
          className="mb-6"
        />

        {/* PRODUCT SPLIT STAGE */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* GALLERY / 3D STUDIO STAGE */}
          <section aria-label="Hình ảnh và mô hình 3D sản phẩm">
            <div className="relative">
              {coMoHinh3D && (
                <div
                  role="group"
                  aria-label="Chế độ xem sản phẩm"
                  className="fs-glass absolute top-4 right-4 z-20 inline-flex items-center gap-1 rounded-pill p-1"
                >
                  <button
                    type="button"
                    disabled={danhSachAnh2D.length === 0}
                    aria-pressed={cheDoXem === "2d"}
                    onClick={() => setCheDoXem("2d")}
                    className={`fs-tactile inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 font-mono text-xs font-bold uppercase disabled:cursor-not-allowed disabled:opacity-40 ${
                      cheDoXem === "2d"
                        ? "bg-surface-dark text-white"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <ImageIcon size={13} aria-hidden="true" />
                    2D
                  </button>
                  <button
                    type="button"
                    aria-pressed={cheDoXem === "3d"}
                    onClick={() => setCheDoXem("3d")}
                    className={`fs-tactile inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 font-mono text-xs font-bold uppercase ${
                      cheDoXem === "3d"
                        ? "bg-cobalt text-white shadow-glow-cobalt"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <Box size={13} aria-hidden="true" />
                    3D
                  </button>
                </div>
              )}

              {dangXem3D ? (
                <div className="relative aspect-square overflow-hidden rounded-[24px] border border-line bg-surface-muted shadow-bento">
                  <ChunkErrorBoundary compact>
                    <Suspense
                      fallback={
                        <div className="flex h-full flex-col items-center justify-center bg-surface-muted p-6 text-center">
                          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-cobalt" />
                          <p className="mt-3 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                            Đang tải trình xem 3D...
                          </p>
                        </div>
                      }
                    >
                      <ProductModelViewer
                        src={moHinh3DDangChon}
                        title={sanPhamHienThi.ten}
                        posterUrl={anhChinhHienThi}
                        onFallback2D={
                          danhSachAnh2D.length > 0
                            ? () => setCheDoXem("2d")
                            : null
                        }
                      />
                    </Suspense>
                  </ChunkErrorBoundary>
                </div>
              ) : (
                <Tilt3DCard maxTilt={4} glare={false} className="rounded-[24px]">
                  <div className="relative aspect-square overflow-hidden rounded-[24px] border border-line bg-white shadow-bento">
                    {anhChinhHienThi ? (
                      <img
                        src={anhChinhHienThi}
                        alt={sanPhamHienThi.ten}
                        width={800}
                        height={800}
                        loading="eager"
                        decoding="sync"
                        fetchPriority="high"
                        className="h-full w-full bg-white object-contain p-2"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-light">
                        <ImageOff
                          size={28}
                          strokeWidth={1.4}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs uppercase">
                          Chưa có hình ảnh sản phẩm
                        </span>
                      </div>
                    )}
                  </div>
                </Tilt3DCard>
              )}
            </div>

            {(danhSachAnh2D.length > 1 || coMoHinh3D) && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {danhSachAnh2D.map((anh) => {
                  const dangChon =
                    !dangXem3D && anhDangChon === anh.duongDanAnh;
                  return (
                    <button
                      key={anh.id}
                      type="button"
                      aria-label={anh.moTaAnh || `Xem ảnh ${sanPhamHienThi.ten}`}
                      aria-pressed={dangChon}
                      onClick={() => {
                        setAnhDangChon(anh.duongDanAnh);
                        setCheDoXem("2d");
                      }}
                      className={`fs-tactile aspect-[3/4] overflow-hidden rounded-2xl border-2 bg-surface-muted ${
                        dangChon
                          ? "border-surface-dark shadow-card"
                          : "border-line opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={anh.duongDanAnh}
                        alt={anh.moTaAnh || sanPhamHienThi.ten}
                        width={120}
                        height={160}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}

                {danhSachMoHinh3D.map((model, idx) => {
                  const dangChon =
                    dangXem3D && moHinh3DDangChon === model.duongDanAnh;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      aria-label={
                        model.moTaAnh ||
                        `Xem mô hình 3D ${sanPhamHienThi.ten}${danhSachMoHinh3D.length > 1 ? ` #${idx + 1}` : ""}`
                      }
                      aria-pressed={dangChon}
                      onClick={() => {
                        setMoHinh3DDangChon(model.duongDanAnh);
                        setCheDoXem("3d");
                      }}
                      className={`fs-tactile relative flex aspect-[3/4] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-2 px-2 text-center ${
                        dangChon
                          ? "border-cobalt bg-surface-dark text-lime shadow-glow-cobalt"
                          : "border-line bg-surface text-ink-secondary hover:border-cobalt hover:text-cobalt"
                      }`}
                    >
                      <Box size={22} strokeWidth={1.8} aria-hidden="true" />
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                        3D
                      </span>
                      <span
                        className={`line-clamp-1 text-[10px] ${
                          dangChon ? "text-white/75" : "text-muted"
                        }`}
                      >
                        {model.moTaAnh || "Xoay 360°"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* STICKY BENTO BUY BOX */}
          <section
            aria-label="Thông tin mua hàng"
            className="bento-card min-h-[560px] p-6 sm:p-8 lg:sticky lg:top-28"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow">
                {sanPhamHienThi.tenThuongHieu || "FashionStore"}
              </p>
              <div className="flex items-center gap-1.5">
                {coMoHinh3D && (
                  <StatusBadge label="Có 3D" tone="cobalt" showDot={false} />
                )}
                {sanPhamHienThi.noiBat && (
                  <span className="inline-flex items-center gap-1 rounded-pill bg-[#FF5B1A] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                    <Sparkles size={10} aria-hidden="true" />
                    HOT DROP
                  </span>
                )}
              </div>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-ink-strong sm:text-4xl">
              {sanPhamHienThi.ten}
            </h1>

            {sanPhamHienThi.tenDanhMuc && (
              <p className="mt-2 font-mono text-xs text-muted">
                DANH MỤC:{" "}
                <span className="font-semibold text-ink">
                  {sanPhamHienThi.tenDanhMuc}
                </span>
              </p>
            )}

            {/* PRICE */}
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-y border-line py-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <p className="font-mono text-2xl font-bold text-[#FF5B1A] tabular-nums sm:text-3xl">
                  {hienThiGia}
                </p>
                {bienTheDangChon?.giaNiemYet &&
                  bienTheDangChon.giaNiemYet > bienTheDangChon.giaBan && (
                    <p className="font-mono text-sm text-muted-light line-through tabular-nums">
                      {dinhDangTienVietNam(bienTheDangChon.giaNiemYet)}
                    </p>
                  )}
              </div>

              {bienTheDangChon ? (
                bienTheDangChon.conHang ? (
                  <StatusBadge label="Còn hàng" tone="success" />
                ) : (
                  <StatusBadge label="Hết hàng" tone="danger" />
                )
              ) : (
                <StatusBadge label="Chọn phân loại" tone="warning" />
              )}
            </div>

            {/* META */}
            <div className="mt-5 grid grid-cols-2 gap-4 rounded-2xl border border-line bg-surface-muted/80 p-4 text-sm">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Chất liệu
                </p>
                <p className="mt-1 font-semibold text-ink">
                  {sanPhamHienThi.chatLieu || "Đang cập nhật"}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Đối tượng
                </p>
                <p className="mt-1 font-semibold text-ink">
                  {sanPhamHienThi.doiTuong || "Đang cập nhật"}
                </p>
              </div>
            </div>

            {/* SIZE */}
            {kichCos.length > 0 && (
              <div className="mt-6">
                <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Kích cỡ
                </p>
                <div className="flex flex-wrap gap-2">
                  {kichCos.map((kichCo) => {
                    const dangChon = kichCoId === kichCo.id;
                    return (
                      <button
                        key={kichCo.id}
                        type="button"
                        disabled={!kichCo.conHang}
                        aria-pressed={dangChon}
                        onClick={() => chonKichCo(kichCo.id)}
                        className={`fs-tactile min-w-12 rounded-control border px-4 py-2.5 font-mono text-xs font-bold disabled:opacity-35 ${
                          dangChon
                            ? "border-surface-dark bg-surface-dark text-white shadow-subtle"
                            : "border-line-strong bg-surface text-ink hover:border-ink"
                        }`}
                      >
                        {kichCo.ten}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* COLOR */}
            {mauSacs.length > 0 && (
              <div className="mt-6">
                <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Màu sắc
                  {tenMauDangChon && (
                    <span className="ml-2 font-body font-medium normal-case text-muted">
                      — {tenMauDangChon}
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap gap-3">
                  {mauSacs.map((mauSac) => {
                    const dangChon = mauSacId === mauSac.id;
                    return (
                      <button
                        key={mauSac.id}
                        type="button"
                        title={mauSac.ten}
                        aria-label={mauSac.ten}
                        aria-pressed={dangChon}
                        disabled={!mauSac.conHang}
                        onClick={() => chonMauSac(mauSac.id)}
                        className={`fs-tactile h-8.5 w-8.5 rounded-full border disabled:opacity-30 ${
                          dangChon
                            ? "scale-110 border-surface-dark ring-2 ring-cobalt ring-offset-2"
                            : "border-line-strong hover:scale-105"
                        }`}
                        style={{ backgroundColor: mauSac.maHex || "#cccccc" }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* QUANTITY */}
            <div className="mt-6 border-t border-line pt-5">
              <label
                htmlFor="soLuongThem"
                className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary"
              >
                Số lượng
              </label>
              <div className="inline-flex items-center rounded-pill border border-line-strong bg-surface p-0.5">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={
                    soLuongConCoTheThem <= 0 || Number(soLuongHienThi || 1) <= 1
                  }
                  onClick={() =>
                    setSoLuongThem((prev) => Math.max(1, Number(prev || 1) - 1))
                  }
                  className="fs-tactile grid h-9.5 w-9.5 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <input
                  id="soLuongThem"
                  type="number"
                  min="1"
                  max={Math.max(1, soLuongConCoTheThem)}
                  step="1"
                  disabled={soLuongConCoTheThem <= 0}
                  value={soLuongHienThi}
                  onChange={(event) => {
                    const giaTri = event.target.value;
                    if (giaTri === "") {
                      setSoLuongThem("");
                      return;
                    }
                    const soLuong = Number(giaTri);
                    if (Number.isInteger(soLuong) && soLuong >= 1) {
                      setSoLuongThem(
                        soLuongConCoTheThem > 0
                          ? Math.min(soLuong, soLuongConCoTheThem)
                          : 1,
                      );
                    }
                  }}
                  onBlur={() => {
                    if (soLuongThem === "" || Number(soLuongThem) < 1) {
                      setSoLuongThem(1);
                    } else if (
                      soLuongConCoTheThem > 0 &&
                      Number(soLuongThem) > soLuongConCoTheThem
                    ) {
                      setSoLuongThem(soLuongConCoTheThem);
                    }
                  }}
                  className="h-9.5 w-14 bg-transparent text-center font-mono text-sm font-bold text-ink outline-none tabular-nums disabled:opacity-40"
                />
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={
                    soLuongConCoTheThem <= 0 ||
                    Number(soLuongHienThi || 1) >= soLuongConCoTheThem
                  }
                  onClick={() =>
                    setSoLuongThem((prev) =>
                      Math.min(soLuongConCoTheThem, Number(prev || 1) + 1),
                    )
                  }
                  className="fs-tactile grid h-9.5 w-9.5 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>

              {bienTheDangChon?.conHang && soLuongConCoTheThem === 0 && (
                <p className="mt-2 text-xs text-muted">
                  Phiên bản này trong giỏ hàng của bạn đã đạt số lượng tối đa.
                </p>
              )}
              {soLuongConCoTheThem > 0 &&
                Number(soLuongHienThi || 1) >= soLuongConCoTheThem && (
                  <p className="mt-2 text-xs text-muted">
                    Đã đạt số lượng tối đa có thể thêm.
                  </p>
                )}
            </div>

            {/* FEEDBACK */}
            {loiGioHang && (
              <AlertBanner
                variant="error"
                message={loiGioHang}
                onClose={() => setLoiGioHang("")}
                className="mt-4"
              />
            )}
            {thongBaoGioHang && (
              <AlertBanner
                variant="success"
                message={thongBaoGioHang}
                onClose={() => setThongBaoGioHang("")}
                className="mt-4"
              />
            )}

            {/* ADD TO CART & BUY NOW */}
            <div className="mt-6 flex flex-col gap-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button
                  variant="secondary"
                  size="large"
                  disabled={!daCoChiTietDayDu || !sanPhamHienThi.conHang}
                  onClick={() => xuLyMoFormThemVaoGio("cart")}
                  className="w-full !rounded-pill"
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  <span>
                    {!daCoChiTietDayDu
                      ? "Đang tải phân loại..."
                      : sanPhamHienThi.conHang
                        ? "Thêm vào giỏ hàng"
                        : "Tạm hết hàng"}
                  </span>
                </Button>

                <Button
                  variant="primary"
                  size="large"
                  disabled={!daCoChiTietDayDu || !sanPhamHienThi.conHang}
                  onClick={() => xuLyMoFormThemVaoGio("buy")}
                  className="w-full !rounded-pill !bg-[#FF5B1A] !border-[#FF5B1A] hover:!bg-[#E0480C]"
                >
                  <Zap size={16} aria-hidden="true" />
                  <span>Mua ngay</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>

              <Link
                to="/gio-hang"
                className="fs-tactile inline-flex h-10.5 items-center justify-center rounded-pill border border-line-strong text-xs font-bold text-ink-secondary hover:border-ink hover:text-ink"
              >
                Mở giỏ hàng
              </Link>
            </div>
          </section>
        </div>

        {/* DESCRIPTION */}
        <section className="bento-card mt-12 min-h-[180px] p-6 sm:p-9">
          <p className="eyebrow">DESIGN NOTES // CHI TIẾT</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-ink-strong sm:text-3xl">
            Mô tả sản phẩm
          </h2>
          <p className="mt-4 max-w-4xl whitespace-pre-line text-sm leading-7 text-ink-secondary">
            {daCoChiTietDayDu
              ? sanPham.moTa || "Sản phẩm chưa có mô tả chi tiết."
              : "Đang tải mô tả chi tiết sản phẩm..."}
          </p>
        </section>
      </div>

      {Boolean(cheDoModal) && daCoChiTietDayDu && (
        <Suspense fallback={null}>
          <AddToCartModal
            isOpen={Boolean(cheDoModal)}
            onClose={() => setCheDoModal(null)}
            sanPhamSlug={slug}
            sanPhamData={sanPham}
            initialKichCoId={kichCoId}
            initialMauSacId={mauSacId}
            initialSoLuong={Math.max(
              1,
              Math.min(
                Number(soLuongHienThi || 1),
                Math.max(1, soLuongConCoTheThem),
              ),
            )}
            mode={cheDoModal || "cart"}
            onSuccess={() => {
              if (cheDoModal === "cart") {
                setSoLuongThem(1);
                setThongBaoGioHang("Đã thêm sản phẩm vào giỏ hàng.");
              }
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
