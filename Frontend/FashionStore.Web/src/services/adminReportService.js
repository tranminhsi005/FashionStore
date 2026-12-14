import { adminGet } from "./adminService";

export function layBaoCaoTongQuanAdmin(params = {}, cauHinh = {}) {
  return adminGet("/api/v1/admin/bao-cao/tong-quan", {
    ...cauHinh,
    params,
  });
}
