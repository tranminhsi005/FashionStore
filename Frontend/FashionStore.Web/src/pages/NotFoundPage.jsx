import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Tilt3DCard } from "../components/ui";

function NotFoundPage() {
  const reduceMotion = useReducedMotion();

  return (
    <main
      style={{ perspective: "1200px" }}
      className="flex min-h-screen items-center justify-center bg-paper px-5 py-20 text-center text-ink"
    >
      <motion.div
        initial={
          reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 24, rotateX: 6, scale: 0.96 }
        }
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={
          reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -12, rotateX: -4, scale: 0.97 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-xl"
      >
        <Tilt3DCard maxTilt={5} className="rounded-card">
          <div className="surface-card px-8 py-14 shadow-card sm:px-12">
            <p className="eyebrow justify-center">FashionStore · Lỗi 404</p>
            <h1 className="mt-4 font-display text-8xl font-semibold leading-none text-ink-strong sm:text-9xl">
              404
            </h1>
            <h2 className="mt-6 font-display text-2xl font-semibold text-ink-strong sm:text-3xl">
              Không tìm thấy trang này
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Đường dẫn có thể đã thay đổi hoặc nội dung bạn tìm kiếm không còn tồn
              tại. Hãy quay lại trang chủ hoặc tiếp tục khám phá bộ sưu tập.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/"
                className="inline-flex h-11 items-center gap-2 rounded-control bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Về trang chủ</span>
              </Link>
              <Link
                to="/san-pham"
                className="inline-flex h-11 items-center gap-2 rounded-control border border-line-strong bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-paper-dark"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </motion.div>
    </main>
  );
}

export default NotFoundPage;
