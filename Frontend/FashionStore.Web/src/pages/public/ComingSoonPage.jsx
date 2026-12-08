import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

function ComingSoonPage({
  title = "Đang phát triển",
  description = "Chức năng này đang được hoàn thiện tại FashionStore 3D Studio.",
}) {
  return (
    <section className="container-shell flex min-h-[65vh] items-center justify-center py-16">
      <div className="bento-card fs-studio-grid max-w-2xl p-8 sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-cobalt-soft px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-cobalt">
          <Sparkles size={13} aria-hidden="true" />
          <span>FASHION3D // LABS</span>
        </span>

        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink-strong sm:text-6xl">
          {title}
          <span className="text-accent">.</span>
        </h1>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
          {description}
        </p>

        <Link
          to="/"
          className="fs-tactile mt-8 inline-flex h-11 items-center gap-2 rounded-pill bg-surface-dark px-6 text-sm font-bold text-white hover:bg-primary-hover"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Trở về trang chủ</span>
        </Link>
      </div>
    </section>
  );
}

export default ComingSoonPage;
