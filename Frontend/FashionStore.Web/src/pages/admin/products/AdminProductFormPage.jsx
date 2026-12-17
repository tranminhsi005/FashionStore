import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import {
  layChiTietSanPhamAdmin,
  layDanhSachDanhMucAdmin,
  layDanhSachThuongHieuAdmin,
  layDanhSachKichCoAdmin,
  layDanhSachMauSacAdmin,
  taoSanPhamAdmin,
  capNhatSanPhamAdmin,
} from "../../../services/adminProductService";
import { layThongBaoLoi } from "../../../utils/apiError";
import AlertBanner from "../../../components/common/AlertBanner";
import Loading from "../../../components/common/Loading";
import Button from "../../../components/common/Button";
import FsDraftBanner from "../../../components/agent/FsDraftBanner";
import { useAiDraft } from "../../../hooks/useAiAgent";

const FORM_SAN_PHAM_MAC_DINH = {
  ten: "",
  danhMucId: "",
  thuongHieuId: "",
  moTa: "",
  chatLieu: "",
  doiTuong: "",
  noiBat: false,
};

function taoBienTheMacDinh() {
  return {
    kichCoId: "",
    mauSacId: "",
    sku: "",
    giaBan: "",
    giaNiemYet: "",
    soLuongTon: "0",
  };
}

