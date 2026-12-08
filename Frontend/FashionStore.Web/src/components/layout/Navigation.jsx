import { Link, NavLink } from "react-router-dom";

const navigationItems = [
  { label: "Trang chủ", to: "/", end: true },
  { label: "Sản phẩm", to: "/san-pham" },
  { label: "Về thương hiệu", to: "/#about", isAnchor: true },
];

function Navigation({ mobile = false, onNavigate }) {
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

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `fs-tactile flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-semibold ${
                  isActive
                    ? "bg-surface-dark text-white shadow-subtle"
                    : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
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
              onClick={onNavigate}
              className="fs-tactile rounded-pill px-3.5 py-1.5 text-sm font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink"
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
              `fs-tactile rounded-pill px-4 py-1.5 text-sm font-semibold ${
                isActive
                  ? "bg-surface-dark text-white shadow-subtle"
                  : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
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
