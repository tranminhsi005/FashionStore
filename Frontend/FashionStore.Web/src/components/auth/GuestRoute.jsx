import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { docDichQuayLaiSauDangNhap } from "../../utils/authRedirect";
import Loading from "../common/Loading";

export default function GuestRoute() {
  const { nguoiDung, dangKhoiTao } = useAuth();
  const location = useLocation();

  if (dangKhoiTao) {
    return <Loading fullScreen label="Đang tải..." />;
  }

  if (nguoiDung) {
    const dich = docDichQuayLaiSauDangNhap(location.state);
    return <Navigate to={dich.to} replace state={dich.state} />;
  }

  return <Outlet />;
}
