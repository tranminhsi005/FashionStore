import { Link, NavLink, useLocation } from "react-router-dom";

const navigationItems = [
  { label: "Phối đồ", to: "/#story", hashId: "story", isAnchor: true },
  { label: "Mẫu 3D mới", to: "/#studio", hashId: "studio", isAnchor: true },
  { label: "Bộ sưu tập", to: "/san-pham" },
];

const mobileNavLinkClass = ({ isActive }) =>
  `fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold ${
    isActive
      ? "bg-[#0A1A3C] font-bold text-[#FAFAF8] shadow-subtle"
      : "text-[#0A1A3C]/80 hover:bg-surface-muted hover:text-[#0A1A3C]"
  }`;

const desktopNavLinkClass = ({ isActive }) =>
  `fs-tactile rounded-pill px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
    isActive
      ? "bg-[#0A1A3C] text-[#FAFAF8] shadow-subtle"
      : "text-[#0A1A3C]/80 hover:text-[#FF5B1A]"
  }`;

function Navigation({ mobile = false, onNavigate }) {
  const location = useLocation();

  function handleAnchorClick(event, item) {
    if (onNavigate) onNavigate();
    if (location.pathname === "/" && item.hashId) {
      const target = document.getElementById(item.hashId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function renderNavItem(item) {
    if (item.isAnchor) {
      return (
        <Link
          key={item.to}
          to={item.to}
          onClick={(e) => handleAnchorClick(e, item)}
          className={
            mobile
              ? "fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold text-[#0A1A3C]/80 hover:bg-surface-muted hover:text-[#0A1A3C]"
              : "fs-tactile relative rounded-pill px-3.5 py-1.5 text-[13px] font-medium text-[#0A1A3C]/80 transition-colors hover:text-[#FF5B1A]"
          }
        >
          {mobile ? <span>{item.label}</span> : item.label}
        </Link>
      );
    }

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        className={mobile ? mobileNavLinkClass : desktopNavLinkClass}
      >
        {item.label}
      </NavLink>
    );
  }

  return (
    <nav
      aria-label="Điều hướng chính"
      className={mobile ? "flex flex-col gap-1.5" : "flex items-center gap-1"}
    >
      {mobile && (
        <NavLink to="/" end onClick={onNavigate} className={mobileNavLinkClass}>
          Trang chủ
        </NavLink>
      )}
      {navigationItems.map(renderNavItem)}
    </nav>
  );
}

export default Navigation;
