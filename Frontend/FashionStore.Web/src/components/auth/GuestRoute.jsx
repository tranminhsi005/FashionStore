import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Loading from "../common/Loading";

export default function GuestRoute() {
  const { nguoiDung, dangKhoiTao } = useAuth();

  if (dangKhoiTao) {
    return <Loading fullScreen label="Đang tải..." />;
  }

  if (nguoiDung) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
