import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";

// =============================================
// CRITICAL PATH LAYOUT & STOREFRONT PAGES
// =============================================

import MainLayout from "./components/layout/MainLayout";
import GuestRoute from "./components/auth/GuestRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Loading from "./components/common/Loading";
import ChunkErrorBoundary from "./components/common/ChunkErrorBoundary";
import { lazyWithRetry } from "./utils/lazyWithRetry";

import HomePage from "./pages/public/HomePage";
import ProductsPage from "./pages/public/ProductsPage";
import ProductDetailPage from "./pages/public/ProductDetailPage";

// =============================================
// LAZY ROUTES (AUTH, CUSTOMER, ADMIN, 404)
// =============================================

const DangNhapPage = lazyWithRetry(() => import("./pages/auth/DangNhapPage"));
const DangKyPage = lazyWithRetry(() => import("./pages/auth/DangKyPage"));
const QuenMatKhauPage = lazyWithRetry(() => import("./pages/auth/QuenMatKhauPage"));

const CartPage = lazyWithRetry(() => import("./pages/public/CartPage"));
const AddressPage = lazyWithRetry(() => import("./pages/public/AddressPage"));
const CheckoutPage = lazyWithRetry(() => import("./pages/public/CheckoutPage"));
const OrdersPage = lazyWithRetry(() => import("./pages/public/OrdersPage"));
const OrderDetailPage = lazyWithRetry(() => import("./pages/public/OrderDetailPage"));
const AccountPage = lazyWithRetry(() => import("./pages/public/AccountPage"));

const AdminLayout = lazyWithRetry(() => import("./components/layout/AdminLayout"));
const DashboardPage = lazyWithRetry(() => import("./pages/admin/DashboardPage"));
const AdminModulePreviewPage = lazyWithRetry(() =>
  import("./pages/admin/AdminModulePreviewPage"),
);

const AdminProductsPage = lazyWithRetry(() =>
  import("./pages/admin/products/AdminProductsPage"),
);
const AdminProductFormPage = lazyWithRetry(() =>
  import("./pages/admin/products/AdminProductFormPage"),
);
const AdminProductDetailPage = lazyWithRetry(() =>
  import("./pages/admin/products/AdminProductDetailPage"),
);

const AdminCatalogPage = lazyWithRetry(() =>
  import("./pages/admin/catalog/AdminCatalogPage"),
);

const AdminInventoryPage = lazyWithRetry(() =>
  import("./pages/admin/inventory/AdminInventoryPage"),
);
const AdminInventoryDetailPage = lazyWithRetry(() =>
  import("./pages/admin/inventory/AdminInventoryDetailPage"),
);

const AdminOrdersPage = lazyWithRetry(() =>
  import("./pages/admin/orders/AdminOrdersPage"),
);
const AdminOrderDetailPage = lazyWithRetry(() =>
  import("./pages/admin/orders/AdminOrderDetailPage"),
);

const NotFoundPage = lazyWithRetry(() => import("./pages/NotFoundPage"));

function RouteFallback() {
  return (
    <div className="container-shell min-h-[75vh] py-20">
      <Loading label="Đang tải trang..." />
    </div>
  );
}

// =============================================
// APP
// =============================================

function App() {
  return (
    <ChunkErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* =====================================
            CUSTOMER WEBSITE
        ===================================== */}

        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />

          <Route path="/san-pham" element={<ProductsPage />} />

          <Route path="/san-pham/:slug" element={<ProductDetailPage />} />

          {/* =================================
              CUSTOMER AUTHENTICATED ROUTES
          ================================= */}

          <Route element={<ProtectedRoute requiredRoles={["khach_hang"]} />}>
            <Route path="/gio-hang" element={<CartPage />} />

            <Route path="/dia-chi" element={<AddressPage />} />

            <Route path="/thanh-toan" element={<CheckoutPage />} />

            <Route path="/don-hang" element={<OrdersPage />} />

            <Route path="/don-hang/:id" element={<OrderDetailPage />} />

            <Route path="/tai-khoan" element={<AccountPage />} />
          </Route>
        </Route>

        {/* =====================================
            GUEST ROUTES
        ===================================== */}

        <Route element={<GuestRoute />}>
          <Route path="/dang-nhap" element={<DangNhapPage />} />

          <Route path="/dang-ky" element={<DangKyPage />} />

          <Route path="/quen-mat-khau" element={<QuenMatKhauPage />} />
        </Route>

        {/* =====================================
            ADMIN ROUTES
            Chỉ quan_tri_vien
        ===================================== */}

        <Route element={<ProtectedRoute requiredRoles={["quan_tri_vien"]} />}>
          <Route path="/admin-preview" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />

            <Route path="san-pham" element={<AdminProductsPage />} />

            <Route path="san-pham/them" element={<AdminProductFormPage />} />

            <Route path="san-pham/:id" element={<AdminProductDetailPage />} />

            <Route
              path="san-pham/:id/chinh-sua"
              element={<AdminProductFormPage />}
            />

            <Route
              path="danh-muc"
              element={<AdminCatalogPage loai="danh-muc" />}
            />

            <Route
              path="thuong-hieu"
              element={<AdminCatalogPage loai="thuong-hieu" />}
            />

            <Route path="kich-co" element={<AdminCatalogPage loai="kich-co" />} />

            <Route path="mau-sac" element={<AdminCatalogPage loai="mau-sac" />} />

            <Route path="ton-kho" element={<AdminInventoryPage />} />

            <Route
              path="ton-kho/:bienTheId"
              element={<AdminInventoryDetailPage />}
            />

            <Route path="don-hang" element={<AdminOrdersPage />} />

            <Route path="don-hang/:id" element={<AdminOrderDetailPage />} />

            <Route
              path="van-chuyen"
              element={<AdminOrdersPage cheDoVanChuyen={true} />}
            />

            <Route path="*" element={<AdminModulePreviewPage />} />
          </Route>
        </Route>

        {/* =====================================
            404 NOT FOUND
        ===================================== */}

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
    </ChunkErrorBoundary>
  );
}

export default App;