export default function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const laChinhSua = Boolean(id);

  const [danhMucs, setDanhMucs] = useState([]);
  const [thuongHieus, setThuongHieus] = useState([]);
  const [kichCos, setKichCos] = useState([]);
  const [mauSacs, setMauSacs] = useState([]);

  const [form, setForm] = useState(FORM_SAN_PHAM_MAC_DINH);
  const [bienThes, setBienThes] = useState([taoBienTheMacDinh()]);

  const [dangTai, setDangTai] = useState(true);
  const [dangLuu, setDangLuu] = useState(false);
  const [loi, setLoi] = useState("");
  const [fsDraftSummary, setFsDraftSummary] = useState("");

  useAiDraft({
    mode: "admin",
    targetTypes: ["admin_product_create_draft", "admin_product_edit_draft"],
    enabled: !dangTai,
    onDraft: (draft) => {
      const p = draft.payload || {};
      setForm((cu) => ({
        ten: p.ten ?? cu.ten,
        danhMucId: p.danhMucId ?? cu.danhMucId,
        thuongHieuId: p.thuongHieuId ?? cu.thuongHieuId,
        moTa: p.moTa ?? cu.moTa,
        chatLieu: p.chatLieu ?? cu.chatLieu,
        doiTuong: p.doiTuong ?? cu.doiTuong,
        noiBat: typeof p.noiBat === "boolean" ? p.noiBat : cu.noiBat,
      }));

      if (!laChinhSua && p.bienTheDauTien && typeof p.bienTheDauTien === "object") {
        const bt = p.bienTheDauTien;
        setBienThes((cu) => {
          const first = cu[0] || taoBienTheMacDinh();
          const updatedFirst = {
            kichCoId: bt.kichCoId ?? first.kichCoId,
            mauSacId: bt.mauSacId ?? first.mauSacId,
            sku: bt.sku ?? first.sku,
            giaBan: bt.giaBan ?? first.giaBan,
            giaNiemYet: bt.giaNiemYet ?? first.giaNiemYet,
            soLuongTon: bt.soLuongTon ?? first.soLuongTon,
          };
          return [updatedFirst, ...cu.slice(1)];
        });
      }
      setFsDraftSummary(draft.summary || "FS đã điền sẵn bản nháp thông tin sản phẩm.");
    },
  });

  useEffect(() => {
    const state = { alive: true };

    async function taiDuLieu() {
      setDangTai(true);
      setLoi("");

      try {
        const ketQua = await Promise.all([
          layDanhSachDanhMucAdmin(),
          layDanhSachThuongHieuAdmin(),
          layDanhSachKichCoAdmin(),
          layDanhSachMauSacAdmin(),
          laChinhSua ? layChiTietSanPhamAdmin(id) : Promise.resolve(null),
        ]);

        if (!state.alive) return;

        const [
          danhSachDanhMuc,
          danhSachThuongHieu,
          danhSachKichCo,
          danhSachMauSac,
          sanPham,
        ] = ketQua;

        setDanhMucs(
          Array.isArray(danhSachDanhMuc)
            ? danhSachDanhMuc.filter((item) => item.dangHoatDong !== false)
            : [],
        );
        setThuongHieus(
          Array.isArray(danhSachThuongHieu)
            ? danhSachThuongHieu.filter((item) => item.dangHoatDong === true)
            : [],
        );
        setKichCos(
          Array.isArray(danhSachKichCo)
            ? danhSachKichCo.filter((item) => item.dangHoatDong === true)
            : [],
        );
        setMauSacs(
          Array.isArray(danhSachMauSac)
            ? danhSachMauSac.filter((item) => item.dangHoatDong === true)
            : [],
        );

        if (laChinhSua && sanPham) {
          setForm({
            ten: sanPham.ten || "",
            danhMucId: sanPham.danhMucId || "",
            thuongHieuId: sanPham.thuongHieuId || "",
            moTa: sanPham.moTa || "",
            chatLieu: sanPham.chatLieu || "",
            doiTuong: sanPham.doiTuong || "",
            noiBat: Boolean(sanPham.noiBat),
          });
        }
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
  }, [id, laChinhSua]);

  function capNhatForm(tenTruong, giaTri) {
    setForm((formCu) => ({ ...formCu, [tenTruong]: giaTri }));
  }

  function capNhatBienThe(index, tenTruong, giaTri) {
    setBienThes((danhSachCu) =>
      danhSachCu.map((item, viTri) =>
        viTri !== index ? item : { ...item, [tenTruong]: giaTri },
      ),
    );
  }

  function themDongBienThe() {
    setBienThes((danhSachCu) => [...danhSachCu, taoBienTheMacDinh()]);
  }

  function xoaDongBienThe(index) {
    setBienThes((danhSachCu) => {
      if (danhSachCu.length <= 1) return danhSachCu;
      return danhSachCu.filter((_, viTri) => viTri !== index);
    });
  }

  function kiemTraDuLieu() {
    const ten = form.ten.trim();

    if (ten.length < 2 || ten.length > 250) {
      return "Tên sản phẩm phải từ 2 đến 250 ký tự.";
    }
    if (!form.danhMucId) {
      return "Vui lòng chọn danh mục sản phẩm.";
    }
    if (form.chatLieu.trim().length > 200) {
      return "Chất liệu không được vượt quá 200 ký tự.";
    }
    if (laChinhSua) {
      return "";
    }
    if (bienThes.length === 0) {
      return "Sản phẩm phải có ít nhất một biến thể.";
    }

    const danhSachSku = new Set();
    const danhSachToHop = new Set();

    for (let i = 0; i < bienThes.length; i += 1) {
      const bienThe = bienThes[i];
      const sku = bienThe.sku.trim();

      if (!sku) {
        return `Biến thể ${i + 1}: SKU không được để trống.`;
      }
      if (sku.length > 100) {
        return `Biến thể ${i + 1}: SKU không được vượt quá 100 ký tự.`;
      }

      const skuChuanHoa = sku.toLowerCase();
      if (danhSachSku.has(skuChuanHoa)) {
        return `SKU "${sku}" đang bị trùng trong form.`;
      }
      danhSachSku.add(skuChuanHoa);

      if (
        bienThe.giaBan === "" ||
        !Number.isFinite(Number(bienThe.giaBan)) ||
        Number(bienThe.giaBan) < 0
      ) {
        return `Biến thể ${i + 1}: Giá bán không hợp lệ.`;
      }

      if (
        bienThe.giaNiemYet !== "" &&
        (!Number.isFinite(Number(bienThe.giaNiemYet)) ||
          Number(bienThe.giaNiemYet) < Number(bienThe.giaBan))
      ) {
        return `Biến thể ${i + 1}: Giá niêm yết phải lớn hơn hoặc bằng giá bán.`;
      }

      const soLuongTon = Number(bienThe.soLuongTon);
      if (!Number.isInteger(soLuongTon) || soLuongTon < 0) {
        return `Biến thể ${i + 1}: Số lượng tồn phải là số nguyên không âm.`;
      }

      const toHop = `${bienThe.kichCoId || "null"}_${bienThe.mauSacId || "null"}`;
      if (danhSachToHop.has(toHop)) {
        return `Biến thể ${i + 1}: Tổ hợp kích cỡ và màu sắc đang bị trùng.`;
      }
      danhSachToHop.add(toHop);
    }

    return "";
  }

  async function xuLyLuuSanPham(event) {
    event.preventDefault();
    if (dangLuu) return;

    setLoi("");
    const thongBaoLoi = kiemTraDuLieu();
    if (thongBaoLoi) {
      setLoi(thongBaoLoi);
      return;
    }

    const thongTinCoBan = {
      ten: form.ten.trim(),
      danhMucId: form.danhMucId,
      thuongHieuId: form.thuongHieuId || null,
      moTa: form.moTa.trim() || null,
      chatLieu: form.chatLieu.trim() || null,
      doiTuong: form.doiTuong || null,
      noiBat: form.noiBat,
    };

    setDangLuu(true);

    try {
      let ketQua;
      if (laChinhSua) {
        ketQua = await capNhatSanPhamAdmin(id, thongTinCoBan);
      } else {
        const danhSachBienThe = bienThes.map((item) => ({
          kichCoId: item.kichCoId || null,
          mauSacId: item.mauSacId || null,
          sku: item.sku.trim(),
          giaBan: Number(item.giaBan),
          giaNiemYet: item.giaNiemYet === "" ? null : Number(item.giaNiemYet),
          soLuongTon: Number(item.soLuongTon),
        }));

        ketQua = await taoSanPhamAdmin({
          ...thongTinCoBan,
          bienThes: danhSachBienThe,
        });
      }

      const sanPhamId = ketQua?.id || id;
      if (!sanPhamId) {
        navigate("/admin-preview/san-pham", { replace: true });
        return;
      }

      navigate(`/admin-preview/san-pham/${sanPhamId}`, { replace: true });
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangLuu(false);
    }
  }

  if (dangTai) {
    return (
      <div className="bento-card p-10">
        <Loading label="Đang tải dữ liệu biểu mẫu sản phẩm..." />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <Link
          to="/admin-preview/san-pham"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Quay lại danh sách sản phẩm</span>
        </Link>

        <div className="mt-4 border-b border-line pb-5">
          <p className="eyebrow">
            ADMIN // {laChinhSua ? "EDIT PRODUCT" : "NEW PRODUCT"}
          </p>
          <h1 className="section-heading mt-3">
            {laChinhSua ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {laChinhSua
              ? "Cập nhật thông tin cơ bản của sản phẩm."
              : "Tạo sản phẩm mới và khai báo các biến thể ban đầu (tải ảnh & tệp .glb ở bước kế tiếp)."}
          </p>
        </div>
      </div>

      {loi && (
        <AlertBanner
          variant="error"
          message={loi}
          onClose={() => setLoi("")}
        />
      )}

      <FsDraftBanner
        summary={fsDraftSummary}
        onDismiss={() => setFsDraftSummary("")}
      />

      <form onSubmit={xuLyLuuSanPham} className="space-y-7">
        {/* THÔNG TIN CƠ BẢN */}
        <section className="bento-card p-6 md:p-8">
          <div className="mb-6 border-b border-line pb-4">
            <h2 className="font-display text-xl font-bold text-ink-strong">
              Thông tin thiết kế
            </h2>
            <p className="mt-1 text-xs text-muted">
              Nhập tên, mô tả và thông tin phân loại sản phẩm.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Tên sản phẩm <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={250}
                value={form.ten}
                onChange={(event) => capNhatForm("ten", event.target.value)}
                placeholder="Ví dụ: Áo khoác Bomber Streetwear"
                className="field-control"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Danh mục <span className="text-danger">*</span>
              </label>
              <select
                required
                value={form.danhMucId}
                onChange={(event) =>
                  capNhatForm("danhMucId", event.target.value)
                }
                className="field-control"
              >
                <option value="">-- Chọn danh mục --</option>
                {danhMucs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.ten}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Thương hiệu
              </label>
              <select
                value={form.thuongHieuId}
                onChange={(event) =>
                  capNhatForm("thuongHieuId", event.target.value)
                }
                className="field-control"
              >
                <option value="">-- Không chọn thương hiệu --</option>
                {thuongHieus.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.ten}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Chất liệu
              </label>
              <input
                type="text"
                maxLength={200}
                value={form.chatLieu}
                onChange={(event) =>
                  capNhatForm("chatLieu", event.target.value)
                }
                placeholder="Ví dụ: Heavyweight Cotton 320gsm"
                className="field-control"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Đối tượng
              </label>
              <select
                value={form.doiTuong}
                onChange={(event) =>
                  capNhatForm("doiTuong", event.target.value)
                }
                className="field-control"
              >
                <option value="">-- Chưa xác định --</option>
                <option value="nam">Nam</option>
                <option value="nu">Nữ</option>
                <option value="unisex">Unisex</option>
                <option value="tre_em">Trẻ em</option>
                <option value="khac">Khác</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                Mô tả sản phẩm
              </label>
              <textarea
                rows={5}
                value={form.moTa}
                onChange={(event) => capNhatForm("moTa", event.target.value)}
                placeholder="Mô tả chi tiết phom dáng, chất liệu và hướng dẫn bảo quản..."
                className="field-control resize-y leading-6"
              />
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-muted/60 px-4 py-3 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={form.noiBat}
                  onChange={(event) =>
                    capNhatForm("noiBat", event.target.checked)
                  }
                  className="h-4 w-4 accent-ink"
                />
                <span>Đánh dấu sản phẩm nổi bật (HOT DROP)</span>
              </label>
            </div>
          </div>
        </section>

        {/* BIẾN THỂ BAN ĐẦU */}
        {!laChinhSua && (
          <section className="bento-card p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-ink-strong">
                  Biến thể SKU ban đầu
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Sản phẩm phải có ít nhất một biến thể.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="small"
                onClick={themDongBienThe}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Thêm biến thể</span>
              </Button>
            </div>

            <div className="mt-6 space-y-5">
              {bienThes.map((item, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-line bg-surface-muted/50 p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-pill bg-surface-dark px-3 py-1 font-mono text-xs font-bold text-lime">
                      BIẾN THỂ #{index + 1}
                    </span>

                    <button
                      type="button"
                      disabled={bienThes.length <= 1}
                      onClick={() => xoaDongBienThe(index)}
                      className="fs-tactile inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-bold text-danger hover:bg-danger-bg disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Xóa</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                        Kích cỡ
                      </label>
                      <select
                        value={item.kichCoId}
                        onChange={(event) =>
                          capNhatBienThe(index, "kichCoId", event.target.value)
                        }
                        className="field-control"
                      >
                        <option value="">Không chọn</option>
                        {kichCos.map((kichCo) => (
                          <option key={kichCo.id} value={kichCo.id}>
                            {kichCo.tenHienThi}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                        Màu sắc
                      </label>
                      <select
                        value={item.mauSacId}
                        onChange={(event) =>
                          capNhatBienThe(index, "mauSacId", event.target.value)
                        }
                        className="field-control"
                      >
                        <option value="">Không chọn</option>
                        {mauSacs.map((mauSac) => (
                          <option key={mauSac.id} value={mauSac.id}>
                            {mauSac.ten}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                        SKU <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={item.sku}
                        onChange={(event) =>
                          capNhatBienThe(index, "sku", event.target.value)
                        }
                        placeholder="VD: AT-DEN-L"
                        className="field-control font-mono"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                        Giá bán (VNĐ) <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="1000"
                        value={item.giaBan}
                        onChange={(event) =>
                          capNhatBienThe(index, "giaBan", event.target.value)
                        }
                        placeholder="299000"
                        className="field-control font-mono"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                        Giá niêm yết (VNĐ)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={item.giaNiemYet}
                        onChange={(event) =>
                          capNhatBienThe(
                            index,
                            "giaNiemYet",
                            event.target.value,
                          )
                        }
                        placeholder="399000"
                        className="field-control font-mono"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
                        Tồn kho ban đầu <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="1"
                        value={item.soLuongTon}
                        onChange={(event) =>
                          capNhatBienThe(
                            index,
                            "soLuongTon",
                            event.target.value,
                          )
                        }
                        className="field-control font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs leading-6 text-muted">
              SKU phải duy nhất và tổ hợp kích cỡ + màu sắc không được trùng
              lặp. Sau khi tạo sản phẩm, bạn sẽ được chuyển sang trang chi tiết
              để tải ảnh sản phẩm & mô hình .glb.
            </p>
          </section>
        )}

        {laChinhSua && (
          <AlertBanner
            variant="info"
            message="Biểu mẫu này cập nhật thông tin chung của sản phẩm. Để quản lý biến thể hoặc tải ảnh & mô hình .glb, hãy vào trang chi tiết sản phẩm."
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/admin-preview/san-pham"
            className="fs-tactile inline-flex h-11 items-center rounded-pill border border-line-strong bg-surface px-6 text-xs font-bold text-ink hover:border-ink hover:bg-surface-muted"
          >
            Hủy
          </Link>

          <Button
            type="submit"
            variant="primary"
            size="large"
            loading={dangLuu}
            className="!rounded-pill"
          >
            <Save size={15} aria-hidden="true" />
            <span>
              {dangLuu
                ? "Đang lưu..."
                : laChinhSua
                  ? "Lưu thay đổi"
                  : "Tạo sản phẩm & Tải Media"}
            </span>
          </Button>
        </div>
      </form>
    </div>
  );
}
