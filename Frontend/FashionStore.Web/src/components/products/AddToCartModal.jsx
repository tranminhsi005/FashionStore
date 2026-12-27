import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ImageOff, ShoppingBag, Zap } from "lucide-react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Loading from "../common/Loading";
import StatusBadge from "../common/StatusBadge";
import AlertBanner from "../common/AlertBanner";
import QuantityStepper from "./QuantityStepper";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { layChiTietSanPham } from "../../services/productService";
import { layGioHang, themVaoGioHang } from "../../services/cartService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layThongBaoLoi } from "../../utils/apiError";
import { layAnh2DChinh } from "../../utils/mediaType";
import { triggerFlyToCart } from "../../utils/flyToCart";
import { luuViTriTruocDangNhap } from "../../utils/authRedirect";
import {
  luuMucGioHangDaChon,
  xoaKhoaThanhToan,
  xoaMucGioHangDaChon,
} from "../../utils/checkoutSession";
import {
  chonPhanLoaiPhuHop,
  timBienTheDangChon,
  tinhBienTheMacDinh,
  tinhGioiHanSoLuong,
  trichXuatPhanLoai,
} from "../../utils/productVariants";

function layNhanNutXacNhan({
  bienTheDangChon,
  laCheDoMuaNgay,
  soLuongConCoTheThem,
}) {
  if (!bienTheDangChon?.conHang) return "Tạm hết hàng";
  if (laCheDoMuaNgay) return "Mua ngay";
  if (soLuongConCoTheThem <= 0) return "Đã đủ trong giỏ";
  return "Xác nhận thêm vào giỏ";
}

