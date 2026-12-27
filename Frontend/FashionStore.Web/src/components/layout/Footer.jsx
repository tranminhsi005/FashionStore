import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "../../contexts/AuthContext";
import {
  luuViTriTruocDangNhap,
  taoStateDangNhap,
} from "../../utils/authRedirect";

gsap.registerPlugin(ScrollTrigger);

function Footer() {
  const { daDangNhap } = useAuth();
  const location = useLocation();
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    const footer = footerRef.current;
    if (!wordmark || !footer) return undefined;

    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rm) {
      wordmark.style.backgroundSize = "100% 100%";
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordmark,
        { backgroundSize: "0% 100%" },
        {
          backgroundSize: "100% 100%",
          ease: "none",
          scrollTrigger: {
            trigger: footer,
            start: "top 85%",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
    }, footerRef);

    return () => ctx.revert();
  }, [location.pathname]);

  return (
    <footer
      ref={footerRef}
      className="relative z-20 overflow-hidden bg-[#FAFAF8] px-[4vw] pt-[6vw] pb-[4vw] text-[#0A1A3C]"
    >

      <div
        ref={wordmarkRef}
        className="fs-footer-wordmark font-display uppercase leading-[0.95] whitespace-nowrap will-change-transform select-none"
        style={{ fontSize: "15.4vw" }}
      >
        Fashion Store
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm opacity-80">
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
            state={daDangNhap ? undefined : taoStateDangNhap(location)}
            onClick={
              daDangNhap
                ? undefined
                : () => luuViTriTruocDangNhap(location)
            }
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
