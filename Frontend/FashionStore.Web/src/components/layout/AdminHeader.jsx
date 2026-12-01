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
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-line bg-surface/95 px-4 py-2.5 backdrop-blur-md md:px-7">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
          FashionStore · Control Panel
        </p>
        <p className="truncate text-sm font-semibold text-ink-strong">
          Không gian quản trị
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <div className="hidden items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft/50 px-3 py-1 text-xs font-medium text-accent-dark lg:flex">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Quản trị viên</span>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-line bg-paper-dark px-2.5 py-1 sm:flex">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-white">
            <UserRound size={14} aria-hidden="true" />
          </span>
          <div className="max-w-[150px] pr-1">
            <p className="truncate text-xs font-semibold leading-tight text-ink">
              {nguoiDung?.hoTen || "Quản trị viên"}
            </p>
            <p className="truncate text-[11px] leading-tight text-muted">
              {nguoiDung?.email || ""}
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-paper-dark"
        >
          <span className="hidden sm:inline">Xem Website</span>
          <ExternalLink size={14} aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={xuLyDangXuat}
          disabled={dangXuLyDangXuat}
          title="Đăng xuất"
          aria-label="Đăng xuất"
          className="inline-flex h-9 items-center gap-1.5 rounded-control border border-danger-border bg-danger-bg px-3 text-xs font-medium text-danger transition-colors hover:bg-danger hover:text-white disabled:opacity-50"
        >
          <LogOut size={14} aria-hidden="true" />
          <span className="hidden md:inline">
            {dangXuLyDangXuat ? "Đang thoát..." : "Đăng xuất"}
          </span>
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
