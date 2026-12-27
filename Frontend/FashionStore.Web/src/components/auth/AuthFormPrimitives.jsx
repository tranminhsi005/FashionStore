import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, RefreshCw } from "lucide-react";
import { locChuSoOtp } from "../../utils/authValidation";
import { Tilt3DCard } from "../ui";

export function AuthSplitLayout({
  gridColsClass = "lg:grid-cols-[1.02fr_0.98fr]",
  ringClassName = "fs-spin-slow pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rounded-full border border-dashed border-[#FF5B1A]/30",
  backTo = "/",
  backLabel = "Về trang sản phẩm",
  mobileLinkTo = "/",
  mobileLinkLabel = "Trang chủ",
  badgeIcon: BadgeIcon,
  badgeLabel,
  panelTitleLine1,
  panelTitleAccent,
  panelDescription,
  panelDescriptionClassName = "text-white/75",
  footerLeft,
  footerIcon: FooterIcon,
  footerRight,
  children,
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div
        className={`fs-fade-in mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 ${gridColsClass}`}
      >
        <div className="hidden lg:block">
          <Tilt3DCard maxTilt={5} className="h-full rounded-bento">
            <div className="bento-dark relative flex h-full flex-col justify-between overflow-hidden p-9">
              <div aria-hidden="true" className={ringClassName} />
              <div>
                <Link
                  to={backTo}
                  className="fs-tactile inline-flex items-center gap-2 rounded-pill border border-white/15 bg-white/6 px-3.5 py-1.5 text-xs font-semibold text-white/85 hover:border-white/35 hover:text-white"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>{backLabel}</span>
                </Link>

                <div className="mt-10">
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#FF5B1A] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    <BadgeIcon size={12} aria-hidden="true" />
                    <span>{badgeLabel}</span>
                  </span>
                  <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
                    {panelTitleLine1}
                    <br />
                    <span className="text-[#FF5B1A]">{panelTitleAccent}</span>
                  </h2>
                  <p
                    className={`mt-4 max-w-sm text-sm leading-relaxed ${panelDescriptionClassName}`}
                  >
                    {panelDescription}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-[#FAFAF8]/20 pt-5 font-mono text-xs text-[#FAFAF8]/75">
                <span>{footerLeft}</span>
                <span className="inline-flex items-center gap-1 text-[#FF5B1A]">
                  <FooterIcon size={12} aria-hidden="true" />
                  {footerRight}
                </span>
              </div>
            </div>
          </Tilt3DCard>
        </div>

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
              to={mobileLinkTo}
              className="text-xs font-semibold text-muted hover:text-ink lg:hidden"
            >
              {mobileLinkLabel}
            </Link>
          </div>

          {children}
        </div>
      </div>
    </main>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  hienMatKhau,
  onToggleHienMatKhau,
  placeholder,
  autoComplete,
  minLength,
  maxLength,
  required = true,
  labelAction = null,
}) {
  const labelContent = (
    <>
      {label}
      {required && (
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      )}
    </>
  );

  return (
    <div>
      {labelAction ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="block text-xs font-bold tracking-wide text-ink-secondary"
          >
            {labelContent}
          </label>
          {labelAction}
        </div>
      ) : (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
        >
          {labelContent}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type={hienMatKhau ? "text" : "password"}
          value={value}
          onChange={onChange}
          minLength={minLength}
          maxLength={maxLength}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="field-control !pr-11"
        />
        <button
          type="button"
          onClick={onToggleHienMatKhau}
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
  );
}

// Return a Fragment so parent form `space-y-*` applies directly between the input and action row.
export function OtpCodeSection({
  id,
  maOtp,
  onChangeMaOtp,
  backLabel,
  onBack,
  onResend,
  demNguocGiay,
  dangGuiLaiOtp,
}) {
  return (
    <>
      <div>
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
        >
          Mã xác thực OTP (6 chữ số)
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={maOtp}
          onChange={(event) => onChangeMaOtp(locChuSoOtp(event.target.value))}
          placeholder="000000"
          required
          className="field-control text-center font-mono text-2xl font-bold tracking-[0.45em] text-[#0A1A3C]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-semibold text-[#0A1A3C] hover:text-[#FF5B1A]"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        <button
          type="button"
          onClick={onResend}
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
    </>
  );
}
