import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  QrCode,
  Banknote,
} from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { layDanhSachDiaChi } from "../../services/addressService";
import { taoDonHang } from "../../services/orderService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layThongBaoLoi } from "../../utils/apiError";
import Loading from "../../components/common/Loading";
import AlertBanner from "../../components/common/AlertBanner";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import FsDraftBanner from "../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../hooks/useAiAgent";

const STORAGE_SELECTED_KEY = "fashionstore_selected_cart_ids";

function docDanhSachIdDuocChon(stateIds) {
  if (Array.isArray(stateIds)) {
    return stateIds;
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_SELECTED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function taoKhoaIdempotent() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (kyTu) => {
    const ngauNhien = Math.floor(Math.random() * 16);
    const giaTri = kyTu === "x" ? ngauNhien : (ngauNhien & 0x3) | 0x8;
    return giaTri.toString(16);
  });
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { gioHang, dangTaiGioHang, taiGioHang } = useCart();

  const [danhSachIdDuocChon] = useState(() =>
    docDanhSachIdDuocChon(location.state?.selectedCartItemIds),
  );

  const [danhSachDiaChi, setDanhSachDiaChi] = useState([]);
  const [diaChiDuocChon, setDiaChiDuocChon] = useState("");
  const [phuongThucThanhToan, setPhuongThucThanhToan] = useState("cod");
  const [ghiChuKhachHang, setGhiChuKhachHang] = useState("");
  const [dangTaiTrang, setDangTaiTrang] = useState(true);
  const [dangDatHang, setDangDatHang] = useState(false);
  const [loi, setLoi] = useState("");
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "storefront",
    targetTypes: ["storefront_checkout_draft"],
    enabled: !dangTaiTrang && !dangTaiGioHang,
    onDraft: (draft) => {
      const p = draft.payload || {};
      if (p.diaChiId && danhSachDiaChi.some((dc) => dc.id === p.diaChiId)) {
        setDiaChiDuocChon(p.diaChiId);
      }
      if (p.phuongThucThanhToan === "cod" || p.phuongThucThanhToan === "chuyen_khoan") {
        setPhuongThucThanhToan(p.phuongThucThanhToan);
        sessionStorage.removeItem("fashionstore_checkout_key");
        khoaIdempotentRef.current = null;
      }
      if (typeof p.ghiChuKhachHang === "string") {
        setGhiChuKhachHang(p.ghiChuKhachHang);
      }
      setFsDraftSummary(draft.summary || "FS đã chọn sẵn thông tin thanh toán nháp.");
    },
  });

  const khoaIdempotentRef = useRef(null);

  useEffect(() => {
    const state = { alive: true };

    async function taiDuLieuCheckout() {
      setDangTaiTrang(true);
      setLoi("");
      try {
        const ketQua = await Promise.all([layDanhSachDiaChi(), taiGioHang()]);
        if (!state.alive) return;

        const diaChis = ketQua[0] || [];
        setDanhSachDiaChi(diaChis);

        const diaChiMacDinh = diaChis.find((dc) => dc.laMacDinh);
        const diaChiDauTien = diaChiMacDinh || diaChis[0];
        setDiaChiDuocChon(diaChiDauTien?.id || "");
      } catch (error) {
        if (state.alive) {
          setLoi(layThongBaoLoi(error));
        }
      } finally {
        if (state.alive) setDangTaiTrang(false);
      }
    }

    taiDuLieuCheckout();
    return () => {
      state.alive = false;
    };
  }, [taiGioHang]);

  const tatCaSanPhamGio = gioHang?.items || [];
  const sanPhamDatHang = Array.isArray(danhSachIdDuocChon)
    ? tatCaSanPhamGio.filter((item) => danhSachIdDuocChon.includes(item.id))
    : tatCaSanPhamGio;

  const tongSoLuongDat = sanPhamDatHang.reduce(
    (tong, item) => tong + Number(item.soLuong || 0),
    0,
  );
  const tongTienDat = sanPhamDatHang.reduce(
    (tong, item) => tong + Number(item.thanhTien || 0),
    0,
  );

  const diaChiHienTai = danhSachDiaChi.find((dc) => dc.id === diaChiDuocChon);
  const coSanPhamKhongTheMua = sanPhamDatHang.some(
    (item) =>
      !item.conTheMua ||
      item.soLuongTon <= 0 ||
      item.soLuong > item.soLuongTon,
  );

  function xuLyChonPhuongThuc(phuongThuc) {
    if (phuongThuc === phuongThucThanhToan) return;
    setPhuongThucThanhToan(phuongThuc);
    sessionStorage.removeItem("fashionstore_checkout_key");
    khoaIdempotentRef.current = null;
  }

  async function xuLyDatHang(event) {
    event.preventDefault();
    if (dangDatHang) return;

    setLoi("");

    if (sanPhamDatHang.length === 0) {
      setLoi("Vui lòng chọn ít nhất một sản phẩm trong giỏ hàng để đặt hàng.");
      return;
    }

    if (!diaChiDuocChon) {
      setLoi("Vui lòng chọn địa chỉ giao hàng.");
      return;
    }

    if (coSanPhamKhongTheMua) {
      setLoi(
        "Một số sản phẩm vừa thay đổi trạng thái khả dụng. Vui lòng quay lại giỏ hàng để kiểm tra.",
      );
      return;
    }

    if (!khoaIdempotentRef.current) {
      const khoaDaLuu = sessionStorage.getItem("fashionstore_checkout_key");
      khoaIdempotentRef.current = khoaDaLuu || taoKhoaIdempotent();
      sessionStorage.setItem(
        "fashionstore_checkout_key",
        khoaIdempotentRef.current,
      );
    }

    setDangDatHang(true);

    try {
      const donHang = await taoDonHang({
        diaChiGiaoHangId: diaChiDuocChon,
        phuongThucThanhToan,
        ghiChuKhachHang: ghiChuKhachHang.trim(),
        khoaIdempotent: khoaIdempotentRef.current,
        gioHangChiTietIds: sanPhamDatHang.map((item) => item.id),
      });

      sessionStorage.removeItem("fashionstore_checkout_key");
      sessionStorage.removeItem(STORAGE_SELECTED_KEY);
      khoaIdempotentRef.current = null;

      if (!donHang || !donHang.id) {
        throw new Error("Không nhận được thông tin đơn hàng từ hệ thống.");
      }

      try {
        await taiGioHang();
      } catch (error) {
        console.error("Không tải lại được giỏ hàng sau checkout:", error);
      }

      navigate(`/don-hang/${donHang.id}`, {
        replace: true,
        state: { vuaDatHang: true },
      });
    } catch (error) {
      if (error?.response?.status === 409) {
        await taiGioHang().catch(() => {});
      }
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangDatHang(false);
    }
  }

  if (dangTaiTrang || dangTaiGioHang) {
    return (
      <div className="container-shell py-20">
        <Loading label="Đang chuẩn bị thông tin thanh toán..." />
      </div>
    );
  }

  if (sanPhamDatHang.length === 0) {
    return (
      <div className="container-shell py-20">
        <EmptyState
          icon={ShoppingBag}
          title={
            tatCaSanPhamGio.length > 0
              ? "Chưa chọn sản phẩm để thanh toán"
              : "Giỏ hàng đang trống"
          }
          description={
            tatCaSanPhamGio.length > 0
              ? "Vui lòng quay lại giỏ hàng và tick chọn các sản phẩm bạn muốn đặt mua."
              : "Vui lòng chọn sản phẩm trước khi tiến hành thanh toán."
          }
          action={
            <Link
              to={tatCaSanPhamGio.length > 0 ? "/gio-hang" : "/san-pham"}
              className="fs-tactile inline-flex h-11 items-center rounded-pill bg-surface-dark px-6 text-sm font-bold text-white hover:bg-primary-hover"
            >
              {tatCaSanPhamGio.length > 0
                ? "Quay lại giỏ hàng"
                : "Tiếp tục mua sắm"}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell">
        <nav
          aria-label="Đường dẫn"
          className="mb-5 flex items-center gap-2 font-mono text-xs text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/gio-hang" className="transition-colors hover:text-ink">
            Giỏ hàng
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">Thanh toán</span>
        </nav>

        <div className="mb-8 border-b border-line pb-6">
          <p className="eyebrow">SECURE CHECKOUT</p>
          <h1 className="section-heading mt-3">Xác nhận đặt hàng</h1>
          <p className="mt-2 text-sm text-muted">
            Kiểm tra địa chỉ nhận hàng và{" "}
            <strong className="font-semibold text-ink">
              {sanPhamDatHang.length} mục sản phẩm
            </strong>{" "}
            trước khi hoàn tất đơn.
          </p>
        </div>

        {loi && (
          <AlertBanner
            variant="error"
            message={loi}
            onClose={() => setLoi("")}
            className="mb-6"
          />
        )}

        <FsDraftBanner
          summary={fsDraftSummary}
          onDismiss={() => setFsDraftSummary("")}
          className="mb-6"
        />

        <form
          onSubmit={xuLyDatHang}
          className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_390px]"
        >
          {/* LEFT COLUMN */}
          <section className="space-y-6">
            {/* ADDRESSES */}
            <div className="bento-card p-6 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold text-ink-strong">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent">
                    <MapPin size={18} aria-hidden="true" />
                  </span>
                  <span>Địa chỉ giao hàng</span>
                </h2>
                <Link
                  to="/dia-chi"
                  className="text-xs font-bold text-cobalt underline underline-offset-4 hover:text-cobalt-dark"
                >
                  Quản lý sổ địa chỉ
                </Link>
              </div>

              {danhSachDiaChi.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line-strong bg-surface-muted/70 p-8 text-center">
                  <h3 className="font-display text-base font-bold text-ink-strong">
                    Bạn chưa có địa chỉ giao hàng
                  </h3>
                  <p className="mt-1.5 text-sm text-muted">
                    Hãy thêm địa chỉ nhận hàng trước khi đặt đơn.
                  </p>
                  <Link
                    to="/dia-chi"
                    className="fs-tactile mt-5 inline-flex h-10 items-center rounded-pill bg-surface-dark px-5 text-xs font-bold text-white hover:bg-primary-hover"
                  >
                    Thêm địa chỉ mới
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {danhSachDiaChi.map((diaChi) => {
                    const dangChon = diaChiDuocChon === diaChi.id;
                    return (
                      <label
                        key={diaChi.id}
                        className={`block cursor-pointer rounded-2xl border-2 p-4 transition-colors sm:p-5 ${
                          dangChon
                            ? "border-surface-dark bg-surface-muted/60 shadow-subtle"
                            : "border-line bg-surface hover:border-line-strong"
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <input
                            type="radio"
                            name="diaChiGiaoHang"
                            value={diaChi.id}
                            checked={dangChon}
                            onChange={() => setDiaChiDuocChon(diaChi.id)}
                            className="mt-1 h-4 w-4 accent-ink"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-sm font-bold text-ink-strong">
                                {diaChi.tenNguoiNhan}
                              </span>
                              <span className="font-mono text-xs text-muted">
                                · {diaChi.soDienThoai}
                              </span>
                              {diaChi.laMacDinh && (
                                <StatusBadge
                                  label="Mặc định"
                                  tone="cobalt"
                                  showDot={false}
                                />
                              )}
                            </div>
                            <p className="mt-1.5 text-sm text-ink-secondary">
                              {diaChi.diaChiChiTiet}, {diaChi.phuongXa},{" "}
                              {diaChi.quanHuyen && `${diaChi.quanHuyen}, `}
                              {diaChi.tinhThanh}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {diaChiHienTai && (
                <div className="mt-4 rounded-xl border-l-4 border-cobalt bg-cobalt-soft/60 px-4 py-3 text-xs text-ink-secondary">
                  <span className="font-bold text-ink">Giao đến: </span>
                  {diaChiHienTai.tenNguoiNhan} ({diaChiHienTai.soDienThoai})
                </div>
              )}
            </div>

            {/* NOTE */}
            <div className="bento-card p-6 sm:p-7">
              <label
                htmlFor="ghiChuKhachHang"
                className="mb-2 block font-display text-base font-bold text-ink-strong"
              >
                Ghi chú đơn hàng (tùy chọn)
              </label>
              <textarea
                id="ghiChuKhachHang"
                rows={3}
                maxLength={1000}
                value={ghiChuKhachHang}
                onChange={(event) => setGhiChuKhachHang(event.target.value)}
                placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                className="field-control resize-none"
              />
              <p className="mt-1.5 text-right font-mono text-xs text-muted-light tabular-nums">
                {ghiChuKhachHang.length}/1000
              </p>
            </div>

            {/* PAYMENT METHOD */}
            <div className="bento-card p-6 sm:p-7">
              <h2 className="mb-5 flex items-center gap-2.5 font-display text-2xl font-bold text-ink-strong">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-cobalt-soft text-cobalt">
                  <CreditCard size={18} aria-hidden="true" />
                </span>
                <span>Phương thức thanh toán</span>
              </h2>
              <div className="space-y-3">
                <label
                  htmlFor="payment-cod"
                  className={`block cursor-pointer rounded-2xl border-2 p-4 transition-colors sm:p-5 ${
                    phuongThucThanhToan === "cod"
                      ? "border-surface-dark bg-surface-muted/60 shadow-subtle"
                      : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <input
                      id="payment-cod"
                      type="radio"
                      name="phuongThucThanhToan"
                      value="cod"
                      checked={phuongThucThanhToan === "cod"}
                      onChange={() => xuLyChonPhuongThuc("cod")}
                      className="mt-1 h-4 w-4 accent-ink"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Banknote
                          size={17}
                          className="text-ink-secondary"
                          aria-hidden="true"
                        />
                        <span className="font-display text-sm font-bold text-ink-strong">
                          Thanh toán khi nhận hàng (COD)
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        Thanh toán tiền mặt trực tiếp cho nhân viên vận chuyển
                        khi nhận kiện hàng.
                      </p>
                    </div>
                  </div>
                </label>

                <label
                  htmlFor="payment-vietqr"
                  className={`block cursor-pointer rounded-2xl border-2 p-4 transition-colors sm:p-5 ${
                    phuongThucThanhToan === "chuyen_khoan"
                      ? "border-cobalt bg-cobalt-soft/45 shadow-subtle"
                      : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <input
                      id="payment-vietqr"
                      type="radio"
                      name="phuongThucThanhToan"
                      value="chuyen_khoan"
                      checked={phuongThucThanhToan === "chuyen_khoan"}
                      onChange={() => xuLyChonPhuongThuc("chuyen_khoan")}
                      className="mt-1 h-4 w-4 accent-cobalt"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <QrCode
                          size={17}
                          className="text-cobalt"
                          aria-hidden="true"
                        />
                        <span className="font-display text-sm font-bold text-ink-strong">
                          Chuyển khoản ngân hàng (VietQR)
                        </span>
                        <span className="rounded-pill bg-cobalt px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          VIETCOMBANK
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        Quét mã VietQR tự điền sẵn số tiền và mã đơn hàng ngay
                        sau khi đặt đơn (TK: 1060862045 · TRAN MINH SI).
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </section>

          {/* ORDER SUMMARY */}
          <aside className="bento-card p-6 sm:p-7 lg:sticky lg:top-28">
            <p className="eyebrow">ORDER SUMMARY</p>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink-strong">
              Đơn hàng của bạn
            </h2>

            <div className="mt-5 max-h-[340px] space-y-4 overflow-y-auto border-b border-line pr-1 pb-5">
              {sanPhamDatHang.map((item) => (
                <div key={item.id} className="flex gap-3.5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-muted">
                    {item.duongDanAnh && (
                      <img
                        src={item.duongDanAnh}
                        alt={item.tenSanPham}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-pill bg-surface-dark px-1 font-mono text-[10px] font-bold text-lime tabular-nums">
                      {item.soLuong}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-display text-sm font-bold text-ink-strong">
                      {item.tenSanPham}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {[item.tenKichCo, item.tenMauSac].filter(Boolean).join(" / ")}
                    </p>
                    {(!item.conTheMua ||
                      item.soLuongTon <= 0 ||
                      item.soLuong > item.soLuongTon) && (
                      <span className="mt-1 inline-block rounded-pill bg-danger-bg px-2 py-0.5 text-[11px] font-semibold text-danger">
                        {item.soLuongTon <= 0
                          ? "Tạm hết hàng"
                          : "Cần cập nhật số lượng"}
                      </span>
                    )}
                    <p className="mt-1.5 font-mono text-sm font-bold text-[#FF5B1A] tabular-nums">
                      {dinhDangTienVietNam(item.thanhTien)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3 border-b border-line pb-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted">Số lượng sản phẩm</span>
                <span className="font-mono font-bold text-ink tabular-nums">
                  {tongSoLuongDat}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted">Tiền hàng</span>
                <span className="font-mono font-bold text-ink tabular-nums">
                  {dinhDangTienVietNam(tongTienDat)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted">Phí vận chuyển</span>
                <span className="text-xs font-medium text-muted">
                  Tính khi xác nhận đơn
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-5">
              <span className="text-sm font-bold text-ink">Tạm tính</span>
              <span className="font-mono text-2xl font-bold text-accent tabular-nums">
                {dinhDangTienVietNam(tongTienDat)}
              </span>
            </div>

            {coSanPhamKhongTheMua && (
              <p className="mb-3 rounded-xl bg-danger-bg px-3.5 py-2.5 text-xs text-danger">
                Một số sản phẩm đã thay đổi trạng thái khả dụng.{" "}
                <Link
                  to="/gio-hang"
                  className="font-bold underline underline-offset-4"
                >
                  Cập nhật tại giỏ hàng
                </Link>
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="large"
              loading={dangDatHang}
              disabled={
                danhSachDiaChi.length === 0 ||
                !diaChiDuocChon ||
                coSanPhamKhongTheMua
              }
              className="w-full !rounded-pill"
            >
              {dangDatHang
                ? "Đang tạo đơn hàng..."
                : phuongThucThanhToan === "chuyen_khoan"
                  ? "Đặt hàng & Xem mã VietQR"
                  : "Xác nhận đặt hàng"}
            </Button>

            <p className="mt-3 text-center text-xs text-muted">
              Chỉ các sản phẩm đã chọn mới được đặt và xóa khỏi giỏ hàng.
            </p>

            <Link
              to="/gio-hang"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Quay lại giỏ hàng</span>
            </Link>
          </aside>
        </form>
      </div>
    </div>
  );
}
