import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "../../contexts/AuthContext";

gsap.registerPlugin(ScrollTrigger);

function Footer() {
  const { daDangNhap } = useAuth();
  const location = useLocation();
  const footerRef = useRef(null);
  const ruleRef = useRef(null);
  const wordmarkRef = useRef(null);
  const metaRef = useRef(null);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    const footer = footerRef.current;
    const rule = ruleRef.current;
    const meta = metaRef.current;
    if (!wordmark || !footer) return undefined;

    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rm) {
      wordmark.style.backgroundSize = "100% 100%";
      if (rule) rule.style.transform = "scaleX(1)";
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: "top 95%",
          end: "bottom bottom",
          scrub: 0.35,
        },
      });

      if (rule) {
        tl.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, ease: "none" },
          0,
        );
      }

      tl.fromTo(
        wordmark,
        { y: 46, scale: 0.95, opacity: 0.2, backgroundSize: "0% 100%" },
        { y: 0, scale: 1, opacity: 1, backgroundSize: "100% 100%", ease: "none" },
        0,
      );

      if (meta) {
        tl.fromTo(
          meta,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, ease: "none" },
          0.18,
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, [location.pathname]);

  return (
    <footer
      ref={footerRef}
      className="relative z-20 overflow-hidden bg-[#FAFAF8] px-[4vw] pt-[5vw] pb-[4vw] text-[#0A1A3C]"
    >
      <div
        ref={ruleRef}
        className="mx-auto mb-[4vw] h-[2px] w-full origin-center bg-gradient-to-r from-transparent via-[#FF5B1A] to-transparent will-change-transform"
      />

      <div
        ref={wordmarkRef}
        className="fs-footer-wordmark font-display uppercase leading-[0.95] whitespace-nowrap will-change-transform select-none"
        style={{ fontSize: "15.4vw" }}
      >
        Fashion Store
      </div>

      <div
        ref={metaRef}
        className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm opacity-80 will-change-transform"
      >
        <span>Hotline 1900 0000</span>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/san-pham" className="hover:text-[#FF5B1A]">
            Sản phẩm
          </Link>
          <Link to="/gio-hang" className="hover:text-[#FF5B1A]">
            Giỏ hàng
          </Link>
          <Link
            to={daDangNhap ? "/tai-khoan" : "/dang-nhap"}
            className="hover:text-[#FF5B1A]"
          >
            {daDangNhap ? "Tài khoản" : "Đăng nhập"}
          </Link>
        </div>
        <span>Instagram @fashionstore · © 2026 Fashion Store</span>
      </div>
    </footer>
  );
}

export default Footer;
