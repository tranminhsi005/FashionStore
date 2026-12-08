import { LoaderCircle } from "lucide-react";

function Loading({
  label = "Đang tải dữ liệu...",
  size = 20,
  fullScreen = false,
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-2.5 text-sm font-medium text-muted ${
        fullScreen ? "min-h-screen bg-paper" : "py-12"
      }`}
    >
      <LoaderCircle size={size} className="animate-spin text-cobalt" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default Loading;
