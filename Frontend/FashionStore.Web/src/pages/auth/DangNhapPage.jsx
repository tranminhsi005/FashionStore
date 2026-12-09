import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Box, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Tilt3DCard } from "../../components/ui";

export default function DangNhapPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { dangNhap } = useAuth();

  const [email, setEmail] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [loi, setLoi] = useState("");
  const [dangGui, setDangGui] = useState(false);

  const thongBao = location.state?.message;

  async function xuLySubmit(event) {
    event.preventDefault();
    setLoi("");
    setDangGui(true);

    try {
      await dangNhap(email, matKhau);
      const duongDanQuayLai = location.state?.from?.pathname || "/";
      navigate(duongDanQuayLai, { replace: true });
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGui(false);
    }
  }

  return (
    <main className="fs-studio-grid flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div className="fs-fade-in mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[1.02fr_0.98fr]">
        {/* LEFT DESKTOP 3D STUDIO PANEL */}
        <div className="hidden lg:block">
          <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
            <div className="bento-dark fs-studio-grid-dark relative flex h-full flex-col justify-between overflow-hidden p-9">
              <div
                aria-hidden="true"
                className="fs-spin-slow pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rounded-full border border-dashed border-[#F47C2C]/30"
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
                    <span>MEMBER ACCESS // SS26</span>
                  </span>
                  <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
                    Mở khóa tủ đồ
                    <br />
                    <span className="text-[#F47C2C]">Neo-Streetwear.</span>
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
                    Lưu giỏ hàng đa thiết bị, đặt đơn tức thì với VietQR / COD và
                    theo dõi hành trình kiện hàng theo thời gian thực.
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-[#F6F7DF]/20 pt-5 font-mono text-xs text-[#F6F7DF]/75">
                <span>FASHIONSTORE STUDIO</span>
                <span className="inline-flex items-center gap-1 text-[#F47C2C]">
                  <Sparkles size={12} aria-hidden="true" />
                  360° READY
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

          <div className="mt-7">
            <p className="eyebrow">WELCOME BACK</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
              Đăng nhập
            </h1>
            <p className="mt-2 text-sm text-muted">
              Tiếp tục khám phá sản phẩm và quản lý đơn hàng của bạn.
            </p>
          </div>

          {thongBao && (
            <AlertBanner variant="success" message={thongBao} className="mt-6" />
          )}
          {loi && (
            <AlertBanner
              variant="error"
              message={loi}
              onClose={() => setLoi("")}
              className="mt-6"
            />
          )}

          <form onSubmit={xuLySubmit} className="mt-6 space-y-5">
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

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="matKhau"
                  className="block text-xs font-bold tracking-wide text-ink-secondary"
                >
                  Mật khẩu
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>

                <Link
                  to="/quen-mat-khau"
                  state={{ email: email.trim() }}
                  className="text-xs font-semibold text-[#C94D14] underline decoration-[#C94D14]/40 underline-offset-4 transition-colors hover:text-[#162A45]"
                >
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="matKhau"
                  type={hienMatKhau ? "text" : "password"}
                  value={matKhau}
                  onChange={(event) => setMatKhau(event.target.value)}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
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

            <Button
              type="submit"
              variant="primary"
              size="large"
              loading={dangGui}
              className="w-full !rounded-pill"
            >
              <span>{dangGui ? "Đang đăng nhập..." : "Đăng nhập ngay"}</span>
              {!dangGui && <ArrowRight size={16} aria-hidden="true" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Chưa có tài khoản?{" "}
            <Link
              to="/dang-ky"
              className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              Đăng ký thành viên mới
            </Link>
          </p>

          <p className="mt-8 border-t border-line pt-5 text-center font-mono text-[11px] tracking-wider text-muted-light">
            © 2026 FASHIONSTORE
          </p>
        </div>
      </div>
    </main>
  );
}
