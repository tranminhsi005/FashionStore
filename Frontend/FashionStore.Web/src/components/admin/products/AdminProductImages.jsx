import { Suspense, useEffect, useState } from "react";
import {
  Box,
  ImagePlus,
  Star,
  Trash2,
  RefreshCw,
  Upload,
  EyeOff,
} from "lucide-react";
import {
  layDanhSachAnhAdmin,
  uploadAnhSanPhamAdmin,
  datAnhChinhAdmin,
  xoaAnhSanPhamAdmin,
} from "../../../services/adminImageService";
import { layThongBaoLoi } from "../../../utils/apiError";
import { laMoHinh3D, tachMediaSanPham } from "../../../utils/mediaType";
import ConfirmModal from "../../common/ConfirmModal";
import AlertBanner from "../../common/AlertBanner";
import Loading from "../../common/Loading";
import Button from "../../common/Button";
import { lazyWithRetry } from "../../../utils/lazyWithRetry";

const ProductModelViewer = lazyWithRetry(() =>
  import("../../products/ProductModelViewer"),
);

const DUNG_LUONG_ANH_TOI_DA = 5 * 1024 * 1024;
const DUNG_LUONG_3D_TOI_DA = 30 * 1024 * 1024;
const CAC_LOAI_ANH = ["image/jpeg", "image/png", "image/webp"];

function laFileGlb(file) {
  if (!file) return false;
  const tenHopLe = file.name?.toLowerCase().endsWith(".glb");
  const mimeHopLe = file.type === "model/gltf-binary";
  return Boolean(tenHopLe || mimeHopLe);
}

function hienThiNgay(ngay) {
  if (!ngay) return "Chưa xác định";
  const giaTri = new Date(ngay);
  if (Number.isNaN(giaTri.getTime())) return "Chưa xác định";
  return giaTri.toLocaleDateString("vi-VN");
}

