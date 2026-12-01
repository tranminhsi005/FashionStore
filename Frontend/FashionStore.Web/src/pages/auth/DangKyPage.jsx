import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Tilt3DCard } from "../../components/ui";

export default function DangKyPage() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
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
        className="w-full max-w-[460px]"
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
          <p className="eyebrow">Thành viên mới</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-strong sm:text-4xl">
            Tạo tài khoản
          </h1>
          <p className="mt-2 text-sm text-muted">
            Đăng ký tài khoản FashionStore để bắt đầu trải nghiệm mua sắm.
          </p>
        </div>

        {loi && (
          <AlertBanner
            variant="error"
            message={loi}
            onClose={() => setLoi("")}
            className="mt-6"
          />
        )}

        <form onSubmit={xuLySubmit} className="mt-6 space-y-4">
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
            label="Số điện thoại (không bắt buộc)"
            type="tel"
            value={soDienThoai}
            onChange={(event) => setSoDienThoai(event.target.value)}
            maxLength={30}
            placeholder="0912345678"
            autoComplete="tel"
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
              className="w-full"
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
            className="font-semibold text-ink underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
          >
            Đăng nhập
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
