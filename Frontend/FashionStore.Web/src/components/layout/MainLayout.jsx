import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { PageMotion } from "../ui";

function MainLayout() {
  const location = useLocation();
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    if (location.hash) {
      isFirstRenderRef.current = false;
      const id = location.hash.substring(1);
      const element = document.getElementById(id);
      if (element) {
        requestAnimationFrame(() =>
          element.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
        return;
      }
    }

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location.pathname, location.search, location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Header />
      <main className="flex-1">
        <PageMotion />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;
