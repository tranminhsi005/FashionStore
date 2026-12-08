import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Box, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Tilt3DCard } from "../../components/ui";

export default function DangKyPage() {
  const navigate = useNavigate();
  const { dangKy } = useAuth();

  const [hoTen, setHoTen] = useState("");
  const [email, setEmail] = useState("");
  const [soDienThoai, setSoDienThoai] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [loi, setLoi] = useState("");
  const [dangGui, setDangGui] = useState(false);

  async function xuLySubmit(event) {
    event.preventDefault();
    setLoi("");

    if (hoTen.trim().length < 2) {
      setLoi("Họ tên phải có ít nhất 2 ký tự.");
      return;
    }

    if (matKhau.length < 8) {
      setLoi("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    if (matKhau !== xacNhanMatKhau) {
      setLoi("Mật khẩu xác nhận không trùng khớp.");
      return;
    }

    setDangGui(true);

    try {
      await dangKy({
        hoTen: hoTen.trim(),
        email: email.trim(),
        matKhau,
        soDienThoai: soDienThoai.trim(),
      });

      navigate("/dang-nhap", {
        replace: true,
        state: {
          message: "Đăng ký tài khoản thành công. Hãy đăng nhập để tiếp tục.",
        },
      });
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGui(false);
    }
  }

  return (
    <main className="fs-studio-grid flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div className="fs-fade-in mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT DESKTOP 3D STUDIO PANEL */}
        <div className="hidden lg:block">
          <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
            <div className="bento-dark fs-studio-grid-dark relative flex h-full flex-col justify-between overflow-hidden p-9">
              <div
                aria-hidden="true"
                className="fs-spin-slow-reverse pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full border border-dashed border-cobalt/40"
              />
              <div>
                <Link
                  to="/"
                  className="fs-tactile inline-flex items-center gap-2 rounded-pill border border-white/15 bg-white/6 px-3.5 py-1.5 text-xs font-semibold text-white/85 hover:border-white/35 hover:text-white"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Về trang sản phẩm</span>
                </Link>

                <div className="mt-10">
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#C94D14] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    <Box size={12} aria-hidden="true" />
                    <span>JOIN THE DROP</span>
                  </span>
                  <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
                    Gia nhập cộng đồng
                    <br />
                    <span className="text-[#F47C2C]">FashionStore.</span>
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
                    Tạo hồ sơ chỉ trong 30 giây để lưu sổ địa chỉ, đặt mua các
                    thiết kế mới nhất và quản lý đơn hàng tiện lợi.
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-[#F6F7DF]/20 pt-5 font-mono text-xs text-[#F6F7DF]/75">
                <span>NEW MEMBER PASS</span>
                <span className="inline-flex items-center gap-1 text-[#F47C2C]">
                  <Sparkles size={12} aria-hidden="true" />
                  FREE ACCESS
                </span>
              </div>
            </div>
          </Tilt3DCard>
        </div>

        {/* RIGHT FORM CARD */}
        <div className="bento-card w-full p-7 sm:p-10">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              title="FashionStore - Trang chủ"
              className="inline-flex items-center gap-2.5"
            >
              <span
                aria-hidden="true"
                className="relative grid h-9 w-9 place-items-center rounded-full bg-[#162A45] font-display text-sm font-bold text-[#F6F7DF]"
              >
                FS
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#FDFEF7] bg-[#C94D14]" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink-strong">
                FASHION<span className="text-[#C94D14]">STORE</span>
              </span>
            </Link>

            <Link
              to="/"
              className="text-xs font-semibold text-muted hover:text-ink lg:hidden"
            >
              Trang chủ
            </Link>
          </div>

          <div className="mt-6">
            <p className="eyebrow">NEW MEMBER</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
              Tạo tài khoản
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Điền thông tin bên dưới để kích hoạt tài khoản mua sắm của bạn.
            </p>
          </div>

          {loi && (
            <AlertBanner
              variant="error"
              message={loi}
              onClose={() => setLoi("")}
              className="mt-5"
            />
          )}

          <form onSubmit={xuLySubmit} className="mt-5 space-y-4">
            <Input
              id="hoTen"
              label="Họ và tên"
              type="text"
              value={hoTen}
              onChange={(event) => setHoTen(event.target.value)}
              minLength={2}
              maxLength={150}
              placeholder="Nguyễn Văn A"
              autoComplete="name"
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="email"
                label="Email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="example@gmail.com"
                autoComplete="email"
                required
              />

              <Input
                id="soDienThoai"
                label="Số điện thoại (tùy chọn)"
                type="tel"
                value={soDienThoai}
                onChange={(event) => setSoDienThoai(event.target.value)}
                maxLength={30}
                placeholder="0912345678"
                autoComplete="tel"
              />
            </div>

            <div>
              <label
                htmlFor="matKhau"
                className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
              >
                Mật khẩu
                <span className="ml-0.5 text-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="relative">
                <input
                  id="matKhau"
                  type={hienMatKhau ? "text" : "password"}
                  value={matKhau}
                  onChange={(event) => setMatKhau(event.target.value)}
                  minLength={8}
                  maxLength={128}
                  placeholder="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                  required
                  className="field-control !pr-11"
                />
                <button
                  type="button"
                  onClick={() => setHienMatKhau((prev) => !prev)}
                  aria-label={hienMatKhau ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  aria-pressed={hienMatKhau}
                  className="fs-tactile absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
                >
                  {hienMatKhau ? (
                    <EyeOff size={16} aria-hidden="true" />
                  ) : (
                    <Eye size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <Input
              id="xacNhanMatKhau"
              label="Xác nhận mật khẩu"
              type={hienMatKhau ? "text" : "password"}
              value={xacNhanMatKhau}
              onChange={(event) => setXacNhanMatKhau(event.target.value)}
              placeholder="Nhập lại mật khẩu"
              autoComplete="new-password"
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="large"
                loading={dangGui}
                className="w-full !rounded-pill"
              >
                <span>{dangGui ? "Đang tạo tài khoản..." : "Tạo tài khoản"}</span>
                {!dangGui && <ArrowRight size={16} aria-hidden="true" />}
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Đã có tài khoản?{" "}
            <Link
              to="/dang-nhap"
              className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
