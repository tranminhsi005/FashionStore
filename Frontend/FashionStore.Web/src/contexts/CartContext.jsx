import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { daDangNhap, dangKhoiTao } = useAuth();
  const [gioHang, setGioHang] = useState(null);
  const [dangTaiGioHang, setDangTaiGioHang] = useState(false);
  const [loiTaiGioHang, setLoiTaiGioHang] = useState("");

  const taiGioHang = useCallback(async () => {
    if (!daDangNhap) {
      setGioHang(null);
      setLoiTaiGioHang("");
      return null;
    }

    setDangTaiGioHang(true);
    setLoiTaiGioHang("");

    try {
      const { layGioHang } = await import("../services/cartService");
      const ketQua = await layGioHang();
      setGioHang(ketQua);
      return ketQua;
    } catch (error) {
      const thongBao =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.message ||
        "Không thể tải giỏ hàng.";
      setLoiTaiGioHang(thongBao);
      throw error;
    } finally {
      setDangTaiGioHang(false);
    }
  }, [daDangNhap]);

  useEffect(() => {
    if (dangKhoiTao) {
      return;
    }

    if (daDangNhap) {
      taiGioHang().catch(() => {
        // Lỗi đã được lưu trong loiTaiGioHang
      });
    } else {
      setGioHang(null);
      setLoiTaiGioHang("");
      setDangTaiGioHang(false);
    }
  }, [daDangNhap, dangKhoiTao, taiGioHang]);

  const capNhatGioHang = useCallback((duLieuMoi) => {
    if (!duLieuMoi) {
      return;
    }
    setGioHang(duLieuMoi);
    setLoiTaiGioHang("");
  }, []);

  const tongSoLuong = gioHang?.tongSoLuong || 0;

  const giaTri = useMemo(
    () => ({
      gioHang,
      tongSoLuong,
      dangTaiGioHang,
      loiTaiGioHang,
      taiGioHang,
      capNhatGioHang,
    }),
    [gioHang, tongSoLuong, dangTaiGioHang, loiTaiGioHang, taiGioHang, capNhatGioHang],
  );

  return <CartContext.Provider value={giaTri}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart phải được sử dụng bên trong CartProvider.");
  }
  return context;
}
