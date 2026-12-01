import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, ImageOff } from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import {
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

export default function CartPage() {
  const reduceMotion = useReducedMotion();
  const {
    gioHang,
    dangTaiGioHang,
    loiTaiGioHang,
    capNhatGioHang,
    taiGioHang,
  } = useCart();

  const [dangXuLyId, setDangXuLyId] = useState(null);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [moXacNhanXoaTatCa, setMoXacNhanXoaTatCa] = useState(false);

  async function capNhatDuLieuSauApi(ketQua) {
    if (ketQua && Array.isArray(ketQua.items)) {
      capNhatGioHang(ketQua);
    } else {
      await taiGioHang();
    }
  }

  async function xuLyCapNhatSoLuong(item, soLuongMoi) {
    if (dangXuLyId !== null || soLuongMoi < 1) return;

    if (soLuongMoi > item.soLuongTon) {
      setLoi(
        `Sản phẩm "${item.tenSanPham}" chỉ còn ${item.soLuongTon} sản phẩm trong kho.`,
      );
      return;
    }

    setLoi("");
    setThongBao("");
    setDangXuLyId(item.id);

    try {
      const ketQua = await capNhatSoLuong(item.id, soLuongMoi);
      await capNhatDuLieuSauApi(ketQua);
    } catch (error) {
      setLoi(layThongBaoLoi(error));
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
      <div className="container-shell py-20">
        <Loading label="Đang tải giỏ hàng..." />
      </div>
    );
  }

  if (!gioHang && loiTaiGioHang) {
    return (
      <div className="container-shell py-20">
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
          <span className="font-medium text-ink">Giỏ hàng</span>
        </nav>

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">Lựa chọn của bạn</p>
            <h1 className="section-heading mt-2">Giỏ hàng</h1>
          </div>
          <p className="text-sm text-muted tabular-nums">
            <strong className="font-semibold text-ink">
              {gioHang?.tongSoLuong || 0}
            </strong>{" "}
            sản phẩm
          </p>
        </div>

        {/* ALERTS */}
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

        {/* EMPTY CART */}
        {!dangCoSanPham && (
          <EmptyState
            icon={ShoppingBag}
            title="Giỏ hàng đang trống"
            description="Bạn chưa thêm sản phẩm nào vào giỏ hàng. Hãy khám phá bộ sưu tập mới nhất của FashionStore."
            action={
              <Link
                to="/san-pham"
                className="inline-flex h-11 items-center gap-2 rounded-control bg-ink px-6 text-sm font-medium text-white hover:bg-primary-hover"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        )}

        {/* CART CONTENT */}
        {dangCoSanPham && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* ITEMS */}
            <section className="surface-card overflow-hidden">
              <div className="hidden grid-cols-[minmax(0,1fr)_130px_130px] gap-4 border-b border-line bg-paper-dark/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted sm:grid">
                <span>Sản phẩm</span>
                <span className="text-center">Số lượng</span>
                <span className="text-right">Thành tiền</span>
              </div>

              <div className="divide-y divide-line">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const dangXuLy =
                      dangXuLyId === item.id || dangXuLyId === "tat-ca";

                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_130px_130px] sm:items-center sm:px-6"
                      >
                      <div className="flex min-w-0 gap-4">
                        <Link
                          to={`/san-pham/${item.slug}`}
                          className="h-28 w-20 shrink-0 overflow-hidden rounded-control border border-line bg-paper-dark sm:h-32 sm:w-24"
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
                            className="line-clamp-2 text-sm font-semibold text-ink-strong transition-colors hover:text-accent"
                          >
                            {item.tenSanPham}
                          </Link>

                          <p className="mt-1 font-mono text-[11px] text-muted">
                            SKU: {item.sku}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                            {item.tenKichCo && <span>Size: {item.tenKichCo}</span>}
                            {item.tenMauSac && (
                              <span className="inline-flex items-center gap-1.5">
                                {item.maHex && (
                                  <span
                                    className="h-3 w-3 rounded-full border border-line-strong"
                                    style={{ backgroundColor: item.maHex }}
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{item.tenMauSac}</span>
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm font-semibold text-ink-strong tabular-nums sm:hidden">
                            {dinhDangTienVietNam(item.thanhTien)}
                          </p>

                          {!item.conTheMua && (
                            <p className="mt-2 text-xs font-medium text-danger">
                              Sản phẩm hiện không thể mua
                            </p>
                          )}

                          <button
                            type="button"
                            disabled={dangXuLy}
                            onClick={() => xuLyXoaSanPham(item)}
                            className="mt-auto inline-flex w-fit items-center gap-1 pt-3 text-xs font-medium text-muted transition-colors hover:text-danger disabled:opacity-40"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            <span>{dangXuLy ? "Đang xử lý..." : "Xóa"}</span>
                          </button>
                        </div>
                      </div>

                      {/* QUANTITY */}
                      <div className="flex items-center justify-start sm:justify-center">
                        <div className="inline-flex items-center rounded-control border border-line-strong bg-surface">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${item.tenSanPham}`}
                            disabled={dangXuLy || item.soLuong <= 1}
                            onClick={() =>
                              xuLyCapNhatSoLuong(item, item.soLuong - 1)
                            }
                            className="grid h-8 w-8 place-items-center text-ink-secondary transition-colors hover:bg-paper-dark hover:text-ink disabled:opacity-35"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="min-w-9 text-center text-sm font-semibold text-ink tabular-nums">
                            {item.soLuong}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${item.tenSanPham}`}
                            disabled={
                              dangXuLy ||
                              !item.conTheMua ||
                              item.soLuong >= item.soLuongTon
                            }
                            onClick={() =>
                              xuLyCapNhatSoLuong(item, item.soLuong + 1)
                            }
                            className="grid h-8 w-8 place-items-center text-ink-secondary transition-colors hover:bg-paper-dark hover:text-ink disabled:opacity-35"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* SUBTOTAL */}
                      <div className="hidden text-right sm:block">
                        <p className="text-sm font-bold text-ink-strong tabular-nums">
                          {dinhDangTienVietNam(item.thanhTien)}
                        </p>
                        {item.giaNiemYet && item.giaNiemYet > item.giaBan && (
                          <p className="mt-1 text-xs text-muted-light line-through tabular-nums">
                            {dinhDangTienVietNam(
                              item.giaNiemYet * item.soLuong,
                            )}
                          </p>
                        )}
                      </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-paper-dark/40 px-6 py-4">
                <Link
                  to="/san-pham"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Tiếp tục mua sắm</span>
                </Link>

                <button
                  type="button"
                  disabled={dangXuLyId !== null}
                  onClick={() => setMoXacNhanXoaTatCa(true)}
                  className="text-xs font-medium text-danger underline underline-offset-4 transition-opacity hover:opacity-80 disabled:opacity-40"
                >
                  Xóa toàn bộ giỏ hàng
                </button>
              </div>
            </section>

            {/* SUMMARY */}
            <aside className="surface-card p-6 sm:p-7 lg:sticky lg:top-28">
              <p className="eyebrow">Tóm tắt đơn hàng</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink-strong">
                Chi tiết thanh toán
              </h2>

              <div className="mt-6 space-y-3.5 border-b border-line pb-5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Số lượng</span>
                  <span className="font-medium text-ink tabular-nums">
                    {gioHang.tongSoLuong} sản phẩm
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Tạm tính</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {dinhDangTienVietNam(gioHang.tongTien)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Phí vận chuyển</span>
                  <span className="text-muted">Tính tại bước thanh toán</span>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-4 py-5">
                <span className="text-sm font-semibold text-ink">Tổng cộng</span>
                <span className="text-xl font-bold text-ink-strong tabular-nums">
                  {dinhDangTienVietNam(gioHang.tongTien)}
                </span>
              </div>

              <Link
                to="/thanh-toan"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-control bg-ink px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                <span>Tiến hành thanh toán</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <p className="mt-3 text-center text-xs text-muted">
                Hỗ trợ thanh toán tiền mặt khi nhận hàng (COD).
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
