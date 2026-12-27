import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  KeyRound,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import {
  datLaiMatKhau,
  guiOtpQuenMatKhau,
} from "../../services/authService";
import { useOtpCountdown } from "../../hooks/useOtpCountdown";
import { layThongBaoLoi } from "../../utils/apiError";
import { matKhauHopLe, otpHopLe } from "../../utils/authValidation";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import {
  AuthSplitLayout,
  OtpCodeSection,
  PasswordField,
} from "../../components/auth/AuthFormPrimitives";

export default function QuenMatKhauPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { demNguocGiay, batDauDemNguoc } = useOtpCountdown();

  const [buoc, setBuoc] = useState("email"); // "email" | "reset"
  const [email, setEmail] = useState(location.state?.email || "");
  const authReturnState = {
    ...(location.state?.from ? { from: location.state.from } : {}),
    ...(location.state?.restoreScrollY !== undefined
      ? { restoreScrollY: location.state.restoreScrollY }
      : {}),
  };
  const [maOtp, setMaOtp] = useState("");
  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");
  const [hienMatKhau, setHienMatKhau] = useState(false);

  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [dangGuiLaiOtp, setDangGuiLaiOtp] = useState(false);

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
      const res = await guiOtpQuenMatKhau(email.trim().toLowerCase());
      batDauDemNguoc();
      setThongBao(
        res?.message ||
          "Đã gửi lại mã OTP khôi phục mật khẩu tới email của bạn.",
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
    if (!otpHopLe(otpChuan)) {
      setLoi("Vui lòng nhập đủ 6 chữ số OTP.");
      return;
    }

    if (!matKhauHopLe(matKhauMoi)) {
      setLoi(
        "Mật khẩu mới phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.",
      );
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
          ...authReturnState,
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
    <AuthSplitLayout
      backTo="/dang-nhap"
      backLabel="Quay lại đăng nhập"
      mobileLinkTo="/dang-nhap"
      mobileLinkLabel="Đăng nhập"
      badgeIcon={KeyRound}
      badgeLabel="PASSWORD RECOVERY"
      panelTitleLine1="Khôi phục quyền"
      panelTitleAccent="truy cập nhanh."
      panelDescription="Nhập email tài khoản để nhận mã OTP 6 chữ số. Sau khi đặt lại mật khẩu mới, các phiên đăng nhập cũ sẽ tự động đăng xuất để bảo vệ tài khoản của bạn."
      footerLeft="ACCOUNT SECURITY"
      footerIcon={ShieldCheck}
      footerRight="OTP 6 DIGITS"
    >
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
          <OtpCodeSection
            id="maOtpKhoiPhuc"
            maOtp={maOtp}
            onChangeMaOtp={setMaOtp}
            backLabel="Đổi email khác"
            onBack={() => {
              setBuoc("email");
              setLoi("");
              setThongBao("");
            }}
            onResend={xuLyGuiLaiOtp}
            demNguocGiay={demNguocGiay}
            dangGuiLaiOtp={dangGuiLaiOtp}
          />

          <PasswordField
            id="matKhauMoi"
            label="Mật khẩu mới"
            value={matKhauMoi}
            onChange={(event) => setMatKhauMoi(event.target.value)}
            hienMatKhau={hienMatKhau}
            onToggleHienMatKhau={() => setHienMatKhau((prev) => !prev)}
            minLength={8}
            maxLength={128}
            placeholder="Tối thiểu 8 ký tự (Hoa, thường, số)"
            autoComplete="new-password"
          />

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
                {dangGui
                  ? "Đang cập nhật mật khẩu..."
                  : "Xác nhận & Đặt lại mật khẩu"}
              </span>
            </Button>
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        Nhớ lại mật khẩu rồi?{" "}
        <Link
          to="/dang-nhap"
          state={authReturnState}
          className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
        >
          Đăng nhập ngay
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
