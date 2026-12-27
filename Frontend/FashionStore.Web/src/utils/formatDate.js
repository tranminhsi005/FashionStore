function parseValidDate(giaTri) {
  if (!giaTri) return null;
  const date = new Date(giaTri);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(giaTri) {
  const date = parseValidDate(giaTri);
  if (!date) return "—";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(giaTri) {
  const date = parseValidDate(giaTri);
  if (!date) return "—";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Giữ nguyên định dạng đầy đủ (gồm giây, không đệm số 0) cho các bảng quản trị.
export function formatDateTimeFull(giaTri) {
  const date = parseValidDate(giaTri);
  return date ? date.toLocaleString("vi-VN") : "—";
}
