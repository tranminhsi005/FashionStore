import { useLocation, Link } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";
import EmptyState from "../../components/common/EmptyState";

const moduleNames = {
  "san-pham": "Quản lý sản phẩm",
  "danh-muc": "Quản lý danh mục",
  "thuong-hieu": "Quản lý thương hiệu",
  "ton-kho": "Quản lý tồn kho",
  "don-hang": "Quản lý đơn hàng",
  "van-chuyen": "Quản lý vận chuyển",
};

function AdminModulePreviewPage() {
  const location = useLocation();
  const moduleKey = location.pathname.split("/").pop();
  const moduleName = moduleNames[moduleKey] || "Module quản trị";

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-5">
        <p className="eyebrow">CREATOR CONSOLE // PREVIEW</p>
        <h1 className="section-heading mt-3">{moduleName}</h1>
      </div>

      <EmptyState
        icon={Construction}
        title="Chức năng đang được phát triển"
        description="Khu vực này hiện chưa có thao tác nghiệp vụ. Bạn có thể quay lại trung tâm quản trị để sử dụng các phân hệ đã sẵn sàng."
        action={
          <Link
            to="/admin-preview"
            className="fs-tactile inline-flex h-10.5 items-center gap-2 rounded-pill bg-surface-dark px-5 text-sm font-bold text-white hover:bg-primary-hover"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Về tổng quan quản trị</span>
          </Link>
        }
      />
    </div>
  );
}

export default AdminModulePreviewPage;
