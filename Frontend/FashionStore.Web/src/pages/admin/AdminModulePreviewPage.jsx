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
        <p className="eyebrow">Quản trị · Module Preview</p>
        <h1 className="section-heading mt-1.5">{moduleName}</h1>
      </div>

      <EmptyState
        icon={Construction}
        title="Chức năng đang được phát triển"
        description="Khu vực này hiện chưa có thao tác nghiệp vụ. Bạn có thể quay lại trung tâm quản trị để sử dụng các phân hệ đã sẵn sàng."
        action={
          <Link
            to="/admin-preview"
            className="inline-flex h-10 items-center gap-2 rounded-control bg-ink px-5 text-sm font-medium text-white hover:bg-primary-hover"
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
