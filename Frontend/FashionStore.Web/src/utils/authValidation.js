export function matKhauHopLe(matKhau) {
  return (
    matKhau.length >= 8 &&
    /[A-Z]/.test(matKhau) &&
    /[a-z]/.test(matKhau) &&
    /[0-9]/.test(matKhau)
  );
}

export function emailHopLe(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function otpHopLe(otp) {
  return /^\d{6}$/.test(otp);
}

export function locChuSoOtp(giaTri) {
  return giaTri.replace(/\D/g, "").slice(0, 6);
}
