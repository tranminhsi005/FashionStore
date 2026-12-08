import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ImageOff,
} from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import {
  layGioHang,
  capNhatSoLuong,
  xoaSanPhamKhoiGioHang,
  xoaTatCaGioHang,
} from "../../services/cartService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layThongBaoLoi } from "../../utils/apiError";
import Loading from "../../components/common/Loading";
import AlertBanner from "../../components/common/AlertBanner";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import ConfirmModal from "../../components/common/ConfirmModal";

const STORAGE_SELECTED_KEY = "fashionstore_selected_cart_ids";

function docDanhSachDaChon() {
  try {
    const raw = sessionStorage.getItem(STORAGE_SELECTED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function luuDanhSachDaChon(ids) {
  try {
    sessionStorage.setItem(STORAGE_SELECTED_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export default function CartPage() {
  const navigate = useNavigate();
  const {
    gioHang,
    dangTaiGioHang,
    loiTaiGioHang,
    capNhatGioHang,
    taiGioHang,
  } = useCart();

  const [daChonIds, setDaChonIds] = useState(() => docDanhSachDaChon());
  const [dangXuLyId, setDangXuLyId] = useState(null);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [moXacNhanXoaTatCa, setMoXacNhanXoaTatCa] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    layGioHang()
      .then((duLieuMoi) => {
        if (!controller.signal.aborted && duLieuMoi) {
          capNhatGioHang(duLieuMoi);
        }
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, [capNhatGioHang]);

  async function capNhatDuLieuSauApi(ketQua) {
    if (ketQua && Array.isArray(ketQua.items)) {
      capNhatGioHang(ketQua);
    } else {
      await taiGioHang();
    }
  }

  async function xuLyCapNhatSoLuong(item, soLuongMoi) {
    if (dangXuLyId !== null || soLuongMoi < 1 || item.soLuongTon <= 0) return;

    const soLuongHopLe = Math.min(soLuongMoi, item.soLuongTon);
    if (soLuongHopLe === item.soLuong) {
      return;
    }

    setLoi("");
    setThongBao("");
    setDangXuLyId(item.id);

    try {
      const ketQua = await capNhatSoLuong(item.id, soLuongHopLe);
      await capNhatDuLieuSauApi(ketQua);
    } catch (error) {
      if (error?.response?.status === 409) {
        await layGioHang()
          .then((duLieuMoi) => {
            if (duLieuMoi) capNhatGioHang(duLieuMoi);
          })
          .catch(() => {});
      } else {
        setLoi(layThongBaoLoi(error));
      }
    } finally {
      setDangXuLyId(null);
    }
  }

  async function xuLyXoaSanPham(item) {
    if (dangXuLyId !== null) return;

    setLoi("");
    setThongBao("");
    setDangXuLyId(item.id);

    try {
      const ketQua = await xoaSanPhamKhoiGioHang(item.id);
      await capNhatDuLieuSauApi(ketQua);
      setDaChonIds((prev) => {
        if (!Array.isArray(prev)) return prev;
        const next = prev.filter((id) => id !== item.id);
        luuDanhSachDaChon(next);
        return next;
      });
      setThongBao(`Đã xóa "${item.tenSanPham}" khỏi giỏ hàng.`);
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangXuLyId(null);
    }
  }

  async function xacNhanXoaTatCa() {
    if (dangXuLyId !== null) return;

    setLoi("");
    setThongBao("");
    setDangXuLyId("tat-ca");

    try {
      const ketQua = await xoaTatCaGioHang();
      await capNhatDuLieuSauApi(ketQua);
      setDaChonIds([]);
      luuDanhSachDaChon([]);
      setThongBao("Đã xóa toàn bộ giỏ hàng.");
      setMoXacNhanXoaTatCa(false);
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangXuLyId(null);
    }
  }

  if (dangTaiGioHang) {
    return (
      <div className="container-shell min-h-[60vh] py-20">
        <Loading label="Đang tải giỏ hàng..." />
      </div>
    );
  }

  if (!gioHang && loiTaiGioHang) {
    return (
      <div className="container-shell min-h-[60vh] py-20">
        <EmptyState
          icon={ShoppingBag}
          title="Không thể tải giỏ hàng"
          description={loiTaiGioHang}
          action={
            <Button
              variant="primary"
              onClick={() => {
                taiGioHang().catch(() => {});
              }}
            >
              Thử tải lại
            </Button>
          }
        />
      </div>
    );
  }

  const items = gioHang?.items || [];
  const dangCoSanPham = items.length > 0;
  const coTheMuaIds = items
    .filter(
      (item) =>
        item.conTheMua && item.soLuongTon > 0 && item.soLuong <= item.soLuongTon,
    )
    .map((item) => item.id);

  const selectedIds =
    daChonIds === null
      ? coTheMuaIds
      : daChonIds.filter((id) => coTheMuaIds.includes(id));

  const selectedSet = new Set(selectedIds);
  const daChonTatCa =
    coTheMuaIds.length > 0 && selectedIds.length === coTheMuaIds.length;

  const sanPhamDaChon = items.filter((item) => selectedSet.has(item.id));
  const tongSoLuongDaChon = sanPhamDaChon.reduce(
    (tong, item) => tong + Number(item.soLuong || 0),
    0,
  );
  const tongTienDaChon = sanPhamDaChon.reduce(
    (tong, item) => tong + Number(item.thanhTien || 0),
    0,
  );

  function toggleChonSanPham(id) {
    const next = selectedSet.has(id)
      ? selectedIds.filter((itemId) => itemId !== id)
      : [...selectedIds, id];
    setDaChonIds(next);
    luuDanhSachDaChon(next);
  }

  function toggleChonTatCa() {
    const next = daChonTatCa ? [] : coTheMuaIds;
    setDaChonIds(next);
    luuDanhSachDaChon(next);
  }

  function xuLyTienHanhThanhToan() {
    if (selectedIds.length === 0) {
      setLoi("Vui lòng chọn ít nhất một sản phẩm để tiến hành thanh toán.");
      return;
    }

    luuDanhSachDaChon(selectedIds);
    sessionStorage.removeItem("fashionstore_checkout_key");
    navigate("/thanh-toan", {
      state: { selectedCartItemIds: selectedIds },
    });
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
          <span className="font-semibold text-ink">Giỏ hàng</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">YOUR BAG // SELECTION</p>
            <h1 className="section-heading mt-3">Giỏ hàng của bạn</h1>
          </div>
          <span className="rounded-pill bg-surface-dark px-3.5 py-1.5 font-mono text-xs font-bold text-lime tabular-nums">
            {gioHang?.tongSoLuong || 0} SẢN PHẨM
          </span>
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

        {!dangCoSanPham && (
          <EmptyState
            icon={ShoppingBag}
            title="Giỏ hàng đang trống"
            description="Bạn chưa chọn thiết kế nào. Bước vào 3D Showroom để xoay 360° và chọn ngay trang phục yêu thích."
            action={
              <Link
                to="/san-pham"
                className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-surface-dark px-6 text-sm font-bold text-white hover:bg-primary-hover"
              >
                <span>Khám phá 3D Showroom</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        )}

        {dangCoSanPham && (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_372px]">
            {/* ITEMS */}
            <section className="bento-card overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b border-line bg-surface-muted/80 px-5 py-3.5 sm:grid sm:grid-cols-[minmax(0,1fr)_136px_136px] sm:px-6">
                <label className="inline-flex cursor-pointer items-center gap-3 text-xs font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={daChonTatCa}
                    disabled={coTheMuaIds.length === 0}
                    onChange={toggleChonTatCa}
                    className="h-4 w-4 rounded accent-ink"
                  />
                  <span>
                    Chọn tất cả ({selectedIds.length}/{coTheMuaIds.length})
                  </span>
                </label>

                <span className="hidden text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-muted sm:block">
                  Số lượng
                </span>
                <span className="hidden text-right font-mono text-[11px] font-semibold uppercase tracking-wider text-muted sm:block">
                  Thành tiền
                </span>
              </div>

              <div className="divide-y divide-line">
                {items.map((item) => {
                  const dangXuLy =
                    dangXuLyId === item.id || dangXuLyId === "tat-ca";
                  const conTheMua =
                    item.conTheMua &&
                    item.soLuongTon > 0 &&
                    item.soLuong <= item.soLuongTon;
                  const dangChon = conTheMua && selectedSet.has(item.id);
                  const daDatToiDa =
                    conTheMua && item.soLuong >= item.soLuongTon;

                  return (
                    <article
                      key={item.id}
                      className={`grid grid-cols-1 gap-4 p-5 transition-colors sm:grid-cols-[minmax(0,1fr)_136px_136px] sm:items-center sm:px-6 ${
                        dangChon ? "bg-surface" : "bg-surface-muted/35 opacity-80"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${item.tenSanPham}`}
                          checked={dangChon}
                          disabled={!conTheMua || dangXuLy}
                          onChange={() => toggleChonSanPham(item.id)}
                          className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded accent-ink disabled:cursor-not-allowed"
                        />

                        <Link
                          to={`/san-pham/${item.slug}`}
                          className="h-28 w-21 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface-muted sm:h-32 sm:w-24"
                        >
                          {item.duongDanAnh ? (
                            <img
                              src={item.duongDanAnh}
                              alt={item.tenSanPham}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-muted-light">
                              <ImageOff size={18} aria-hidden="true" />
                            </div>
                          )}
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <Link
                            to={`/san-pham/${item.slug}`}
                            className="line-clamp-2 font-display text-base font-bold text-ink-strong transition-colors hover:text-accent"
                          >
                            {item.tenSanPham}
                          </Link>

                          <p className="mt-1 font-mono text-[11px] text-muted">
                            SKU: {item.sku}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                            {item.tenKichCo && (
                              <span className="rounded-pill border border-line bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                                {item.tenKichCo}
                              </span>
                            )}
                            {item.tenMauSac && (
                              <span className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-ink">
                                {item.maHex && (
                                  <span
                                    className="h-2.5 w-2.5 rounded-full border border-line-strong"
                                    style={{ backgroundColor: item.maHex }}
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{item.tenMauSac}</span>
                              </span>
                            )}
                          </div>

                          <p className="mt-2 font-mono text-sm font-bold text-ink-strong tabular-nums sm:hidden">
                            {dinhDangTienVietNam(item.thanhTien)}
                          </p>

                          {!conTheMua && (
                            <p className="mt-2 inline-flex w-fit rounded-pill bg-danger-bg px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                              {item.soLuongTon <= 0
                                ? "Tạm hết hàng"
                                : "Tạm ngừng kinh doanh"}
                            </p>
                          )}

                          <button
                            type="button"
                            disabled={dangXuLy}
                            onClick={() => xuLyXoaSanPham(item)}
                            className="mt-auto inline-flex w-fit items-center gap-1 pt-3 text-xs font-semibold text-muted transition-colors hover:text-danger disabled:opacity-40"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            <span>{dangXuLy ? "Đang xử lý..." : "Xóa"}</span>
                          </button>
                        </div>
                      </div>

                      {/* QUANTITY */}
                      <div className="flex flex-col items-start gap-1.5 pl-7 sm:items-center sm:pl-0">
                        <div className="inline-flex items-center rounded-pill border border-line-strong bg-surface p-0.5">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${item.tenSanPham}`}
                            disabled={
                              dangXuLy ||
                              item.soLuong <= 1 ||
                              item.soLuongTon <= 0
                            }
                            onClick={() =>
                              xuLyCapNhatSoLuong(item, item.soLuong - 1)
                            }
                            className="fs-tactile grid h-8 w-8 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="min-w-9 text-center font-mono text-sm font-bold text-ink tabular-nums">
                            {item.soLuong}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${item.tenSanPham}`}
                            disabled={
                              dangXuLy ||
                              !conTheMua ||
                              item.soLuong >= item.soLuongTon
                            }
                            onClick={() =>
                              xuLyCapNhatSoLuong(item, item.soLuong + 1)
                            }
                            className="fs-tactile grid h-8 w-8 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        {daDatToiDa && (
                          <span className="text-[11px] text-muted">
                            Đã đạt mức tối đa
                          </span>
                        )}
                      </div>

                      {/* SUBTOTAL */}
                      <div className="hidden text-right sm:block">
                        <p className="font-mono text-sm font-bold text-ink-strong tabular-nums">
                          {dinhDangTienVietNam(item.thanhTien)}
                        </p>
                        {item.giaNiemYet && item.giaNiemYet > item.giaBan && (
                          <p className="mt-1 font-mono text-xs text-muted-light line-through tabular-nums">
                            {dinhDangTienVietNam(
                              item.giaNiemYet * item.soLuong,
                            )}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-surface-muted/50 px-6 py-4">
                <Link
                  to="/san-pham"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-secondary transition-colors hover:text-ink"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Tiếp tục khám phá 3D Showroom</span>
                </Link>

                <button
                  type="button"
                  disabled={dangXuLyId !== null}
                  onClick={() => setMoXacNhanXoaTatCa(true)}
                  className="text-xs font-bold text-danger underline underline-offset-4 transition-opacity hover:opacity-80 disabled:opacity-40"
                >
                  Xóa toàn bộ giỏ hàng
                </button>
              </div>
            </section>

            {/* BENTO SUMMARY */}
            <aside className="bento-card p-6 sm:p-7 lg:sticky lg:top-28">
              <p className="eyebrow">SUMMARY</p>
              <h2 className="mt-3 font-display text-2xl font-bold text-ink-strong">
                Tóm tắt đơn chọn
              </h2>

              <div className="mt-5 space-y-3.5 border-b border-line pb-5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Số lượng đặt mua</span>
                  <span className="font-mono font-bold text-ink tabular-nums">
                    {tongSoLuongDaChon} sản phẩm
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Tạm tính</span>
                  <span className="font-mono font-bold text-ink tabular-nums">
                    {dinhDangTienVietNam(tongTienDaChon)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Phí vận chuyển</span>
                  <span className="text-xs font-medium text-muted">
                    Tính ở bước kế tiếp
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-4 py-5">
                <span className="text-sm font-bold text-ink">Tổng cộng</span>
                <span className="font-mono text-2xl font-bold text-accent tabular-nums">
                  {dinhDangTienVietNam(tongTienDaChon)}
                </span>
              </div>

              <Button
                variant="primary"
                size="large"
                disabled={selectedIds.length === 0}
                onClick={xuLyTienHanhThanhToan}
                className="w-full !rounded-pill"
              >
                <span>
                  {selectedIds.length > 0
                    ? `Thanh toán ngay (${selectedIds.length})`
                    : "Chọn sản phẩm để thanh toán"}
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Button>

              <p className="mt-3 text-center text-xs text-muted">
                Các mục chưa chọn vẫn được giữ nguyên trong giỏ hàng của bạn.
              </p>
            </aside>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={moXacNhanXoaTatCa}
        onClose={() => setMoXacNhanXoaTatCa(false)}
        onConfirm={xacNhanXoaTatCa}
        title="Xóa toàn bộ giỏ hàng?"
        description="Tất cả sản phẩm hiện có trong giỏ hàng của bạn sẽ bị xóa và không thể hoàn tác."
        confirmLabel="Xóa tất cả"
        loading={dangXuLyId === "tat-ca"}
      />
    </div>
  );
}
