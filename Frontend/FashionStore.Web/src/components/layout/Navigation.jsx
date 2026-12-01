import { Link, NavLink } from "react-router-dom";

const navigationItems = [
  { label: "Trang chủ", to: "/", end: true },
  { label: "Sản phẩm", to: "/san-pham" },
  { label: "Về thương hiệu", to: "/#about", isAnchor: true },
];

function Navigation({ mobile = false, onNavigate }) {
  if (mobile) {
    return (
      <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
        {navigationItems.map((item) => {
          if (item.isAnchor) {
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className="rounded-control px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-paper-dark hover:text-ink"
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
                `rounded-control px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-paper-dark font-semibold text-ink"
                    : "text-ink-secondary hover:bg-paper-dark hover:text-ink"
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
    <nav aria-label="Điều hướng chính" className="flex items-center gap-7">
      {navigationItems.map((item) => {
        if (item.isAnchor) {
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className="py-1 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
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
              `relative py-1 text-sm font-medium transition-colors ${
                isActive
                  ? "font-semibold text-ink after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:bg-accent"
                  : "text-ink-secondary hover:text-ink"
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
