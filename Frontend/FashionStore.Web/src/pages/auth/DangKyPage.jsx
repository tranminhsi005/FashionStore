import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  MailCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { guiOtpDangKy } from "../../services/authService";
import { useOtpCountdown } from "../../hooks/useOtpCountdown";
import { layThongBaoLoi } from "../../utils/apiError";
import {
  emailHopLe,
  matKhauHopLe,
  otpHopLe,
} from "../../utils/authValidation";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import {
  AuthSplitLayout,
  OtpCodeSection,
  PasswordField,
} from "../../components/auth/AuthFormPrimitives";

export default function DangKyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { dangKy } = useAuth();
  const { demNguocGiay, batDauDemNguoc } = useOtpCountdown();

  const authReturnState = {
    ...(location.state?.from ? { from: location.state.from } : {}),
    ...(location.state?.restoreScrollY !== undefined
      ? { restoreScrollY: location.state.restoreScrollY }
      : {}),
  };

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
      batDauDemNguoc();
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
      batDauDemNguoc();
      setThongBao(res?.message || "Đã gửi lại mã OTP mới tới email của bạn.");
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
    if (!otpHopLe(otpChuan)) {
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
          ...authReturnState,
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
    <AuthSplitLayout
      gridColsClass="lg:grid-cols-[0.95fr_1.05fr]"
      ringClassName="fs-spin-slow-reverse pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full border border-dashed border-[#FF5B1A]/30"
      badgeIcon={Box}
      badgeLabel="EMAIL VERIFIED PASS"
      panelTitleLine1="Gia nhập cộng đồng"
      panelTitleAccent="FashionStore."
      panelDescription="Xác thực email qua mã OTP giúp bảo vệ tài khoản và đảm bảo bạn luôn nhận được thông báo đơn hàng theo thời gian thực."
      footerLeft="NEW MEMBER PASS"
      footerIcon={Sparkles}
      footerRight="OTP PROTECTED"
    >
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">
            {buoc === "form"
              ? "BƯỚC 1 / 2 · THÔNG TIN"
              : "BƯỚC 2 / 2 · XÁC THỰC OTP"}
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

          <PasswordField
            id="matKhau"
            label="Mật khẩu"
            value={matKhau}
            onChange={(event) => setMatKhau(event.target.value)}
            hienMatKhau={hienMatKhau}
            onToggleHienMatKhau={() => setHienMatKhau((prev) => !prev)}
            minLength={8}
            maxLength={128}
            placeholder="Tối thiểu 8 ký tự (Hoa, thường, số)"
            autoComplete="new-password"
          />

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
              Email nhận mã:{" "}
              <span className="font-mono text-[#FF5B1A]">{email}</span>
            </p>
            <p className="mt-1 text-muted">
              Mã OTP gồm 6 chữ số có hiệu lực trong 5 phút. Kiểm tra cả thư mục
              Spam / Quảng cáo nếu chưa thấy trong Hộp thư đến.
            </p>
          </div>

          <OtpCodeSection
            id="maOtpDangKy"
            maOtp={maOtp}
            onChangeMaOtp={setMaOtp}
            backLabel="Sửa thông tin đăng ký"
            onBack={() => {
              setBuoc("form");
              setLoi("");
              setThongBao("");
            }}
            onResend={xuLyGuiLaiOtp}
            demNguocGiay={demNguocGiay}
            dangGuiLaiOtp={dangGuiLaiOtp}
          />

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
          state={authReturnState}
          className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
        >
          Đăng nhập
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
