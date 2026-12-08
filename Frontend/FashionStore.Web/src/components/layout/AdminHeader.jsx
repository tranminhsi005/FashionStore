import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ExternalLink, ShieldCheck, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

function AdminHeader() {
  const navigate = useNavigate();
  const { nguoiDung, dangXuat } = useAuth();
  const [dangXuLyDangXuat, setDangXuLyDangXuat] = useState(false);

  async function xuLyDangXuat() {
    if (dangXuLyDangXuat) return;
    setDangXuLyDangXuat(true);
    try {
      await dangXuat();
      navigate("/dang-nhap", { replace: true });
    } finally {
      setDangXuLyDangXuat(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-line bg-[#FDFEF7]/95 px-4 py-2.5 backdrop-blur-md md:px-7">
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C94D14]">
          FASHIONSTORE // ADMIN WORKSPACE
        </p>
        <p className="truncate font-display text-sm font-bold text-ink-strong">
          Không gian quản trị cửa hàng
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <div className="hidden items-center gap-1.5 rounded-pill border border-[#C94D14]/25 bg-[#C94D14]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#C94D14] lg:flex">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>ADMIN</span>
        </div>

        <div className="hidden items-center gap-2 rounded-pill border border-line bg-surface-muted px-2.5 py-1 sm:flex">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#162A45] text-[#F47C2C]">
            <UserRound size={14} aria-hidden="true" />
          </span>
          <div className="max-w-[150px] pr-1">
            <p className="truncate text-xs font-bold leading-tight text-ink">
              {nguoiDung?.hoTen || "Quản trị viên"}
            </p>
            <p className="truncate font-mono text-[10px] leading-tight text-muted">
              {nguoiDung?.email || ""}
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#162A45] px-3.5 text-xs font-bold text-white shadow-subtle hover:bg-[#0E1C30]"
        >
          <span className="hidden sm:inline">Xem cửa hàng</span>
          <ExternalLink size={13} aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={xuLyDangXuat}
          disabled={dangXuLyDangXuat}
          title="Đăng xuất"
          aria-label="Đăng xuất"
          className="fs-tactile inline-flex h-9 items-center gap-1.5 rounded-pill border border-danger-border bg-danger-bg px-3.5 text-xs font-bold text-danger hover:bg-danger hover:text-white disabled:opacity-50"
        >
          <LogOut size={13} aria-hidden="true" />
          <span className="hidden md:inline">
            {dangXuLyDangXuat ? "Đang thoát..." : "Đăng xuất"}
          </span>
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
