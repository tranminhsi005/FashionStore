import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Tilt3DCard } from "../../components/ui";

export default function DangNhapPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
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
    <main
      style={{ perspective: "1200px" }}
      className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 text-ink"
    >
      <motion.div
        initial={
          reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 24, rotateX: 6, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={
          reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -14, rotateX: -4, scale: 0.97 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[440px]"
      >
        <Tilt3DCard maxTilt={4} className="rounded-card">
          <div className="surface-card w-full p-7 shadow-card sm:p-10">
        {/* Brand */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5"
          aria-label="FashionStore - Trang chủ"
        >
          <span className="grid h-8 w-8 place-items-center rounded-control bg-ink font-display text-lg font-semibold text-white">
            F<span className="text-accent-soft">.</span>
          </span>
          <span className="font-display text-lg font-semibold tracking-[0.14em] text-ink-strong">
            FASHIONSTORE
          </span>
        </Link>

        {/* Heading */}
        <div className="mt-8">
          <p className="eyebrow">Chào mừng trở lại</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-strong sm:text-4xl">
            Đăng nhập
          </h1>
          <p className="mt-2 text-sm text-muted">
            Đăng nhập để tiếp tục mua sắm và theo dõi đơn hàng của bạn.
          </p>
        </div>

        {/* Alerts */}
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

        {/* Form */}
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
            <label
              htmlFor="matKhau"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-secondary"
            >
              Mật khẩu<span className="ml-0.5 text-danger" aria-hidden="true">*</span>
            </label>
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
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-control text-muted transition-colors hover:bg-paper-dark hover:text-ink"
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
            className="w-full"
          >
            <span>{dangGui ? "Đang đăng nhập..." : "Đăng nhập"}</span>
            {!dangGui && <ArrowRight size={16} aria-hidden="true" />}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Chưa có tài khoản?{" "}
          <Link
            to="/dang-ky"
            className="font-semibold text-ink underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
          >
            Đăng ký ngay
          </Link>
        </p>

        <p className="mt-8 border-t border-line pt-5 text-center text-[11px] tracking-wider text-muted-light">
          © 2026 FASHIONSTORE. ALL RIGHTS RESERVED.
        </p>
          </div>
        </Tilt3DCard>
      </motion.div>
    </main>
  );
}
