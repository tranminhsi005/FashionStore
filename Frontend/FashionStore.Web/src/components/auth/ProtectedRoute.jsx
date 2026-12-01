import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Loading from "../common/Loading";

export default function ProtectedRoute({ requiredRoles = [] }) {
  const { nguoiDung, dangKhoiTao } = useAuth();
  const location = useLocation();

  if (dangKhoiTao) {
    return <Loading fullScreen label="Đang kiểm tra phiên đăng nhập..." />;
  }

  if (!nguoiDung) {
    return (
      <Navigate
        to="/dang-nhap"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  if (requiredRoles.length > 0) {
    const vaiTros = nguoiDung.vaiTros || [];
    const coQuyen = requiredRoles.some((vaiTro) => vaiTros.includes(vaiTro));

    if (!coQuyen) {
      return <Navigate to="/" replace />;
    }
  }

  return <Outlet />;
}
