import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  MailCheck,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { guiOtpDangKy } from "../../services/authService";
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

function emailHopLe(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export default function DangKyPage() {
  const navigate = useNavigate();
  const { dangKy } = useAuth();

  const [buoc, setBuoc] = useState("form"); // "form" | "otp"
  const [hoTen, setHoTen] = useState("");
  const [email, setEmail] = useState("");
  const [soDienThoai, setSoDienThoai] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");
  const [maOtp, setMaOtp] = useState("");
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

  function kiemTraThongTinDangKy() {
    const emailChuan = email.trim().toLowerCase();

    if (hoTen.trim().length < 2) {
      return "Họ tên phải có ít nhất 2 ký tự.";
    }

    if (!emailHopLe(emailChuan)) {
      return "Vui lòng nhập địa chỉ email hợp lệ (vd: tenban@gmail.com, sinhvien@tgu.edu.vn...).";
    }

    if (!matKhauHopLe(matKhau)) {
      return "Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.";
    }

    if (matKhau !== xacNhanMatKhau) {
      return "Mật khẩu xác nhận không trùng khớp.";
    }

    return "";
  }

  async function xuLyGuiOtp(event) {
    event.preventDefault();
    setLoi("");
    setThongBao("");

    const loiKiemTra = kiemTraThongTinDangKy();
    if (loiKiemTra) {
      setLoi(loiKiemTra);
      return;
    }

    setDangGui(true);

    try {
      const emailChuan = email.trim().toLowerCase();
      const res = await guiOtpDangKy(emailChuan);
      setEmail(emailChuan);
      setMaOtp("");
      setBuoc("otp");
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
      const res = await guiOtpDangKy(email.trim().toLowerCase());
      setDemNguocGiay(60);
      setThongBao(
        res?.message || "Đã gửi lại mã OTP mới tới email của bạn.",
      );
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGuiLaiOtp(false);
    }
  }

  async function xuLyXacNhanVaDangKy(event) {
    event.preventDefault();
    setLoi("");

    const otpChuan = maOtp.trim();
    if (!/^\d{6}$/.test(otpChuan)) {
      setLoi("Vui lòng nhập đủ 6 chữ số OTP được gửi tới email của bạn.");
      return;
    }

    setDangGui(true);

    try {
      await dangKy({
        hoTen: hoTen.trim(),
        email: email.trim().toLowerCase(),
        matKhau,
        soDienThoai: soDienThoai.trim(),
        maOtp: otpChuan,
      });

      navigate("/dang-nhap", {
        replace: true,
        state: {
          message:
            "Xác thực email và đăng ký tài khoản thành công. Hãy đăng nhập để tiếp tục.",
        },
      });
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGui(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div className="fs-fade-in mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT DESKTOP 3D STUDIO PANEL */}
        <div className="hidden lg:block">
          <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
            <div className="bento-dark relative flex h-full flex-col justify-between overflow-hidden p-9">
              <div
                aria-hidden="true"
                className="fs-spin-slow-reverse pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full border border-dashed border-[#FF5B1A]/30"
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
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#FF5B1A] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    <Box size={12} aria-hidden="true" />
                    <span>EMAIL VERIFIED PASS</span>
                  </span>
                  <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
                    Gia nhập cộng đồng
                    <br />
                    <span className="text-[#FF5B1A]">FashionStore.</span>
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
                    Xác thực email qua mã OTP giúp bảo vệ tài khoản và đảm bảo
                    bạn luôn nhận được thông báo đơn hàng theo thời gian thực.
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-[#FAFAF8]/20 pt-5 font-mono text-xs text-[#FAFAF8]/75">
                <span>NEW MEMBER PASS</span>
                <span className="inline-flex items-center gap-1 text-[#FF5B1A]">
                  <Sparkles size={12} aria-hidden="true" />
                  OTP PROTECTED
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
                className="relative grid h-9 w-9 place-items-center rounded-full bg-[#0A1A3C] font-display text-sm font-bold text-[#FAFAF8]"
              >
                FS
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#FAFAF8] bg-[#FF5B1A]" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink-strong">
                FASHION<span className="text-[#FF5B1A]">STORE</span>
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow">
                {buoc === "form" ? "BƯỚC 1 / 2 · THÔNG TIN" : "BƯỚC 2 / 2 · XÁC THỰC OTP"}
              </p>
              <span className="rounded-pill bg-[#0A1A3C]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0A1A3C]">
                Email OTP
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
              {buoc === "form" ? "Tạo tài khoản" : "Nhập mã OTP Email"}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {buoc === "form"
                ? "Điền thông tin và dùng email thật (Gmail, tgu.edu.vn, công việc...) để nhận mã OTP kích hoạt."
                : `Chúng tôi đã gửi mã xác thực gồm 6 chữ số đến ${email}.`}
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

          {buoc === "form" ? (
            <form onSubmit={xuLyGuiOtp} className="mt-5 space-y-4">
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
                  label="Địa chỉ Email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="tenban@gmail.com hoặc sinhvien@tgu.edu.vn"
                  hint="Hỗ trợ Gmail, @tgu.edu.vn và mọi email hợp lệ để nhận OTP"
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
                  <MailCheck size={16} aria-hidden="true" />
                  <span>
                    {dangGui
                      ? "Đang gửi mã OTP..."
                      : "Gửi mã OTP xác thực Email"}
                  </span>
                  {!dangGui && <ArrowRight size={16} aria-hidden="true" />}
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={xuLyXacNhanVaDangKy} className="mt-5 space-y-5">
              <div className="rounded-xl border border-[#0A1A3C]/15 bg-[#FAFAF8] p-4 text-xs text-ink-secondary">
                <p className="font-semibold text-ink">
                  Email nhận mã: <span className="font-mono text-[#FF5B1A]">{email}</span>
                </p>
                <p className="mt-1 text-muted">
                  Mã OTP gồm 6 chữ số có hiệu lực trong 5 phút. Kiểm tra cả thư mục Spam / Quảng cáo nếu chưa thấy trong Hộp thư đến.
                </p>
              </div>

              <div>
                <label
                  htmlFor="maOtpDangKy"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
                >
                  Mã xác thực OTP (6 chữ số)
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="maOtpDangKy"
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
                  className="field-control text-center font-mono text-2xl font-bold tracking-[0.45em] text-[#0A1A3C]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setBuoc("form");
                    setLoi("");
                    setThongBao("");
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0A1A3C] hover:text-[#FF5B1A]"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Sửa thông tin đăng ký</span>
                </button>

                <button
                  type="button"
                  onClick={xuLyGuiLaiOtp}
                  disabled={demNguocGiay > 0 || dangGuiLaiOtp}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#FF5B1A] disabled:cursor-not-allowed disabled:opacity-50"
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

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="large"
                  loading={dangGui}
                  className="w-full !rounded-pill"
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    {dangGui
                      ? "Đang xác thực & tạo tài khoản..."
                      : "Xác thực OTP & Hoàn tất đăng ký"}
                  </span>
                </Button>
              </div>
            </form>
          )}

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
