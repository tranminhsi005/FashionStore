import { cloneElement, useEffect } from "react";
import { useLocation, useOutlet } from "react-router-dom";

let isInitialPageLoad = true;

/**
 * Lightweight CSS route transition.
 * Renders immediately at opacity: 1 on initial load (0ms LCP delay),
 * and plays a subtle fade-in on subsequent client-side navigations.
 */
export default function PageMotion({ children }) {
  const location = useLocation();
  const outlet = useOutlet();

  useEffect(() => {
    isInitialPageLoad = false;
  }, [location.pathname]);

  const content =
    children ?? (outlet ? cloneElement(outlet, { key: location.pathname }) : null);

  return (
    <div
      key={location.pathname}
      className={isInitialPageLoad ? undefined : "fs-page-enter"}
    >
      {content}
    </div>
  );
}
