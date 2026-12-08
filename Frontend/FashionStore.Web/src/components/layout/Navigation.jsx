import { Link, NavLink, useLocation } from "react-router-dom";
import { Box } from "lucide-react";

const navigationItems = [
  { label: "Trang chủ", to: "/", end: true },
  { label: "3D Showroom", to: "/san-pham", end: true },
  { label: "Chỉ có 3D", to: "/san-pham?coMoHinh3D=true", is3DFilter: true },
  { label: "DNA Thiết kế", to: "/#about", isAnchor: true },
];

function Navigation({ mobile = false, onNavigate }) {
  const location = useLocation();
  const is3DFilterActive =
    location.pathname === "/san-pham" &&
    new URLSearchParams(location.search).get("coMoHinh3D") === "true";

  if (mobile) {
    return (
      <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
        {navigationItems.map((item) => {
          if (item.isAnchor) {
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className="fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink"
              >
                <span>{item.label}</span>
              </Link>
            );
          }

          if (item.is3DFilter) {
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={`fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold ${
                  is3DFilterActive
                    ? "bg-cobalt text-white shadow-subtle"
                    : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Box size={15} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`rounded-pill px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    is3DFilterActive ? "bg-white/20 text-white" : "bg-cobalt-soft text-cobalt"
                  }`}
                >
                  GLB
                </span>
              </Link>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) => {
                const active = isActive && !(item.to === "/san-pham" && is3DFilterActive);
                return `fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold ${
                  active
                    ? "bg-surface-dark text-white shadow-subtle"
                    : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                }`;
              }}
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
              onClick={onNavigate}
              className="fs-tactile rounded-pill px-3.5 py-1.5 text-sm font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink"
            >
              {item.label}
            </Link>
          );
        }

        if (item.is3DFilter) {
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`fs-tactile inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm font-semibold ${
                is3DFilterActive
                  ? "bg-cobalt text-white shadow-glow-cobalt"
                  : "text-ink-secondary hover:bg-cobalt-soft hover:text-cobalt"
              }`}
            >
              <Box size={14} aria-hidden="true" />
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
            className={({ isActive }) => {
              const active = isActive && !(item.to === "/san-pham" && is3DFilterActive);
              return `fs-tactile rounded-pill px-4 py-1.5 text-sm font-semibold ${
                active
                  ? "bg-surface-dark text-white shadow-subtle"
                  : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
              }`;
            }}
          >
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default Navigation;
