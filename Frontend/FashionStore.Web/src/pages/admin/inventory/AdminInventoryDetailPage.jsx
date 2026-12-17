import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Package,
  PackagePlus,
  ChevronLeft,
  ChevronRight,
  History,
} from "lucide-react";
import Button from "../../../components/common/Button";
import Loading from "../../../components/common/Loading";
import AlertBanner from "../../../components/common/AlertBanner";
import AdminInventoryTransactionModal from "../../../components/admin/inventory/AdminInventoryTransactionModal";
import {
  layChiTietTonKhoAdmin,
  layLichSuTonKhoAdmin,
} from "../../../services/adminInventoryService";
import { layThongBaoLoi } from "../../../utils/apiError";
import { useAiDraft } from "../../../hooks/useAiAgent";

function dinhDangNgay(ngay) {
  if (!ngay) return "—";
  const giaTriNgay = new Date(ngay);
  if (Number.isNaN(giaTriNgay.getTime())) return "—";
  return giaTriNgay.toLocaleString("vi-VN");
}

function layTenLoaiGiaoDich(loai) {
  const cacLoai = {
    nhap_hang: "Nhập hàng",
    xuat_hang: "Xuất hàng",
    dieu_chinh: "Điều chỉnh",
    ban_hang: "Bán hàng",
    hoan_hang: "Hoàn hàng",
  };
  return cacLoai[loai] || loai || "Không xác định";
}

