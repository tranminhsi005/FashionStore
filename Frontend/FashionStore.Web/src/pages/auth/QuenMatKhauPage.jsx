import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  datLaiMatKhau,
  guiOtpQuenMatKhau,
} from "../../services/authService";
import { layThongBaoLoi } from "../../utils/apiError";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Tilt3DCard } from "../../components/ui";

function matKhauHopLe(matKhau) {
  return (
    matKhau.length >= 8 &&
    /[A-Z]/.test(matKhau) &&
    /[a-z]/.test(matKhau) &&
    /[0-9]/.test(matKhau)
  );
}

export default function QuenMatKhauPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [buoc, setBuoc] = useState("email"); // "email" | "reset"
  const [email, setEmail] = useState(location.state?.email || "");
  const [maOtp, setMaOtp] = useState("");
  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");
  const [hienMatKhau, setHienMatKhau] = useState(false);

  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [dangGuiLaiOtp, setDangGuiLaiOtp] = useState(false);
  const [demNguocGiay, setDemNguocGiay] = useState(0);

  useEffect(() => {
    if (demNguocGiay <= 0) return undefined;
    const timer = setTimeout(() => {
      setDemNguocGiay((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [demNguocGiay]);

  async function xuLyGuiOtp(event) {
    event.preventDefault();
    setLoi("");
    setThongBao("");

    const emailChuan = email.trim().toLowerCase();
    if (!emailChuan) {
      setLoi("Vui lòng nhập email đã đăng ký tài khoản.");
      return;
    }

    setDangGui(true);

    try {
      const res = await guiOtpQuenMatKhau(emailChuan);
      setEmail(emailChuan);
      setMaOtp("");
      setBuoc("reset");
      setDemNguocGiay(60);
      setThongBao(
        res?.message ||
          `Mã OTP 6 chữ số đã được gửi tới ${emailChuan}. Vui lòng kiểm tra hộp thư hoặc thư rác.`,
      );
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGui(false);
    }
  }

  async function xuLyGuiLaiOtp() {
    if (demNguocGiay > 0 || dangGuiLaiOtp) return;
    setLoi("");
    setThongBao("");
    setDangGuiLaiOtp(true);

    try {
      const res = await guiOtpQuenMatKhau(email.trim().toLowerCase());
      setDemNguocGiay(60);
      setThongBao(
        res?.message || "Đã gửi lại mã OTP khôi phục mật khẩu tới email của bạn.",
      );
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGuiLaiOtp(false);
    }
  }

  async function xuLyDatLaiMatKhau(event) {
    event.preventDefault();
    setLoi("");

    const otpChuan = maOtp.trim();
    if (!/^\d{6}$/.test(otpChuan)) {
      setLoi("Vui lòng nhập đủ 6 chữ số OTP.");
      return;
    }

    if (!matKhauHopLe(matKhauMoi)) {
      setLoi("Mật khẩu mới phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.");
      return;
    }

    if (matKhauMoi !== xacNhanMatKhau) {
      setLoi("Mật khẩu mới xác nhận không trùng khớp.");
      return;
    }

    setDangGui(true);

    try {
      const res = await datLaiMatKhau({
        email: email.trim().toLowerCase(),
        maOtp: otpChuan,
        matKhauMoi,
      });

      navigate("/dang-nhap", {
        replace: true,
        state: {
          message:
            res?.message ||
            "Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.",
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
      <div className="fs-fade-in mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[1.02fr_0.98fr]">
        {/* LEFT DESKTOP STUDIO PANEL */}
        <div className="hidden lg:block">
          <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
            <div className="bento-dark fs-studio-grid-dark relative flex h-full flex-col justify-between overflow-hidden p-9">
              <div
                aria-hidden="true"
                className="fs-spin-slow pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rounded-full border border-dashed border-[#F47C2C]/30"
              />
              <div>
                <Link
                  to="/dang-nhap"
                  className="fs-tactile inline-flex items-center gap-2 rounded-pill border border-white/15 bg-white/6 px-3.5 py-1.5 text-xs font-semibold text-white/85 hover:border-white/35 hover:text-white"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Quay lại đăng nhập</span>
                </Link>

                <div className="mt-10">
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#C94D14] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    <KeyRound size={12} aria-hidden="true" />
                    <span>PASSWORD RECOVERY</span>
                  </span>
                  <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
                    Khôi phục quyền
                    <br />
                    <span className="text-[#F47C2C]">truy cập nhanh.</span>
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
                    Nhập email tài khoản để nhận mã OTP 6 chữ số. Sau khi đặt
                    lại mật khẩu mới, các phiên đăng nhập cũ sẽ tự động đăng xuất
                    để bảo vệ tài khoản của bạn.
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-[#F6F7DF]/20 pt-5 font-mono text-xs text-[#F6F7DF]/75">
                <span>ACCOUNT SECURITY</span>
                <span className="inline-flex items-center gap-1 text-[#F47C2C]">
                  <ShieldCheck size={12} aria-hidden="true" />
                  OTP 6 DIGITS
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
              to="/dang-nhap"
              className="text-xs font-semibold text-muted hover:text-ink lg:hidden"
            >
              Đăng nhập
            </Link>
          </div>

          <div className="mt-7">
            <p className="eyebrow">
              {buoc === "email"
                ? "BƯỚC 1 / 2 · NHẬP EMAIL"
                : "BƯỚC 2 / 2 · XÁC THỰC & ĐỔI MẬT KHẨU"}
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
              {buoc === "email" ? "Quên mật khẩu" : "Đặt lại mật khẩu"}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {buoc === "email"
                ? "Nhập địa chỉ email tài khoản để nhận mã OTP đặt lại mật khẩu."
                : `Nhập mã OTP đã gửi tới ${email} cùng mật khẩu mới của bạn.`}
            </p>
          </div>

          {thongBao && (
            <AlertBanner
              variant="success"
              message={thongBao}
              onClose={() => setThongBao("")}
              className="mt-5"
            />
          )}

          {loi && (
            <AlertBanner
              variant="error"
              message={loi}
              onClose={() => setLoi("")}
              className="mt-5"
            />
          )}

          {buoc === "email" ? (
            <form onSubmit={xuLyGuiOtp} className="mt-6 space-y-5">
              <Input
                id="emailKhoiPhuc"
                label="Email tài khoản"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="example@gmail.com"
                autoComplete="email"
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="large"
                loading={dangGui}
                className="w-full !rounded-pill"
              >
                <MailCheck size={16} aria-hidden="true" />
                <span>
                  {dangGui ? "Đang gửi mã OTP..." : "Gửi mã OTP khôi phục"}
                </span>
                {!dangGui && <ArrowRight size={16} aria-hidden="true" />}
              </Button>
            </form>
          ) : (
            <form onSubmit={xuLyDatLaiMatKhau} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="maOtpKhoiPhuc"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
                >
                  Mã xác thực OTP (6 chữ số)
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="maOtpKhoiPhuc"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={maOtp}
                  onChange={(event) =>
                    setMaOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  required
                  className="field-control text-center font-mono text-2xl font-bold tracking-[0.45em] text-[#162A45]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setBuoc("email");
                    setLoi("");
                    setThongBao("");
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#162A45] hover:text-[#C94D14]"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Đổi email khác</span>
                </button>

                <button
                  type="button"
                  onClick={xuLyGuiLaiOtp}
                  disabled={demNguocGiay > 0 || dangGuiLaiOtp}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#C94D14] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={13}
                    className={dangGuiLaiOtp ? "animate-spin" : ""}
                    aria-hidden="true"
                  />
                  <span>
                    {demNguocGiay > 0
                      ? `Gửi lại OTP sau ${demNguocGiay}s`
                      : dangGuiLaiOtp
                        ? "Đang gửi lại..."
                        : "Gửi lại mã OTP"}
                  </span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="matKhauMoi"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
                >
                  Mật khẩu mới
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="matKhauMoi"
                    type={hienMatKhau ? "text" : "password"}
                    value={matKhauMoi}
                    onChange={(event) => setMatKhauMoi(event.target.value)}
                    minLength={8}
                    maxLength={128}
                    placeholder="Tối thiểu 8 ký tự (Hoa, thường, số)"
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
                id="xacNhanMatKhauMoi"
                label="Xác nhận mật khẩu mới"
                type={hienMatKhau ? "text" : "password"}
                value={xacNhanMatKhau}
                onChange={(event) => setXacNhanMatKhau(event.target.value)}
                placeholder="Nhập lại mật khẩu mới"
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
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>
                    {dangGui ? "Đang cập nhật mật khẩu..." : "Xác nhận & Đặt lại mật khẩu"}
                  </span>
                </Button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted">
            Nhớ lại mật khẩu rồi?{" "}
            <Link
              to="/dang-nhap"
              className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
