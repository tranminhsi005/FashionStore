import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "../common/Button";

function AdminTablePagination({
  summary,
  disabledPrev,
  disabledNext,
  onPrev,
  onNext,
  buttonGroupClassName = "flex gap-2",
}) {
  return (
    <div className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-mono text-xs text-muted tabular-nums">{summary}</p>
      <div className={buttonGroupClassName}>
        <Button
          variant="outline"
          size="small"
          disabled={disabledPrev}
          onClick={onPrev}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Trước</span>
        </Button>
        <Button
          variant="outline"
          size="small"
          disabled={disabledNext}
          onClick={onNext}
        >
          <span>Sau</span>
          <ChevronRight size={15} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export default AdminTablePagination;
