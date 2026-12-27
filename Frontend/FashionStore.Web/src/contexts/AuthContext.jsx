import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  xoaAccessToken,
  datXuLyHetPhien,
  coGoiYPhien,
  datGoiYPhien,
  xoaGoiYPhien,
} from "../api/tokenStore";
import { xoaDichQuayLaiSauDangNhap } from "../utils/authRedirect";

// Tạo Context
const AuthContext = createContext(null);

// =====================================================
// AUTH PROVIDER
// =====================================================

export function AuthProvider({ children }) {
  const [nguoiDung, setNguoiDung] = useState(null);

  const [dangKhoiTao, setDangKhoiTao] = useState(() => coGoiYPhien());

  const [daKiemTraPhien, setDaKiemTraPhien] = useState(false);

  const kiemTraPromiseRef = useRef(null);

  const componentConTonTaiRef = useRef(true);

  const khoiTaoPhien = useCallback(function () {
    if (kiemTraPromiseRef.current) {
      return kiemTraPromiseRef.current;
    }

    setDangKhoiTao(true);

    const promise = (async function () {
      try {
        const authService = await import("../services/authService");

        // Thử lấy access token mới từ refresh cookie
        await authService.lamMoiToken();

        // Lấy thông tin người dùng
        const nguoiDungHienTai = await authService.layThongTinCuaToi();

        datGoiYPhien();

        if (componentConTonTaiRef.current) {
          setNguoiDung(nguoiDungHienTai);
        }
      } catch {
        // Không có phiên hợp lệ
        xoaAccessToken();
        xoaGoiYPhien();

        if (componentConTonTaiRef.current) {
          setNguoiDung(null);
        }
      } finally {
        if (componentConTonTaiRef.current) {
          setDaKiemTraPhien(true);
          setDangKhoiTao(false);
        }
        kiemTraPromiseRef.current = null;
      }
    })();

    kiemTraPromiseRef.current = promise;
    return promise;
  }, []);

  // =================================================
  // KHÔI PHỤC PHIÊN ĐĂNG NHẬP KHI MỞ WEBSITE (CHỈ KHI CÓ GỢI Ý PHIÊN)
  // =================================================

  useEffect(
    function () {
      componentConTonTaiRef.current = true;

      // Khi access token hết hạn và refresh thất bại
      const huyTheoDoiHetPhien = datXuLyHetPhien(function () {
        xoaGoiYPhien();
        if (componentConTonTaiRef.current) {
          setNguoiDung(null);
        }
      });

      if (coGoiYPhien()) {
        khoiTaoPhien();
      }

      return function () {
        componentConTonTaiRef.current = false;

        huyTheoDoiHetPhien();
      };
    },
    [khoiTaoPhien],
  );

  // =================================================
  // KIỂM TRA PHIÊN KHI TRUY CẬP PROTECTED ROUTE
  // =================================================

  const kiemTraPhienNeuCan = useCallback(
    async function () {
      if (nguoiDung !== null || daKiemTraPhien) {
        return;
      }

      await khoiTaoPhien();
    },
    [nguoiDung, daKiemTraPhien, khoiTaoPhien],
  );

  // =================================================
  // ĐĂNG NHẬP
  // =================================================

  const xuLyDangNhap = useCallback(async function (email, matKhau) {
    const authService = await import("../services/authService");
    const ketQua = await authService.dangNhap({
      email: email,
      matKhau: matKhau,
    });

    datGoiYPhien();
    setNguoiDung(ketQua.nguoiDung);
    setDaKiemTraPhien(true);

    return ketQua.nguoiDung;
  }, []);

  // =================================================
  // ĐĂNG KÝ
  // =================================================

  const xuLyDangKy = useCallback(async function (thongTin) {
    const authService = await import("../services/authService");
    return await authService.dangKy(thongTin);
  }, []);

  // =================================================
  // ĐĂNG XUẤT
  // =================================================

  const xuLyDangXuat = useCallback(async function () {
    try {
      const authService = await import("../services/authService");
      await authService.dangXuat();
    } catch {
      // Không giữ trạng thái đăng nhập ở Frontend
      // nếu API đăng xuất gặp lỗi.
    } finally {
      xoaAccessToken();
      xoaGoiYPhien();
      xoaDichQuayLaiSauDangNhap();

      setNguoiDung(null);
    }
  }, []);

  // =================================================
  // KIỂM TRA VAI TRÒ
  // =================================================

  const coVaiTro = useCallback(
    function (tenVaiTro) {
      if (!nguoiDung || !nguoiDung.vaiTros) {
        return false;
      }

      return nguoiDung.vaiTros.includes(tenVaiTro);
    },
    [nguoiDung],
  );

  // Các giá trị cung cấp cho toàn bộ ứng dụng
  const giaTri = useMemo(
    function () {
      return {
        nguoiDung: nguoiDung,

        dangKhoiTao: dangKhoiTao,

        daKiemTraPhien: daKiemTraPhien,

        daDangNhap: nguoiDung !== null,

        dangNhap: xuLyDangNhap,

        dangKy: xuLyDangKy,

        dangXuat: xuLyDangXuat,

        coVaiTro: coVaiTro,

        kiemTraPhienNeuCan: kiemTraPhienNeuCan,
      };
    },
    [
      nguoiDung,
      dangKhoiTao,
      daKiemTraPhien,
      xuLyDangNhap,
      xuLyDangKy,
      xuLyDangXuat,
      coVaiTro,
      kiemTraPhienNeuCan,
    ],
  );

  return <AuthContext.Provider value={giaTri}>{children}</AuthContext.Provider>;
}

// =====================================================
// CUSTOM HOOK
// =====================================================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider.");
  }

  return context;
}
