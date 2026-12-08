import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  MapPin,
  LogOut,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { formatDate } from "../../utils/formatDate";
import Loading from "../../components/common/Loading";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";

function layTenVaiTro(vaiTro) {
  if (vaiTro === "quan_tri_vien") return "Quản trị viên";
  if (vaiTro === "khach_hang") return "Khách hàng";
  return vaiTro;
}

export default function AccountPage() {
  const navigate = useNavigate();
  const { nguoiDung, dangKhoiTao, coVaiTro, dangXuat } = useAuth();
  const laQuanTri = coVaiTro("quan_tri_vien");

  async function xuLyDangXuat() {
    await dangXuat();
    navigate("/", { replace: true });
  }

  if (dangKhoiTao) {
    return (
      <div className="container-shell py-20">
        <Loading label="Đang tải thông tin tài khoản..." />
      </div>
    );
  }

  if (!nguoiDung) {
    return (
      <div className="container-shell py-20 text-center">
        <div className="bento-card mx-auto max-w-md p-10">
          <h1 className="font-display text-2xl font-bold text-ink-strong">
            Không tìm thấy thông tin tài khoản
          </h1>
          <Link
            to="/dang-nhap"
            className="fs-tactile mt-6 inline-flex h-11 items-center rounded-pill bg-surface-dark px-6 text-sm font-bold text-white hover:bg-primary-hover"
          >
            Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  const chuCaiDau = (nguoiDung.hoTen || nguoiDung.email || "F")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="bg-paper py-8 md:py-12">
      <div className="container-shell max-w-5xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">MEMBER PROFILE</p>
            <h1 className="section-heading mt-3">Tài khoản của tôi</h1>
            <p className="mt-2 text-sm text-muted">
              Quản lý hồ sơ thành viên, đơn hàng và sổ địa chỉ giao hàng.
            </p>
          </div>

          <Button
            variant="outline"
            size="small"
            onClick={xuLyDangXuat}
            className="!rounded-pill"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Đăng xuất</span>
          </Button>
        </div>

        {/* BENTO PROFILE CARD */}
        <section className="bento-dark fs-studio-grid-dark p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-6">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-lime font-display text-2xl font-bold text-ink">
                {chuCaiDau}
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-lime">
                  FASHION3D MEMBER
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  {nguoiDung.hoTen}
                </h2>
              </div>
            </div>

            <StatusBadge label="Đang hoạt động" tone="lime" />
          </div>

          <dl className="grid grid-cols-1 gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                Email
              </dt>
              <dd className="mt-1.5 break-all text-sm font-semibold text-white">
                {nguoiDung.email || "Chưa cập nhật"}
              </dd>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                Số điện thoại
              </dt>
              <dd className="mt-1.5 font-mono text-sm font-semibold text-white">
                {nguoiDung.soDienThoai || "Chưa cập nhật"}
              </dd>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                Ngày tham gia
              </dt>
              <dd className="mt-1.5 font-mono text-sm font-semibold text-white tabular-nums">
                {formatDate(nguoiDung.ngayTao)}
              </dd>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                Vai trò
              </dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {(nguoiDung.vaiTros || []).map((vaiTro) => (
                  <span
                    key={vaiTro}
                    className="rounded-pill bg-white/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-lime"
                  >
                    {layTenVaiTro(vaiTro)}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </section>

        {/* BENTO QUICK ACTIONS */}
        <section className="mt-8">
          <h2 className="mb-4 font-display text-2xl font-bold text-ink-strong">
            Không gian của bạn
          </h2>

          <div
            className={`grid grid-cols-1 gap-4 ${
              laQuanTri ? "md:grid-cols-3" : "sm:grid-cols-3"
            }`}
          >
            <Link
              to="/don-hang"
              className="group bento-card flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-ink/25"
            >
              <div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cobalt-soft text-cobalt transition-colors group-hover:bg-cobalt group-hover:text-white">
                  <Package size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-ink-strong">
                  Đơn hàng của tôi
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Theo dõi trạng thái vận chuyển, quét VietQR và quản lý lịch sử
                  đặt hàng.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-cobalt">
                <span>Xem đơn hàng</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/dia-chi"
              className="group bento-card flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-ink/25"
            >
              <div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                  <MapPin size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-ink-strong">
                  Sổ địa chỉ
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Thêm, chỉnh sửa và thiết lập địa chỉ nhận hàng mặc định khi
                  checkout.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-accent">
                <span>Quản lý địa chỉ</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            {laQuanTri ? (
              <Link
                to="/admin-preview"
                className="group bento-dark flex flex-col justify-between p-6 transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-ink">
                    <ShieldCheck size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    Creator Console
                  </h3>
                  <p className="mt-2 text-sm text-white/70">
                    Quản trị sản phẩm, tải lên mô hình .glb 3D, tồn kho và xử lý
                    đơn hàng.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-lime">
                  <span>Mở Console</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <Link
                to="/gio-hang"
                className="group bento-card flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-ink/25"
              >
                <div>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-surface-muted text-ink transition-colors group-hover:bg-surface-dark group-hover:text-lime">
                    <ShoppingBag size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink-strong">
                    Giỏ hàng
                  </h3>
                  <p className="mt-2 text-sm text-muted">
                    Kiểm tra các thiết kế đang lưu trong giỏ và tiến hành thanh
                    toán nhanh.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <span>Mở giỏ hàng</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
