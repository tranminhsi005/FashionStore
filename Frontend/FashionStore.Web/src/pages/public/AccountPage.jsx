import { Link, useNavigate } from "react-router-dom";
import { Package, MapPin, LogOut, ArrowRight } from "lucide-react";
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
  const { nguoiDung, dangKhoiTao, dangXuat } = useAuth();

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
        <div className="surface-card mx-auto max-w-md p-10">
          <h1 className="font-display text-2xl font-semibold text-ink-strong">
            Không tìm thấy thông tin tài khoản
          </h1>
          <Link
            to="/dang-nhap"
            className="mt-6 inline-flex h-11 items-center rounded-control bg-ink px-6 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper py-10 md:py-14">
      <div className="container-shell max-w-5xl">
        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow">Hồ sơ thành viên</p>
            <h1 className="section-heading mt-2">Tài khoản của tôi</h1>
            <p className="mt-2 text-sm text-muted">
              Quản lý thông tin cá nhân, đơn hàng và sổ địa chỉ giao hàng của bạn.
            </p>
          </div>

          <Button variant="outline" size="small" onClick={xuLyDangXuat}>
            <LogOut size={14} aria-hidden="true" />
            <span>Đăng xuất</span>
          </Button>
        </div>

        {/* PERSONAL INFO */}
        <section className="surface-card p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Thông tin cá nhân
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink-strong sm:text-3xl">
                {nguoiDung.hoTen}
              </h2>
            </div>
            <StatusBadge label="Đang hoạt động" tone="success" />
          </div>

          <dl className="grid grid-cols-1 gap-6 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted">Họ và tên</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {nguoiDung.hoTen || "Chưa cập nhật"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-muted">Email</dt>
              <dd className="mt-1 break-all text-sm font-semibold text-ink">
                {nguoiDung.email || "Chưa cập nhật"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-muted">Số điện thoại</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {nguoiDung.soDienThoai || "Chưa cập nhật"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-muted">Ngày tham gia</dt>
              <dd className="mt-1 text-sm font-semibold text-ink tabular-nums">
                {formatDate(nguoiDung.ngayTao)}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-muted">Loại tài khoản</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {(nguoiDung.vaiTros || []).map((vaiTro) => (
                  <StatusBadge
                    key={vaiTro}
                    label={layTenVaiTro(vaiTro)}
                    tone="accent"
                    showDot={false}
                  />
                ))}
              </dd>
            </div>
          </dl>
        </section>

        {/* QUICK LINKS */}
        <section className="mt-8">
          <h2 className="mb-4 font-display text-2xl font-semibold text-ink-strong">
            Quản lý mua sắm
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              to="/don-hang"
              className="group surface-card flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card"
            >
              <div>
                <span className="grid h-10 w-10 place-items-center rounded-control border border-line bg-paper-dark text-ink transition-colors group-hover:border-accent/40 group-hover:text-accent">
                  <Package size={18} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-ink-strong">
                  Đơn hàng của tôi
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Theo dõi trạng thái vận chuyển, xem chi tiết và quản lý lịch sử đơn hàng.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink group-hover:text-accent">
                <span>Xem đơn hàng</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/dia-chi"
              className="group surface-card flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card"
            >
              <div>
                <span className="grid h-10 w-10 place-items-center rounded-control border border-line bg-paper-dark text-ink transition-colors group-hover:border-accent/40 group-hover:text-accent">
                  <MapPin size={18} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-ink-strong">
                  Địa chỉ giao hàng
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Thêm, chỉnh sửa, xóa và thiết lập địa chỉ nhận hàng mặc định.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink group-hover:text-accent">
                <span>Quản lý địa chỉ</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
