import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { PageMotion, Preloader } from "../ui";
import FsChatWidget from "../agent/FsChatWidget";
import { useAiAgent } from "../../hooks/useAiAgent";
import { xoaDichQuayLaiSauDangNhap } from "../../utils/authRedirect";
import {
  getSavedScrollPosition,
  saveScrollPosition,
} from "../../utils/scrollMemory";

function MainLayout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { isOpen: aiOpen, viewMode: aiViewMode } = useAiAgent();
  const isDockedDesktop = aiOpen && aiViewMode === "docked";
  const isFirstRenderRef = useRef(true);
  const progressBarRef = useRef(null);
  const isHomePage = location.pathname === "/";
  const restoreScroll = Boolean(location.state?.restoreScroll);
  const restoreScrollY =
    typeof location.state?.restoreScrollY === "number" &&
    Number.isFinite(location.state.restoreScrollY)
      ? Math.max(0, Math.round(location.state.restoreScrollY))
      : null;

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    return () => {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    };
  }, []);

  useEffect(() => {
    const routeKey = `${location.pathname}${location.search}`;
    const locationKey = location.key;

    const restoreState = {
      active: false,
      rafId: 0,
      stopTimerId: 0,
      resizeObserver: null,
    };

    const progressState = {
      maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      progressRafId: 0,
      saveTimerId: 0,
    };

    const applyProgressBar = () => {
      progressState.progressRafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const ratio =
        progressState.maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / progressState.maxScroll))
          : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const scheduleProgressBar = () => {
      if (!progressState.progressRafId) {
        progressState.progressRafId = requestAnimationFrame(applyProgressBar);
      }
    };

    const measureMaxScroll = () => {
      progressState.maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scheduleProgressBar();
    };

    const stopRestoring = () => {
      if (!restoreState.active) return;
      restoreState.active = false;
      if (restoreState.rafId) {
        cancelAnimationFrame(restoreState.rafId);
        restoreState.rafId = 0;
      }
      if (restoreState.stopTimerId) {
        clearTimeout(restoreState.stopTimerId);
        restoreState.stopTimerId = 0;
      }
      if (restoreState.resizeObserver) {
        restoreState.resizeObserver.disconnect();
        restoreState.resizeObserver = null;
      }
    };

    const handleScroll = () => {
      scheduleProgressBar();
      if (restoreState.active) return;
      if (progressState.saveTimerId) {
        clearTimeout(progressState.saveTimerId);
      }
      progressState.saveTimerId = setTimeout(() => {
        progressState.saveTimerId = 0;
        saveScrollPosition(locationKey, routeKey, window.scrollY);
      }, 180);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", measureMaxScroll, { passive: true });
    let docResizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      docResizeObserver = new ResizeObserver(measureMaxScroll);
      docResizeObserver.observe(document.documentElement);
    }
    applyProgressBar();

    const cancelOnUserInput = () => {
      stopRestoring();
    };

    window.addEventListener("wheel", cancelOnUserInput, { passive: true });
    window.addEventListener("touchstart", cancelOnUserInput, { passive: true });
    window.addEventListener("pointerdown", cancelOnUserInput, { passive: true });
    window.addEventListener("keydown", cancelOnUserInput, { passive: true });

    if (navigationType === "POP" || restoreScroll) {
      isFirstRenderRef.current = false;
      if (restoreScroll) {
        xoaDichQuayLaiSauDangNhap();
      }
      const targetY =
        restoreScroll && restoreScrollY !== null
          ? restoreScrollY
          : getSavedScrollPosition(locationKey, routeKey);

      if (targetY !== null) {
        restoreState.active = true;
        const applyTargetScroll = () => {
          if (!restoreState.active) return;
          window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
          measureMaxScroll();
        };

        applyTargetScroll();

        const startedAt = performance.now();
        const maxWaitMs = restoreScroll ? 1800 : 950;

        const tick = () => {
          if (!restoreState.active) return;
          applyTargetScroll();
          const reached = Math.abs(window.scrollY - targetY) <= 2;
          const maxPossibleY =
            document.documentElement.scrollHeight - window.innerHeight;
          const settledAtTarget = reached && maxPossibleY >= targetY - 2;

          if (settledAtTarget || performance.now() - startedAt > maxWaitMs) {
            stopRestoring();
            return;
          }
          restoreState.rafId = requestAnimationFrame(tick);
        };

        restoreState.rafId = requestAnimationFrame(tick);

        if (typeof ResizeObserver !== "undefined" && document.body) {
          restoreState.resizeObserver = new ResizeObserver(() => {
            applyTargetScroll();
          });
          restoreState.resizeObserver.observe(document.body);
        }

        restoreState.stopTimerId = setTimeout(stopRestoring, maxWaitMs + 50);
      }
    } else if (location.hash) {
      isFirstRenderRef.current = false;
      const id = location.hash.substring(1);
      const element = document.getElementById(id);
      if (element) {
        requestAnimationFrame(() =>
          element.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
    } else if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
    } else if (window.scrollY > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      applyProgressBar();
    }

    return () => {
      const leavingY = window.scrollY;
      stopRestoring();
      if (progressState.progressRafId) {
        cancelAnimationFrame(progressState.progressRafId);
      }
      if (progressState.saveTimerId) {
        clearTimeout(progressState.saveTimerId);
      }
      if (docResizeObserver) {
        docResizeObserver.disconnect();
      }
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", measureMaxScroll);
      window.removeEventListener("wheel", cancelOnUserInput);
      window.removeEventListener("touchstart", cancelOnUserInput);
      window.removeEventListener("pointerdown", cancelOnUserInput);
      window.removeEventListener("keydown", cancelOnUserInput);
      saveScrollPosition(locationKey, routeKey, leavingY);
    };
  }, [
    location.key,
    location.pathname,
    location.search,
    location.hash,
    navigationType,
    restoreScroll,
    restoreScrollY,
  ]);

  return (
    <div
      className={`flex min-h-screen flex-col bg-paper text-ink transition-[padding] duration-300 ${
        isDockedDesktop ? "lg:pr-[420px]" : ""
      }`}
    >
      {isHomePage && <Preloader />}
      <div ref={progressBarRef} className="fs-progress-bar" aria-hidden="true" />
      <Header />
      <main className={isHomePage ? "flex-1" : "flex-1 pt-20 sm:pt-22"}>
        <PageMotion />
      </main>
      <Footer />
      <FsChatWidget mode="storefront" />
    </div>
  );
}

export default MainLayout;