function AdminInventoryDetailPage() {
  const { bienTheId } = useParams();
  const navigate = useNavigate();

  const [bienThe, setBienThe] = useState(null);
  const [lichSu, setLichSu] = useState({
    items: [],
    trang: 1,
    tongSoTrang: 0,
    tongSoBanGhi: 0,
  });
  const [trangLichSu, setTrangLichSu] = useState(1);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBaoThanhCong, setThongBaoThanhCong] = useState("");
  const [moModal, setMoModal] = useState(false);
  const [lanTaiLai, setLanTaiLai] = useState(0);
  const [txDraft, setTxDraft] = useState(null);

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_inventory_tx_draft"],
    enabled: !dangTai && Boolean(bienThe),
    onDraft: (draft) => {
      const p = draft.payload || {};
      setTxDraft({
        id: draft.id,
        loaiGiaoDich: p.loaiGiaoDich || "nhap",
        soLuong: p.soLuong != null ? String(p.soLuong) : "",
        ghiChu: p.ghiChu || "",
        summary: draft.summary || "FS đã mở phiếu giao dịch kho và điền sẵn số lượng nháp.",
      });
      setMoModal(true);
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDuLieu() {
      try {
        setDangTai(true);
        setLoi("");

        const [ketQuaChiTiet, ketQuaLichSu] = await Promise.all([
          layChiTietTonKhoAdmin(bienTheId),
          layLichSuTonKhoAdmin(bienTheId, {
            trang: trangLichSu,
            kichThuocTrang: 10,
          }),
        ]);

        if (!state.alive) return;

        setBienThe(ketQuaChiTiet);
        setLichSu({
          items: ketQuaLichSu?.items || [],
          trang: ketQuaLichSu?.trang || 1,
          tongSoTrang: ketQuaLichSu?.tongSoTrang || 0,
          tongSoBanGhi: ketQuaLichSu?.tongSoBanGhi || 0,
        });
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

    taiDuLieu();
    return () => {
      state.alive = false;
    };
  }, [bienTheId, trangLichSu, lanTaiLai]);

  function xuLyGiaoDichThanhCong(ketQua) {
    setThongBaoThanhCong(
      `Giao dịch thành công. Tồn kho đã cập nhật từ ${ketQua.soLuongTruoc} lên ${ketQua.soLuongSau}.`,
    );
    setTrangLichSu(1);
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  function lamMoi() {
    setThongBaoThanhCong("");
    setLanTaiLai((giaTri) => giaTri + 1);
  }

  if (dangTai && !bienThe) {
    return (
      <div className="bento-card p-10">
        <Loading label="Đang tải thông tin tồn kho..." />
      </div>
    );
  }

  if (loi && !bienThe) {
    return (
      <div className="space-y-5">
        <Button
          variant="outline"
          onClick={() => navigate("/admin-preview/ton-kho")}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Quay lại tồn kho</span>
        </Button>
        <AlertBanner variant="error" message={loi} />
      </div>
    );
  }

  if (!bienThe) return null;

  return (
    <div className="space-y-7">
      <div>
        <Link
          to="/admin-preview/ton-kho"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Quay lại danh sách tồn kho</span>
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">ADMIN // INVENTORY DETAIL</p>
            <h1 className="section-heading mt-3">Chi tiết tồn kho SKU</h1>
            <p className="mt-2 text-sm text-muted">
              Quản lý số lượng tồn và lịch sử biến động của biến thể sản phẩm.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={lamMoi}
            disabled={dangTai}
            className="!rounded-pill"
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Làm mới</span>
          </Button>
        </div>
      </div>

      {thongBaoThanhCong && (
        <AlertBanner
          variant="success"
          message={thongBaoThanhCong}
          onClose={() => setThongBaoThanhCong("")}
        />
      )}
      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
        />
      )}

      {/* BENTO SKU SUMMARY + LIVE STOCK */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="bento-card p-6">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-cobalt-soft text-cobalt">
              <Package size={21} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink-strong">
                Thông tin biến thể
              </h2>
              <p className="font-mono text-xs text-muted">
                ID: {bienThe.bienTheSanPhamId}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-muted/70 p-3.5">
              <p className="font-mono text-[10px] uppercase text-muted">
                Tên sản phẩm
              </p>
              <p className="mt-1 font-display text-sm font-bold text-ink-strong">
                {bienThe.tenSanPham}
              </p>
            </div>

            <div className="rounded-xl bg-surface-muted/70 p-3.5">
              <p className="font-mono text-[10px] uppercase text-muted">SKU</p>
              <p className="mt-1 font-mono text-sm font-bold text-cobalt">
                {bienThe.sku}
              </p>
            </div>

            <div className="rounded-xl bg-surface-muted/70 p-3.5">
              <p className="font-mono text-[10px] uppercase text-muted">
                Kích cỡ
              </p>
              <p className="mt-1 text-sm font-bold text-ink">
                {bienThe.tenKichCo || "Không có"}
              </p>
            </div>

            <div className="rounded-xl bg-surface-muted/70 p-3.5">
              <p className="font-mono text-[10px] uppercase text-muted">
                Màu sắc
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="h-4 w-4 rounded-full border border-line-strong"
                  style={{ backgroundColor: bienThe.maHex || "#e5e7eb" }}
                />
                <span className="text-sm font-bold text-ink">
                  {bienThe.tenMauSac || "Không có"}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bento-dark flex flex-col justify-between p-6 sm:p-7">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-lime">
              TỒN KHO HIỆN TẠI
            </p>
            <div className="mt-3 flex items-baseline gap-3">
              <p
                className={`font-mono text-6xl font-bold tracking-tight tabular-nums ${
                  bienThe.soLuongTon === 0 ? "text-flame" : "text-white"
                }`}
              >
                {bienThe.soLuongTon}
              </p>
              <span className="text-sm text-white/65">đơn vị</span>
            </div>
            <p className="mt-3 font-mono text-xs text-white/60">
              Cập nhật: {dinhDangNgay(bienThe.ngayCapNhat)}
            </p>
          </div>

          <div className="mt-6">
            <Button
              variant="lime"
              onClick={() => setMoModal(true)}
              className="!rounded-pill"
            >
              <PackagePlus size={16} aria-hidden="true" />
              <span>Thực hiện giao dịch kho</span>
            </Button>
          </div>
        </section>
      </div>

      {/* LỊCH SỬ GIAO DỊCH */}
      <section className="bento-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-line p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <History size={19} className="text-cobalt" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-ink-strong">
                Lịch sử biến động kho
              </h2>
              <p className="text-xs text-muted">
                Tổng cộng {lichSu.tongSoBanGhi} giao dịch được ghi nhận.
              </p>
            </div>
          </div>
        </div>

        {dangTai ? (
          <Loading label="Đang tải lịch sử..." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table min-w-[880px]">
                <thead>
                  <tr>
                    <th>Thời gian</th>
                    <th>Loại giao dịch</th>
                    <th className="text-center">Thay đổi</th>
                    <th>Người thực hiện</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {lichSu.items.map((item) => (
                    <tr key={item.id}>
                      <td className="font-mono text-xs text-muted tabular-nums">
                        {dinhDangNgay(item.ngayTao)}
                      </td>
                      <td>
                        <span className="rounded-pill bg-surface-muted px-2.5 py-1 text-xs font-bold text-ink">
                          {layTenLoaiGiaoDich(item.loaiGiaoDich)}
                        </span>
                      </td>
                      <td className="text-center">
                        <span
                          className={`font-mono text-sm font-bold tabular-nums ${
                            item.soLuongThayDoi > 0
                              ? "text-success"
                              : item.soLuongThayDoi < 0
                                ? "text-danger"
                                : "text-muted"
                          }`}
                        >
                          {item.soLuongThayDoi > 0 ? "+" : ""}
                          {item.soLuongThayDoi}
                        </span>
                      </td>
                      <td className="text-xs font-medium">
                        {item.tenNguoiThucHien ||
                          (item.donHangId ? "Đơn hàng" : "Hệ thống")}
                      </td>
                      <td className="max-w-[300px] text-xs text-muted">
                        {item.ghiChu || "—"}
                      </td>
                    </tr>
                  ))}

                  {lichSu.items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-14 text-center">
                        <History
                          size={28}
                          className="mx-auto text-muted-light"
                          aria-hidden="true"
                        />
                        <p className="mt-3 font-display text-sm font-bold text-ink-strong">
                          Chưa có lịch sử giao dịch.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-xs text-muted tabular-nums">
                TRANG {lichSu.trang} / {lichSu.tongSoTrang || 1}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="small"
                  disabled={trangLichSu <= 1}
                  onClick={() => setTrangLichSu((giaTri) => giaTri - 1)}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  <span>Trước</span>
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  disabled={
                    lichSu.tongSoTrang === 0 ||
                    trangLichSu >= lichSu.tongSoTrang
                  }
                  onClick={() => setTrangLichSu((giaTri) => giaTri + 1)}
                >
                  <span>Sau</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>

      <AdminInventoryTransactionModal
        isOpen={moModal}
        onClose={() => {
          setMoModal(false);
          setTxDraft(null);
        }}
        bienThe={bienThe}
        initialDraft={txDraft}
        onSuccess={xuLyGiaoDichThanhCong}
      />
    </div>
  );
}

export default AdminInventoryDetailPage;
