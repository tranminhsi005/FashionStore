import { Link, NavLink, useLocation } from "react-router-dom";

const navigationItems = [
  { label: "Phối đồ", to: "/#story", hashId: "story", isAnchor: true },
  { label: "Thử đồ 3D", to: "/#studio", hashId: "studio", isAnchor: true },
  { label: "Bộ sưu tập", to: "/san-pham" },
  { label: "Ưu đãi", to: "/#offer", hashId: "offer", isAnchor: true },
];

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

  if (mobile) {
    return (
      <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
        <NavLink
          to="/"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold ${
              isActive
                ? "bg-[#0A1A3C] font-bold text-[#FAFAF8] shadow-subtle"
                : "text-[#0A1A3C]/80 hover:bg-surface-muted hover:text-[#0A1A3C]"
            }`
          }
        >
          Trang chủ
        </NavLink>

        {navigationItems.map((item) => {
          if (item.isAnchor) {
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={(e) => handleAnchorClick(e, item)}
                className="fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold text-[#0A1A3C]/80 hover:bg-surface-muted hover:text-[#0A1A3C]"
              >
                <span>{item.label}</span>
              </Link>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold ${
                  isActive
                    ? "bg-[#0A1A3C] font-bold text-[#FAFAF8] shadow-subtle"
                    : "text-[#0A1A3C]/80 hover:bg-surface-muted hover:text-[#0A1A3C]"
                }`
              }
            >
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Điều hướng chính" className="flex items-center gap-1">
      {navigationItems.map((item) => {
        if (item.isAnchor) {
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={(e) => handleAnchorClick(e, item)}
              className="fs-tactile relative rounded-pill px-3.5 py-1.5 text-[13px] font-medium text-[#0A1A3C]/80 transition-colors hover:text-[#FF5B1A]"
            >
              {item.label}
            </Link>
          );
        }

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `fs-tactile rounded-pill px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                isActive
                  ? "bg-[#0A1A3C] text-[#FAFAF8] shadow-subtle"
                  : "text-[#0A1A3C]/80 hover:text-[#FF5B1A]"
              }`
            }
          >
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default Navigation;
