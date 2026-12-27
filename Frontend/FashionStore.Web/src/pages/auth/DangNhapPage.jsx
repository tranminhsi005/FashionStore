import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Box, Sparkles } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { layThongBaoLoi } from "../../utils/apiError";
import { docDichQuayLaiSauDangNhap } from "../../utils/authRedirect";
import AlertBanner from "../../components/common/AlertBanner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import {
  AuthSplitLayout,
  PasswordField,
} from "../../components/auth/AuthFormPrimitives";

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
  const authReturnState = {
    ...(location.state?.from ? { from: location.state.from } : {}),
    ...(location.state?.restoreScrollY !== undefined
      ? { restoreScrollY: location.state.restoreScrollY }
      : {}),
  };

  async function xuLySubmit(event) {
    event.preventDefault();
    setLoi("");
    setDangGui(true);

    try {
      await dangNhap(email, matKhau);
      const dich = docDichQuayLaiSauDangNhap(location.state);
      navigate(dich.to, { replace: true, state: dich.state });
    } catch (error) {
      setLoi(layThongBaoLoi(error));
    } finally {
      setDangGui(false);
    }
  }

  return (
    <AuthSplitLayout
      badgeIcon={Box}
      badgeLabel="MEMBER ACCESS // SS26"
      panelTitleLine1="Mở khóa tủ đồ"
      panelTitleAccent="Neo-Streetwear."
      panelDescription="Lưu giỏ hàng đa thiết bị, đặt đơn tức thì với VietQR / COD và theo dõi hành trình kiện hàng theo thời gian thực."
      panelDescriptionClassName="text-white/70"
      footerLeft="FASHIONSTORE STUDIO"
      footerIcon={Sparkles}
      footerRight="360° READY"
    >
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

        <PasswordField
          id="matKhau"
          label="Mật khẩu"
          value={matKhau}
          onChange={(event) => setMatKhau(event.target.value)}
          hienMatKhau={hienMatKhau}
          onToggleHienMatKhau={() => setHienMatKhau((prev) => !prev)}
          placeholder="Nhập mật khẩu"
          autoComplete="current-password"
          labelAction={
            <Link
              to="/quen-mat-khau"
              state={{ ...authReturnState, email: email.trim() }}
              className="text-xs font-semibold text-[#FF5B1A] underline decoration-[#FF5B1A]/40 underline-offset-4 transition-colors hover:text-[#0A1A3C]"
            >
              Quên mật khẩu?
            </Link>
          }
        />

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
          state={authReturnState}
          className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
        >
          Đăng ký thành viên mới
        </Link>
      </p>

      <p className="mt-8 border-t border-line pt-5 text-center font-mono text-[11px] tracking-wider text-muted-light">
        © 2026 FASHIONSTORE
      </p>
    </AuthSplitLayout>
  );
}