function dinhDangDungLuong(bytes) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminProductImages({ sanPhamId }) {
  const [danhSachAnh, setDanhSachAnh] = useState([]);
  const [file, setFile] = useState(null);
  const [anhXemTruoc, setAnhXemTruoc] = useState("");
  const [moTaAnh, setMoTaAnh] = useState("");
  const [laAnhChinh, setLaAnhChinh] = useState(false);
  const [thuTuHienThi, setThuTuHienThi] = useState("0");

  const [dangTai, setDangTai] = useState(true);
  const [dangUpload, setDangUpload] = useState(false);
  const [tienDoUpload, setTienDoUpload] = useState(0);
  // Strict 1-WebGL-context budget: at most 1 library 3D preview active at a time
  const [active3DPreviewId, setActive3DPreviewId] = useState(null);

  const [dangDatAnhChinhId, setDangDatAnhChinhId] = useState(null);
  const [dangXoaId, setDangXoaId] = useState(null);
  const [anhCanXoa, setAnhCanXoa] = useState(null);

  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [lanTaiLai, setLanTaiLai] = useState(0);

  useEffect(() => {
    return () => {
      if (anhXemTruoc) {
        URL.revokeObjectURL(anhXemTruoc);
      }
    };
  }, [anhXemTruoc]);

  useEffect(() => {
    const state = { alive: true };

    async function taiDanhSachAnh() {
      setDangTai(true);
      setLoi("");
      try {
        const ketQua = await layDanhSachAnhAdmin(sanPhamId);
        if (!state.alive) return;
        setDanhSachAnh(Array.isArray(ketQua) ? ketQua : []);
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

    taiDanhSachAnh();
    return () => {
      state.alive = false;
    };
  }, [sanPhamId, lanTaiLai]);

  function taiLaiDanhSach() {
    setLanTaiLai((cu) => cu + 1);
  }

  function capNhatFileVaPreview(fileMoi) {
    setAnhXemTruoc((oldUrl) => {
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      return fileMoi ? URL.createObjectURL(fileMoi) : "";
    });
    setFile(fileMoi);
  }

  function xuLyChonFile(event) {
    const fileMoi = event.target.files?.[0];
    setLoi("");
    setThongBao("");

    if (!fileMoi) {
      capNhatFileVaPreview(null);
      return;
    }

    const la3D = laFileGlb(fileMoi);
    const laAnh = CAC_LOAI_ANH.includes(fileMoi.type);

    if (!la3D && !laAnh) {
      capNhatFileVaPreview(null);
      event.target.value = "";
      setLoi("Chỉ chấp nhận ảnh JPEG, PNG, WebP hoặc mô hình 3D .glb.");
      return;
    }

    const gioiHan = la3D ? DUNG_LUONG_3D_TOI_DA : DUNG_LUONG_ANH_TOI_DA;
    if (fileMoi.size > gioiHan) {
      capNhatFileVaPreview(null);
      event.target.value = "";
      setLoi(
        la3D
          ? "Dung lượng mô hình 3D (.glb) không được vượt quá 30 MB."
          : "Dung lượng ảnh không được vượt quá 5 MB.",
      );
      return;
    }

    if (la3D) {
      setLaAnhChinh(false);
      // Close library 3D viewer so upload 3D preview uses the single WebGL context
      setActive3DPreviewId(null);
    }

    capNhatFileVaPreview(fileMoi);
  }

  function resetForm() {
    capNhatFileVaPreview(null);
    setMoTaAnh("");
    setLaAnhChinh(false);
    setThuTuHienThi("0");
    const inputFile = document.getElementById("admin-product-image-file");
    if (inputFile) {
      inputFile.value = "";
    }
  }

  async function xuLyUploadAnh(event) {
    event.preventDefault();
    if (dangUpload) return;

    if (!file) {
      setLoi("Vui lòng chọn ảnh hoặc mô hình 3D (.glb) cần upload.");
      return;
    }
    if (moTaAnh.trim().length > 200) {
      setLoi("Mô tả không được vượt quá 200 ký tự.");
      return;
    }

    const thuTu = Number(thuTuHienThi);
    if (!Number.isInteger(thuTu) || thuTu < 0 || thuTu > 1000) {
      setLoi("Thứ tự hiển thị phải từ 0 đến 1000.");
      return;
    }

    const la3D = laFileGlb(file);
    setLoi("");
    setThongBao("");
    setDangUpload(true);
    setTienDoUpload(0);

    try {
      await uploadAnhSanPhamAdmin(
        sanPhamId,
        {
          file,
          moTaAnh: moTaAnh.trim(),
          laAnhChinh: la3D ? false : laAnhChinh,
          thuTuHienThi: thuTu,
        },
        (progressEvent) => {
          if (progressEvent.total > 0) {
            setTienDoUpload(
              Math.min(
                99,
                Math.round((progressEvent.loaded / progressEvent.total) * 100),
              ),
            );
          }
        },
      );

      setTienDoUpload(100);
      setThongBao(
        la3D
          ? "Upload mô hình 3D (.glb) lên bucket mo-hinh-3d thành công."
          : "Upload ảnh sản phẩm thành công.",
      );
      resetForm();
      taiLaiDanhSach();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangUpload(false);
      setTienDoUpload(0);
    }
  }

  async function xuLyDatAnhChinh(anh) {
    if (dangDatAnhChinhId || dangXoaId) return;
    setLoi("");
    setThongBao("");
    setDangDatAnhChinhId(anh.id);

    try {
      await datAnhChinhAdmin(anh.id);
      setThongBao("Đã cập nhật ảnh chính sản phẩm.");
      taiLaiDanhSach();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangDatAnhChinhId(null);
    }
  }

  function xuLyXoaAnh(anh) {
    if (dangXoaId || dangDatAnhChinhId) return;
    setAnhCanXoa(anh);
  }

  async function xacNhanXoaAnh() {
    if (!anhCanXoa || dangXoaId || dangDatAnhChinhId) return;

    const anh = anhCanXoa;
    setLoi("");
    setThongBao("");
    setDangXoaId(anh.id);

    try {
      await xoaAnhSanPhamAdmin(anh.id);
      if (active3DPreviewId === anh.id) {
        setActive3DPreviewId(null);
      }
      setAnhCanXoa(null);
      setThongBao(
        laMoHinh3D(anh)
          ? "Đã xóa mô hình 3D sản phẩm."
          : anh.laAnhChinh
            ? "Đã xóa ảnh chính. Hệ thống sẽ tự chọn ảnh 2D thay thế nếu còn ảnh khác."
            : "Đã xóa hình ảnh sản phẩm.",
      );
      taiLaiDanhSach();
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangXoaId(null);
    }
  }

  if (dangTai) {
    return (
      <section className="bento-card p-6 md:p-8">
        <Loading label="Đang tải thư viện hình ảnh & mô hình 3D..." />
      </section>
    );
  }

  const { danhSachAnh2D, danhSachMoHinh3D } = tachMediaSanPham(danhSachAnh);
  const fileDangChonLa3D = laFileGlb(file);

  return (
    <section className="bento-card p-6 md:p-8">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-cobalt-soft px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-cobalt">
            <Box size={12} aria-hidden="true" />
            <span>THƯ VIỆN MEDIA</span>
          </span>
          <h2 className="mt-2.5 font-display text-xl font-bold text-ink-strong sm:text-2xl">
            Hình ảnh & Mô hình 3D (.glb)
          </h2>
          <p className="mt-1 font-mono text-xs text-muted">
            {danhSachAnh2D.length} ẢNH · {danhSachMoHinh3D.length} MÔ HÌNH 3D
          </p>
        </div>

        <Button variant="outline" size="small" onClick={taiLaiDanhSach}>
          <RefreshCw size={14} aria-hidden="true" />
          <span>Tải lại</span>
        </Button>
      </div>

      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
          className="mt-5"
        />
      )}
      {thongBao && (
        <AlertBanner
          variant="success"
          message={thongBao}
          onClose={() => setThongBao("")}
          className="mt-5"
        />
      )}

      {/* FORM UPLOAD */}
      <form
        onSubmit={xuLyUploadAnh}
        className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[280px_minmax(0,1fr)]"
      >
        {/* PREVIEW STAGE */}
        <div className="fs-studio-grid flex min-h-[290px] items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line-strong bg-surface-muted/70">
          {anhXemTruoc ? (
            fileDangChonLa3D && active3DPreviewId === null ? (
              <div className="h-[290px] w-full">
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                      ĐANG KHỞI TẠO XEM TRƯỚC 3D...
                    </div>
                  }
                >
                  <ProductModelViewer
                    src={anhXemTruoc}
                    title={file?.name || "Xem trước mô hình 3D"}
                    compact
                  />
                </Suspense>
              </div>
            ) : fileDangChonLa3D ? (
              <div className="px-5 text-center">
                <Box size={34} className="mx-auto text-cobalt" aria-hidden="true" />
                <p className="mt-3 font-mono text-xs font-bold text-ink">
                  {file?.name}
                </p>
                <button
                  type="button"
                  onClick={() => setActive3DPreviewId(null)}
                  className="fs-tactile mt-3 rounded-pill bg-cobalt px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Xoay xem trước file này
                </button>
              </div>
            ) : (
              <img
                src={anhXemTruoc}
                alt="Xem trước ảnh sản phẩm"
                className="h-full max-h-[300px] w-full object-contain p-2"
              />
            )
          ) : (
            <div className="px-5 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-surface text-cobalt shadow-subtle">
                <ImagePlus size={24} aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-bold text-ink-strong">
                Xem trước Media & 3D
              </p>
              <p className="mt-1 text-xs text-muted">
                JPEG, PNG, WebP (5 MB) · GLB 3D (30 MB)
              </p>
            </div>
          )}
        </div>

        {/* FORM FIELDS */}
        <div className="space-y-4">
          <div>
            <label
              htmlFor="admin-product-image-file"
              className="mb-1.5 block text-xs font-bold text-ink-secondary"
            >
              Chọn tệp ảnh 2D hoặc mô hình 3D (.glb){" "}
              <span className="text-danger">*</span>
            </label>
            <input
              id="admin-product-image-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,.glb,model/gltf-binary"
              onChange={xuLyChonFile}
              disabled={dangUpload}
              className="field-control !py-2 file:mr-4 file:cursor-pointer file:rounded-pill file:border-0 file:bg-surface-dark file:px-4 file:py-1.5 file:text-xs file:font-bold file:text-white"
            />
            {file && (
              <p className="mt-2 break-all font-mono text-xs text-cobalt">
                {file.name} · {dinhDangDungLuong(file.size)}
                {fileDangChonLa3D ? " · BUCKET: mo-hinh-3d" : " · BUCKET: hinh-anh-san-pham"}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_160px]">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Mô tả media
              </label>
              <input
                type="text"
                maxLength={200}
                value={moTaAnh}
                onChange={(event) => setMoTaAnh(event.target.value)}
                placeholder={
                  fileDangChonLa3D
                    ? "Ví dụ: Mô hình 3D xoay 360°"
                    : "Ví dụ: Mặt trước sản phẩm"
                }
                disabled={dangUpload}
                className="field-control"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Thứ tự hiển thị
              </label>
              <input
                type="number"
                min="0"
                max="1000"
                step="1"
                value={thuTuHienThi}
                onChange={(event) => setThuTuHienThi(event.target.value)}
                disabled={dangUpload}
                className="field-control font-mono"
              />
            </div>
          </div>

          {fileDangChonLa3D ? (
            <div className="rounded-xl border border-cobalt/25 bg-cobalt-soft/70 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
              Mô hình 3D (<strong className="font-mono text-cobalt">.glb</strong>)
              được phân phối qua bucket riêng{" "}
              <strong className="font-mono text-ink">mo-hinh-3d</strong> cho chế
              độ xoay 360° và không ghi đè ảnh đại diện 2D.
            </div>
          ) : (
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={laAnhChinh}
                onChange={(event) => setLaAnhChinh(event.target.checked)}
                disabled={dangUpload}
                className="h-4 w-4 accent-ink"
              />
              <span>Đặt làm ảnh đại diện chính sau khi upload</span>
            </label>
          )}

          {dangUpload && (
            <div className="rounded-xl border border-line bg-surface-muted p-3">
              <div className="flex items-center justify-between font-mono text-xs text-ink">
                <span>ĐANG TẢI LÊN ĐÁM MÂY...</span>
                <span className="font-bold tabular-nums">{tienDoUpload}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full bg-cobalt transition-[width] duration-150"
                  style={{ width: `${tienDoUpload}%` }}
                />
              </div>
            </div>
          )}

          <div>
            <Button
              type="submit"
              variant={fileDangChonLa3D ? "cobalt" : "primary"}
              disabled={dangUpload || !file}
              className="!rounded-pill"
            >
              <Upload size={15} aria-hidden="true" />
              <span>
                {dangUpload
                  ? `Đang upload (${tienDoUpload}%)...`
                  : fileDangChonLa3D
                    ? "Upload mô hình 3D (.glb)"
                    : "Upload hình ảnh 2D"}
              </span>
            </Button>
          </div>
        </div>
      </form>

      {/* MEDIA GALLERY */}
      <div className="mt-9 border-t border-line pt-7">
        <h3 className="font-display text-lg font-bold text-ink-strong">
          Thư viện Media đã tải lên
        </h3>
        <p className="mt-1 text-xs text-muted">
          Ảnh chính hiển thị trên thẻ danh mục; tệp .glb kích hoạt chế độ
          xem 3D tại trang sản phẩm và chi tiết sản phẩm.
        </p>

        {danhSachAnh.length === 0 ? (
          <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface-muted/40 text-center">
            <ImagePlus size={32} className="text-muted-light" aria-hidden="true" />
            <p className="mt-3 font-display text-sm font-bold text-ink-strong">
              Chưa có media nào
            </p>
            <p className="mt-1 text-xs text-muted">
              Hãy tải lên ảnh 2D hoặc mô hình .glb đầu tiên cho thiết kế này.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {danhSachAnh.map((anh) => {
              const dangDatAnhChinh = dangDatAnhChinhId === anh.id;
              const dangXoa = dangXoaId === anh.id;
              const dangXuLy = dangDatAnhChinh || dangXoa;
              const la3D = laMoHinh3D(anh);
              const dangMoXem3D = active3DPreviewId === anh.id;

              return (
                <article
                  key={anh.id}
                  className="overflow-hidden rounded-2xl border border-line bg-surface shadow-subtle"
                >
                  <div className="fs-studio-grid relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-surface-muted">
                    {la3D ? (
                      dangMoXem3D ? (
                        <div className="h-full w-full">
                          <Suspense
                            fallback={
                              <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                                ĐANG TẢI MÔ HÌNH 3D...
                              </div>
                            }
                          >
                            <ProductModelViewer
                              src={anh.duongDanAnh}
                              title={anh.moTaAnh || "Mô hình 3D"}
                              compact
                            />
                          </Suspense>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center px-5 text-center">
                          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-surface-dark text-lime shadow-subtle">
                            <Box size={26} aria-hidden="true" />
                          </div>
                          <p className="mt-3 font-mono text-xs font-bold uppercase tracking-wider text-ink">
                            MÔ HÌNH 3D (.GLB)
                          </p>
                          <button
                            type="button"
                            onClick={() => setActive3DPreviewId(anh.id)}
                            className="fs-tactile mt-3.5 inline-flex items-center gap-1.5 rounded-pill bg-cobalt px-4 py-2 text-xs font-bold text-white shadow-glow-cobalt"
                          >
                            <Box size={13} aria-hidden="true" />
                            <span>Xoay thử 3D</span>
                          </button>
                        </div>
                      )
                    ) : (
                      <img
                        src={anh.duongDanAnh}
                        alt={anh.moTaAnh || "Ảnh sản phẩm"}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    )}

                    {la3D ? (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-pill bg-cobalt px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-glow-cobalt">
                        <Box size={11} aria-hidden="true" />
                        3D GLB
                      </span>
                    ) : (
                      anh.laAnhChinh && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-pill bg-[#C94D14] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-subtle">
                          <Star size={11} fill="currentColor" aria-hidden="true" />
                          ẢNH CHÍNH
                        </span>
                      )
                    )}

                    {la3D && dangMoXem3D && (
                      <button
                        type="button"
                        onClick={() => setActive3DPreviewId(null)}
                        className="fs-tactile absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-pill border border-line bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink shadow-subtle"
                      >
                        <EyeOff size={12} aria-hidden="true" />
                        <span>Đóng 3D</span>
                      </button>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="line-clamp-2 min-h-10 font-display text-sm font-bold text-ink-strong">
                      {anh.moTaAnh || "Không có mô tả"}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-muted">
                      <span>Thứ tự: {anh.thuTuHienThi}</span>
                      <span>{hienThiNgay(anh.ngayTao)}</span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {!la3D && !anh.laAnhChinh && (
                        <Button
                          type="button"
                          variant="outline"
                          size="small"
                          disabled={dangXuLy}
                          onClick={() => xuLyDatAnhChinh(anh)}
                          className="flex-1"
                        >
                          <Star size={13} aria-hidden="true" />
                          <span>
                            {dangDatAnhChinh ? "Đang đặt..." : "Đặt ảnh chính"}
                          </span>
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="danger"
                        size="small"
                        disabled={dangXuLy}
                        onClick={() => xuLyXoaAnh(anh)}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                        <span>{dangXoa ? "Đang xóa..." : "Xóa"}</span>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(anhCanXoa)}
        onClose={() => setAnhCanXoa(null)}
        onConfirm={xacNhanXoaAnh}
        title={
          laMoHinh3D(anhCanXoa)
            ? "Xóa mô hình 3D sản phẩm?"
            : "Xóa hình ảnh sản phẩm?"
        }
        description={
          anhCanXoa
            ? laMoHinh3D(anhCanXoa)
              ? "Bạn có chắc chắn muốn xóa mô hình 3D (.glb) này khỏi sản phẩm?"
              : `Bạn có chắc chắn muốn xóa hình ảnh này${anhCanXoa.laAnhChinh ? " (đang là ảnh chính)" : ""}?`
            : ""
        }
        confirmLabel={laMoHinh3D(anhCanXoa) ? "Xóa mô hình 3D" : "Xóa hình ảnh"}
        loading={Boolean(dangXoaId)}
      />
    </section>
  );
}
