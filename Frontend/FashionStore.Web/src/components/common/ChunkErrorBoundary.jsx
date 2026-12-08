import { Component } from "react";
import { RefreshCcw } from "lucide-react";
import { isChunkLoadError } from "../../utils/lazyWithRetry";

export default class ChunkErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunk: false };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      isChunk: isChunkLoadError(error),
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { compact = false } = this.props;
    const title = this.state.isChunk
      ? "Phiên bản mới vừa được cập nhật"
      : "Không thể tải mô-đun hiển thị";
    const description = this.state.isChunk
      ? "Vui lòng tải lại trang để đồng bộ phiên bản giao diện mới nhất."
      : "Đã xảy ra sự cố khi tải thành phần hiển thị. Vui lòng thử tải lại trang.";

    if (compact) {
      return (
        <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center rounded-2xl border border-line bg-[#FDFEF7] p-6 text-center text-[#141414]">
          <p className="font-display text-base font-bold text-[#0A0A0A]">
            {title}
          </p>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#454540]">
            {description}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="fs-tactile mt-4 inline-flex h-9 items-center gap-1.5 rounded-pill bg-[#162A45] px-4 text-xs font-bold text-white hover:bg-[#0E1C30]"
          >
            <RefreshCcw size={13} aria-hidden="true" />
            <span>Tải lại trang</span>
          </button>
        </div>
      );
    }

    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F6F7DF] px-4 py-16 text-[#141414]">
        <div className="w-full max-w-md rounded-bento border border-line bg-[#FDFEF7] p-8 text-center shadow-card">
          <span className="inline-flex items-center rounded-pill bg-[#C94D14] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
            CẬP NHẬT PHIÊN BẢN
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0A0A0A]">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#454540]">
            {description}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="fs-tactile mt-6 inline-flex h-11 items-center gap-2 rounded-pill bg-[#162A45] px-6 text-xs font-bold text-white shadow-subtle hover:bg-[#0E1C30]"
          >
            <RefreshCcw size={14} aria-hidden="true" />
            <span>Tải lại trang</span>
          </button>
        </div>
      </div>
    );
  }
}
