import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ImageOff, Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Loading from "../common/Loading";
import StatusBadge from "../common/StatusBadge";
import AlertBanner from "../common/AlertBanner";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { layChiTietSanPham } from "../../services/productService";
import { layGioHang, themVaoGioHang } from "../../services/cartService";
import { dinhDangTienVietNam } from "../../utils/formatCurrency";
import { layThongBaoLoi } from "../../utils/apiError";
import { layAnh2DChinh } from "../../utils/mediaType";
import { triggerFlyToCart } from "../../utils/flyToCart";

const STORAGE_SELECTED_KEY = "fashionstore_selected_cart_ids";

function tinhBienTheMacDinh(sanPham, preferKichCoId, preferMauSacId) {
  const bienThes = sanPham?.bienThes || [];
  if (bienThes.length === 0) {
    return { kichCoId: null, mauSacId: null };
  }

  if (preferKichCoId || preferMauSacId) {
    const khop = bienThes.find((bt) => {
      const dungSize = !preferKichCoId || bt.kichCoId === preferKichCoId;
      const dungMau = !preferMauSacId || bt.mauSacId === preferMauSacId;
      return dungSize && dungMau && bt.conHang && (bt.soLuongTon ?? 1) > 0;
    });
    if (khop) {
      return {
        kichCoId: khop.kichCoId || null,
        mauSacId: khop.mauSacId || null,
      };
    }
  }

  const conHangDauTien =
    bienThes.find((bt) => bt.conHang && (bt.soLuongTon ?? 1) > 0) ||
    bienThes[0];

  return {
    kichCoId: conHangDauTien?.kichCoId || null,
    mauSacId: conHangDauTien?.mauSacId || null,
  };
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
    tinhBienTheMacDinh(sanPhamData, initialKichCoId, initialMauSacId),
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
          return tinhBienTheMacDinh(ketQua, initialKichCoId, initialMauSacId);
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

  const kichCos = [];
  bienThes.forEach((bt) => {
    if (!bt.kichCoId) return;
    if (!kichCos.some((kc) => kc.id === bt.kichCoId)) {
      kichCos.push({
        id: bt.kichCoId,
        ten: bt.tenKichCo,
        conHang: bienThes.some(
          (item) =>
            item.kichCoId === bt.kichCoId &&
            item.conHang &&
            (item.soLuongTon ?? 1) > 0,
        ),
      });
    }
  });

  const mauSacs = [];
  bienThes.forEach((bt) => {
    if (!bt.mauSacId) return;
    if (!mauSacs.some((ms) => ms.id === bt.mauSacId)) {
      mauSacs.push({
        id: bt.mauSacId,
        ten: bt.tenMauSac,
        maHex: bt.maHex,
        conHang: bienThes.some(
          (item) =>
            item.mauSacId === bt.mauSacId &&
            item.conHang &&
            (item.soLuongTon ?? 1) > 0,
        ),
      });
    }
  });

  const bienTheDangChon = bienThes.find((bt) => {
    const dungSize = kichCos.length === 0 || bt.kichCoId === luaChon.kichCoId;
    const dungMau = mauSacs.length === 0 || bt.mauSacId === luaChon.mauSacId;
    return dungSize && dungMau;
  });

  const soLuongTon =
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
      ? Math.max(0, soLuongTon - soLuongDaTrongGio)
      : 99;

  const soLuongHienThi =
    soLuong === ""
      ? ""
      : soLuongConCoTheThem > 0
        ? Math.min(Math.max(1, Number(soLuong) || 1), soLuongConCoTheThem)
        : 1;

  function chonKichCo(id) {
    setLoiGui("");
    setThongBaoTam("");
    const danhSachTheoSize = bienThes.filter((bt) => bt.kichCoId === id);
    const phuHop =
      danhSachTheoSize.find(
        (bt) => bt.mauSacId === luaChon.mauSacId && bt.conHang,
      ) ||
      danhSachTheoSize.find((bt) => bt.conHang) ||
      danhSachTheoSize[0];

    setLuaChon({
      kichCoId: id,
      mauSacId: phuHop?.mauSacId || null,
    });
    setSoLuong(1);
  }

  function chonMauSac(id) {
    setLoiGui("");
    setThongBaoTam("");
    const danhSachTheoMau = bienThes.filter((bt) => bt.mauSacId === id);
    const phuHop =
      danhSachTheoMau.find(
        (bt) => bt.kichCoId === luaChon.kichCoId && bt.conHang,
      ) ||
      danhSachTheoMau.find((bt) => bt.conHang) ||
      danhSachTheoMau[0];

    setLuaChon({
      kichCoId: phuHop?.kichCoId || null,
      mauSacId: id,
    });
    setSoLuong(1);
  }

  async function xuLyXacNhanThem(event) {
    event.preventDefault();
    if (dangThem) return;

    if (!daDangNhap) {
      onClose();
      navigate("/dang-nhap", {
        state: { from: { pathname: location.pathname } },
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

        try {
          sessionStorage.removeItem("fashionstore_checkout_key");
          if (mucChon?.id) {
            sessionStorage.setItem(
              STORAGE_SELECTED_KEY,
              JSON.stringify([mucChon.id]),
            );
          } else {
            sessionStorage.removeItem(STORAGE_SELECTED_KEY);
          }
        } catch {
          // Ignore storage quota errors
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
                {bienTheDangChon
                  ? dinhDangTienVietNam(bienTheDangChon.giaBan)
                  : dinhDangTienVietNam(sanPham.giaThapNhat)}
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
              <div className="inline-flex items-center rounded-pill border border-line-strong bg-surface p-0.5">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={
                    soLuongConCoTheThem <= 0 || Number(soLuongHienThi || 1) <= 1
                  }
                  onClick={() =>
                    setSoLuong((prev) =>
                      Math.max(1, Number(prev || 1) - 1),
                    )
                  }
                  className="fs-tactile grid h-8.5 w-8.5 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <input
                  id="modalSoLuong"
                  type="number"
                  min="1"
                  max={Math.max(1, soLuongConCoTheThem)}
                  step="1"
                  disabled={soLuongConCoTheThem <= 0}
                  value={soLuongHienThi}
                  onChange={(event) => {
                    const giaTri = event.target.value;
                    if (giaTri === "") {
                      setSoLuong("");
                      return;
                    }
                    const so = Number(giaTri);
                    if (Number.isInteger(so) && so >= 1) {
                      setSoLuong(
                        soLuongConCoTheThem > 0
                          ? Math.min(so, soLuongConCoTheThem)
                          : 1,
                      );
                    }
                  }}
                  onBlur={() => {
                    if (soLuong === "" || Number(soLuong) < 1) {
                      setSoLuong(1);
                    } else if (
                      soLuongConCoTheThem > 0 &&
                      Number(soLuong) > soLuongConCoTheThem
                    ) {
                      setSoLuong(soLuongConCoTheThem);
                    }
                  }}
                  className="h-8.5 w-12 bg-transparent text-center font-mono text-sm font-bold text-ink outline-none tabular-nums disabled:opacity-40"
                />
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={
                    soLuongConCoTheThem <= 0 ||
                    Number(soLuongHienThi || 1) >= soLuongConCoTheThem
                  }
                  onClick={() =>
                    setSoLuong((prev) =>
                      Math.min(soLuongConCoTheThem, Number(prev || 1) + 1),
                    )
                  }
                  className="fs-tactile grid h-8.5 w-8.5 place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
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
                {!bienTheDangChon?.conHang
                  ? "Tạm hết hàng"
                  : laCheDoMuaNgay
                    ? "Mua ngay"
                    : soLuongConCoTheThem <= 0
                      ? "Đã đủ trong giỏ"
                      : "Xác nhận thêm vào giỏ"}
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