function AddToCartModalBody({
  sanPhamSlug,
  sanPhamData,
  initialKichCoId,
  initialMauSacId,
  initialSoLuong,
  mode = "cart",
  onClose,
  onSuccess,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { daDangNhap, coVaiTro } = useAuth();
  const { gioHang, capNhatGioHang } = useCart();
  const thumbRef = useRef(null);

  const [sanPham, setSanPham] = useState(sanPhamData || null);
  const [dangTai, setDangTai] = useState(!sanPhamData);
  const [loiTai, setLoiTai] = useState("");
  const [loiGui, setLoiGui] = useState("");
  const [thongBaoTam, setThongBaoTam] = useState("");
  const [dangThem, setDangThem] = useState(false);

  const [luaChon, setLuaChon] = useState(() =>
    tinhBienTheMacDinh(sanPhamData, initialKichCoId, initialMauSacId, true),
  );
  const [soLuong, setSoLuong] = useState(() =>
    Math.max(1, Number(initialSoLuong) || 1),
  );

  const targetSlug = sanPhamData?.slug || sanPhamSlug;

  useEffect(() => {
    if (!targetSlug) return undefined;
    const controller = new AbortController();

    layChiTietSanPham(targetSlug)
      .then((ketQua) => {
        if (controller.signal.aborted || !ketQua) return;
        setSanPham(ketQua);
        setLuaChon((prev) => {
          const bienThesMoi = ketQua.bienThes || [];
          const conHopLe = bienThesMoi.some(
            (bt) =>
              (bt.kichCoId || null) === prev.kichCoId &&
              (bt.mauSacId || null) === prev.mauSacId &&
              bt.conHang &&
              (bt.soLuongTon ?? 1) > 0,
          );
          if (conHopLe) return prev;
          return tinhBienTheMacDinh(
            ketQua,
            initialKichCoId,
            initialMauSacId,
            true,
          );
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted && !sanPhamData) {
          setLoiTai(layThongBaoLoi(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDangTai(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [targetSlug, sanPhamData, initialKichCoId, initialMauSacId]);

  const bienThes = sanPham?.bienThes || [];
  const { kichCos, mauSacs } = trichXuatPhanLoai(bienThes, {
    kiemTraTon: true,
  });
  const bienTheDangChon = timBienTheDangChon(
    bienThes,
    kichCos,
    mauSacs,
    luaChon.kichCoId,
    luaChon.mauSacId,
  );
  const { soLuongDaTrongGio, soLuongConCoTheThem, soLuongHienThi } =
    tinhGioiHanSoLuong(bienTheDangChon, gioHang, soLuong);

  function chonKichCo(id) {
    setLoiGui("");
    setThongBaoTam("");
    setLuaChon({
      kichCoId: id,
      mauSacId: chonPhanLoaiPhuHop(
        bienThes,
        "kichCoId",
        id,
        "mauSacId",
        luaChon.mauSacId,
      ),
    });
    setSoLuong(1);
  }

  function chonMauSac(id) {
    setLoiGui("");
    setThongBaoTam("");
    setLuaChon({
      kichCoId: chonPhanLoaiPhuHop(
        bienThes,
        "mauSacId",
        id,
        "kichCoId",
        luaChon.kichCoId,
      ),
      mauSacId: id,
    });
    setSoLuong(1);
  }

  async function xuLyXacNhanThem(event) {
    event.preventDefault();
    if (dangThem) return;

    if (!daDangNhap) {
      const redirectState = luuViTriTruocDangNhap(location);
      onClose();
      navigate("/dang-nhap", {
        state: redirectState,
      });
      return;
    }

    if (!coVaiTro("khach_hang")) {
      setLoiGui("Chỉ tài khoản khách hàng mới được sử dụng giỏ hàng.");
      return;
    }

    const laCheDoMuaNgay = mode === "buy";

    if (
      !bienTheDangChon ||
      !bienTheDangChon.conHang ||
      (soLuongConCoTheThem <= 0 && !(laCheDoMuaNgay && soLuongDaTrongGio > 0))
    ) {
      return;
    }

    const soLuongGui = Math.min(
      Math.max(1, Number(soLuongHienThi || 1)),
      Math.max(1, soLuongConCoTheThem),
    );

    setDangThem(true);
    setLoiGui("");
    setThongBaoTam("");

    try {
      const sourceRect = thumbRef.current?.getBoundingClientRect() || null;

      if (laCheDoMuaNgay) {
        let gioHangSau = gioHang;
        if (soLuongConCoTheThem > 0) {
          gioHangSau = await themVaoGioHang(bienTheDangChon.id, soLuongGui);
          capNhatGioHang(gioHangSau);
          triggerFlyToCart({
            imageUrl: anhChinh,
            sourceRect,
            label: sanPham?.ten,
          });
        }

        const mucChon = gioHangSau?.items?.find(
          (item) => item.bienTheSanPhamId === bienTheDangChon.id,
        );

        xoaKhoaThanhToan();
        if (mucChon?.id) {
          luuMucGioHangDaChon([mucChon.id]);
        } else {
          xoaMucGioHangDaChon();
        }

        onSuccess?.(gioHangSau);
        onClose();
        navigate("/thanh-toan", {
          state: mucChon?.id
            ? { selectedCartItemIds: [mucChon.id] }
            : undefined,
        });
        return;
      }

      const gioHangMoi = await themVaoGioHang(bienTheDangChon.id, soLuongGui);
      capNhatGioHang(gioHangMoi);
      triggerFlyToCart({
        imageUrl: anhChinh,
        sourceRect,
        label: sanPham?.ten,
      });
      onSuccess?.(gioHangMoi);
      onClose();
    } catch (error) {
      if (error?.response?.status === 409) {
        await Promise.all([
          layGioHang()
            .then((gh) => {
              if (gh) capNhatGioHang(gh);
            })
            .catch(() => {}),
          targetSlug
            ? layChiTietSanPham(targetSlug)
                .then((sp) => {
                  if (sp) setSanPham(sp);
                })
                .catch(() => {})
            : Promise.resolve(),
        ]);
        setThongBaoTam(
          "Số lượng khả dụng vừa được cập nhật. Hệ thống đã tự động điều chỉnh giới hạn chọn.",
        );
      } else {
        setLoiGui(layThongBaoLoi(error));
      }
    } finally {
      setDangThem(false);
    }
  }

  const anhChinh = layAnh2DChinh(sanPham);
  const tenMauDangChon = mauSacs.find(
    (ms) => ms.id === luaChon.mauSacId,
  )?.ten;

  const laCheDoMuaNgay = mode === "buy";

  const nutBiVoHieu =
    dangTai ||
    !bienTheDangChon ||
    !bienTheDangChon.conHang ||
    (soLuongConCoTheThem <= 0 && !(laCheDoMuaNgay && soLuongDaTrongGio > 0));

  return (
    <form id="addToCartModalForm" onSubmit={xuLyXacNhanThem} className="space-y-5">
      {dangTai ? (
        <div className="py-8">
          <Loading label="Đang tải tùy chọn sản phẩm..." />
        </div>
      ) : loiTai || !sanPham ? (
        <AlertBanner
          variant="error"
          message={loiTai || "Không thể tải thông tin sản phẩm."}
        />
      ) : (
        <>
          <div className="flex gap-4 rounded-2xl border border-line bg-surface-muted/70 p-3.5">
            <div
              ref={thumbRef}
              className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface"
            >
              {anhChinh ? (
                <img
                  src={anhChinh}
                  alt={sanPham.ten}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-light">
                  <ImageOff size={18} aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              {sanPham.tenThuongHieu && (
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {sanPham.tenThuongHieu}
                </p>
              )}
              <h3 className="mt-1 line-clamp-2 font-display text-base font-bold text-ink-strong">
                {sanPham.ten}
              </h3>
              <p className="mt-2 font-mono text-lg font-bold text-accent tabular-nums">
                {dinhDangTienVietNam(
                  bienTheDangChon
                    ? bienTheDangChon.giaBan
                    : sanPham.giaThapNhat,
                )}
              </p>
            </div>
          </div>

          {kichCos.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                Kích cỡ
              </p>
              <div className="flex flex-wrap gap-2">
                {kichCos.map((kc) => {
                  const dangChon = luaChon.kichCoId === kc.id;
                  return (
                    <button
                      key={kc.id}
                      type="button"
                      disabled={!kc.conHang}
                      aria-pressed={dangChon}
                      onClick={() => chonKichCo(kc.id)}
                      className={`fs-tactile min-w-11 rounded-control border px-3.5 py-2 font-mono text-xs font-bold disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
                        dangChon
                          ? "border-surface-dark bg-surface-dark text-white shadow-subtle"
                          : "border-line-strong bg-surface text-ink hover:border-ink"
                      }`}
                    >
                      {kc.ten}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mauSacs.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                Màu sắc
                {tenMauDangChon && (
                  <span className="ml-2 font-body font-medium normal-case text-muted">
                    — {tenMauDangChon}
                  </span>
                )}
              </p>
              <div className="flex flex-wrap gap-3">
                {mauSacs.map((ms) => {
                  const dangChon = luaChon.mauSacId === ms.id;
                  return (
                    <button
                      key={ms.id}
                      type="button"
                      title={ms.ten}
                      aria-label={ms.ten}
                      aria-pressed={dangChon}
                      disabled={!ms.conHang}
                      onClick={() => chonMauSac(ms.id)}
                      className={`fs-tactile h-8.5 w-8.5 rounded-full border disabled:cursor-not-allowed disabled:opacity-30 ${
                        dangChon
                          ? "scale-110 border-surface-dark ring-2 ring-cobalt ring-offset-2"
                          : "border-line-strong hover:scale-105"
                      }`}
                      style={{ backgroundColor: ms.maHex || "#cccccc" }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div>
              <label
                htmlFor="modalSoLuong"
                className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary"
              >
                Số lượng
              </label>
              <QuantityStepper
                id="modalSoLuong"
                value={soLuongHienThi}
                rawValue={soLuong}
                max={soLuongConCoTheThem}
                onChange={setSoLuong}
                size="sm"
              />
            </div>

            <div className="self-end pb-1">
              {bienTheDangChon ? (
                bienTheDangChon.conHang ? (
                  <StatusBadge label="Còn hàng" tone="success" />
                ) : (
                  <StatusBadge label="Tạm hết hàng" tone="danger" />
                )
              ) : (
                <StatusBadge label="Chọn phân loại" tone="warning" />
              )}
            </div>
          </div>

          {bienTheDangChon?.conHang && soLuongConCoTheThem === 0 && (
            <p className="rounded-control bg-surface-muted px-3.5 py-2.5 text-xs text-muted">
              Phiên bản này trong giỏ hàng của bạn đã đạt số lượng tối đa.
            </p>
          )}

          {soLuongConCoTheThem > 0 &&
            Number(soLuongHienThi || 1) >= soLuongConCoTheThem && (
              <p className="text-xs text-muted">
                Đã đạt số lượng tối đa có thể thêm cho phiên bản này.
              </p>
            )}

          {thongBaoTam && (
            <p className="rounded-control bg-surface-muted px-3.5 py-2.5 text-xs text-ink-secondary">
              {thongBaoTam}
            </p>
          )}

          {loiGui && (
            <AlertBanner
              variant="error"
              message={loiGui}
              onClose={() => setLoiGui("")}
            />
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
            {laCheDoMuaNgay ? (
              <button
                type="button"
                onClick={onClose}
                className="fs-tactile inline-flex h-10.5 items-center rounded-control border border-line-strong px-4 text-xs font-semibold text-ink-secondary hover:border-ink hover:text-ink"
              >
                Đóng
              </button>
            ) : (
              <Link
                to="/gio-hang"
                onClick={onClose}
                className="fs-tactile inline-flex h-10.5 items-center rounded-control border border-line-strong px-4 text-xs font-semibold text-ink-secondary hover:border-ink hover:text-ink"
              >
                Xem giỏ hàng
              </Link>
            )}
            <Button
              type="submit"
              variant="primary"
              loading={dangThem}
              disabled={nutBiVoHieu}
              className={laCheDoMuaNgay ? "!bg-[#FF5B1A] !border-[#FF5B1A] hover:!bg-[#E0480C]" : ""}
            >
              {laCheDoMuaNgay ? (
                <Zap size={15} aria-hidden="true" />
              ) : (
                <ShoppingBag size={15} aria-hidden="true" />
              )}
              <span>
                {layNhanNutXacNhan({
                  bienTheDangChon,
                  laCheDoMuaNgay,
                  soLuongConCoTheThem,
                })}
              </span>
            </Button>
          </div>
        </>
      )}
    </form>
  );
}

export default function AddToCartModal({
  isOpen,
  onClose,
  sanPhamSlug,
  sanPhamData = null,
  initialKichCoId = null,
  initialMauSacId = null,
  initialSoLuong = 1,
  mode = "cart",
  onSuccess,
}) {
  const laCheDoMuaNgay = mode === "buy";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={laCheDoMuaNgay ? "Mua ngay" : "Thêm vào giỏ hàng"}
      description={
        laCheDoMuaNgay
          ? "Chọn kích cỡ, màu sắc và số lượng để chuyển thẳng tới trang thanh toán."
          : "Chọn kích cỡ, màu sắc và số lượng bạn muốn lên đồ."
      }
      size="medium"
    >
      {isOpen && (
        <AddToCartModalBody
          key={`${sanPhamData?.slug || sanPhamSlug}-${initialKichCoId || ""}-${initialMauSacId || ""}-${mode}`}
          sanPhamSlug={sanPhamSlug}
          sanPhamData={sanPhamData}
          initialKichCoId={initialKichCoId}
          initialMauSacId={initialMauSacId}
          initialSoLuong={initialSoLuong}
          mode={mode}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
}
