import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Tilt3DCard } from "../components/ui";

function NotFoundPage() {
  return (
    <main
      style={{ perspective: "1200px" }}
      className="fs-studio-grid flex min-h-screen items-center justify-center bg-paper px-5 py-20 text-center text-ink"
    >
      <div className="fs-fade-in mx-auto w-full max-w-xl">
        <Tilt3DCard maxTilt={5} className="rounded-bento">
          <div className="bento-dark fs-studio-grid-dark px-8 py-14 sm:px-12">
            <span className="inline-flex items-center rounded-pill bg-[#C94D14] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              ERROR // 404
            </span>
            <h1 className="mt-5 font-display text-8xl font-bold leading-none tracking-tight text-white sm:text-9xl">
              4<span className="text-flame">0</span>4
            </h1>
            <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
              Không tìm thấy tọa độ này
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/70">
              Đường dẫn có thể đã thay đổi hoặc thiết kế bạn tìm kiếm không còn tồn
              tại. Hãy quay lại cửa hàng để tiếp tục khám phá.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/"
                className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill bg-[#C94D14] px-5 text-sm font-bold text-white hover:bg-[#A63D0D]"
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Về trang chủ</span>
              </Link>
              <Link
                to="/san-pham"
                className="fs-tactile inline-flex h-11 items-center gap-2 rounded-pill border border-white/20 bg-white/8 px-5 text-sm font-bold text-white hover:border-white/40 hover:bg-white/14"
              >
                <span>Về trang sản phẩm</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </main>
  );
}

export default NotFoundPage;
