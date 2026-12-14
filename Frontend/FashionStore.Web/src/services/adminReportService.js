import { adminGet } from "./adminService";

export function layBaoCaoTongQuanAdmin(params = {}, cauHinh = {}) {
  return adminGet("/admin/bao-cao/tong-quan", {
    ...cauHinh,
    params,
  });
}
