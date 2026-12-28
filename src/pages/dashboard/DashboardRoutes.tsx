import { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MyStore from "./seller/MyStore.js";
import AdminDashboard from "./admin/AdminDashboard.js";
import SupplierHomePage from "./supplier/SupplierHome.js";
import DashboardPageFallback from "../../features/dashboard/DashboardPageFallback.js";
import NotFound from "../../features/dashboard/components/NotFound.js";
import { lazyPage } from "../../features/dashboard/pageLoading.js";
import AdminDashboardShell from "../../features/dashboard/AdminDashboardShell.js";
import SupplierMapPage from "./admin/SupplierMapPage.jsx";
import PaymentsPage from "./admin/FinancePage.js";

const SuppliersPage          = lazyPage(() => import("./admin/SuppliersPage.jsx"));
const SellerOrdersPage        = lazyPage(() => import("./seller/Orders.js"));
const SellerBillingPage       = lazyPage(() => import("./seller/Billing.js"));
const SellerSettingsPage      = lazyPage(() => import("./seller/Settings.js"));
const SellerIntegrationPage   = lazyPage(() => import("./seller/Integration.js"));
const SellerAddProductPage    = lazyPage(() => import("./seller/AddProduct.js"));
const SellerProductsPage      = lazyPage(() => import("./seller/Products.js"));
const SellerProductDetailPage  = lazyPage(() => import("./seller/ProductDetail.js"));
const SellerOrderDetailPage    = lazyPage(() => import("./seller/OrderDetail.js"));
const SellerNotificationsPage      = lazyPage(() => import("./seller/NotificationsPage.js"));
const SellerNotificationDetailPage = lazyPage(() => import("./seller/NotificationDetailPage.js"));
const AdminNotificationsPage       = lazyPage(() => import("./admin/NotificationsPage.js"));
const AdminNotificationDetailPage  = lazyPage(() => import("./admin/NotificationDetailPage.js"));
const OrdersPage      = lazyPage(() => import("./admin/OrdersPage.jsx"));
const AdminOrderDetailPage = lazyPage(() => import("./admin/AdminOrderDetail.js"));
const AdminSupplierFormPage = lazyPage(() => import("./admin/AdminSupplierForm.js"));
const AdminStoreFormPage = lazyPage(() => import("./admin/AdminStoreForm.js"));
const SettingsPage    = lazyPage(() => import("./admin/SettingsPage.jsx"));
const UsersPage       = lazyPage(() => import("./admin/UsersPage.js"));
const UserDetailPage    = lazyPage(() => import("./admin/UserDetailPage.js"));
const SupplierDetailPage = lazyPage(() => import("./admin/SupplierDetailPage.jsx"));
const StoresPage         = lazyPage(() => import("./admin/StoresPage.js"));
const StoreDetailPage    = lazyPage(() => import("./admin/StoreDetailPage.js"));
const SupplierOrdersPage         = lazyPage(() => import("./supplier/SupplierOrders.js"));
const SupplierOrderDetailPage    = lazyPage(() => import("./supplier/SupplierOrderDetail.js"));
const SupplierCapabilitiesPage   = lazyPage(() => import("./supplier/SupplierCapabilities.js"));
const SupplierPaymentsPage       = lazyPage(() => import("./supplier/SupplierPayments.js"));
const SupplierNotificationsPage      = lazyPage(() => import("./supplier/SupplierNotifications.js"));
const SupplierNotificationDetailPage = lazyPage(() => import("./supplier/SupplierNotificationDetail.js"));
const SupplierSettingsPage       = lazyPage(() => import("./supplier/SupplierSettings.js"));
const AdminGlobalMapPage    = lazyPage(() => import("./admin/MapPage.js"));
const SellerGlobalMapPage   = lazyPage(() => import("./seller/MapPage.js"));
const SupplierGlobalMapPage = lazyPage(() => import("./supplier/MapPage.js"));

/**
 * Every dashboard route. App.jsx mounts it at `/dashboard/*`, so paths here start at the role.
 * App.jsx loads this file only when SHOW_DASHBOARDS is on. Never import it, or a dashboard page, from the public site.
 */
export default function DashboardRoutes() {
  return (
    <Routes>
      <Route
        path="seller/orders/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerOrderDetailPage />
          </Suspense>
        }
      />
      <Route
        path="seller/orders"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerOrdersPage />
          </Suspense>
        }
      />
      <Route
        path="seller/billing"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerBillingPage />
          </Suspense>
        }
      />
      <Route
        path="seller/settings"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerSettingsPage />
          </Suspense>
        }
      />
      <Route
        path="seller/integration"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerIntegrationPage />
          </Suspense>
        }
      />
      <Route
        path="seller/products/new"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerAddProductPage />
          </Suspense>
        }
      />
      <Route
        path="seller/products/edit/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerAddProductPage />
          </Suspense>
        }
      />
      <Route
        path="seller/products/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerProductDetailPage />
          </Suspense>
        }
      />
      <Route
        path="seller/products"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerProductsPage />
          </Suspense>
        }
      />
      <Route
        path="seller/notifications/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerNotificationDetailPage />
          </Suspense>
        }
      />
      <Route
        path="seller/notifications"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerNotificationsPage />
          </Suspense>
        }
      />
      <Route
        path="seller/map"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SellerGlobalMapPage />
          </Suspense>
        }
      />
      {/* Dashboard homes have a Suspense wrapper although they are not lazy: the shared boundary keeps
          the current page and its bars on screen while the next page loads. */}
      <Route path="seller" element={<Suspense fallback={<DashboardPageFallback />}><MyStore /></Suspense>} />
      <Route
        path="seller/*"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <NotFound role="seller" item="Page" backTo="/dashboard/seller" backLabel="Back to My Store" />
          </Suspense>
        }
      />
      <Route path="store" element={<MyStore />} />
      <Route
        path="admin/suppliers/new"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminSupplierFormPage />
          </Suspense>
        }
      />
      <Route
        path="admin/suppliers/:id/edit"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminSupplierFormPage />
          </Suspense>
        }
      />
      <Route
        path="admin/suppliers/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierDetailPage />
          </Suspense>
        }
      />
      <Route
        path="admin/suppliers"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SuppliersPage />
          </Suspense>
        }
      />
      <Route
        path="admin/supplier-map"
        element={
          <AdminDashboardShell>
            <SupplierMapPage />
          </AdminDashboardShell>
        }
      />
      <Route
        path="admin/orders/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminOrderDetailPage />
          </Suspense>
        }
      />
      <Route
        path="admin/orders"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <OrdersPage />
          </Suspense>
        }
      />
      <Route
        path="admin/settings"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SettingsPage />
          </Suspense>
        }
      />
      <Route
        path="admin/users"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <UsersPage />
          </Suspense>
        }
      />
      <Route
        path="admin/users/new"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminStoreFormPage />
          </Suspense>
        }
      />
      <Route
        path="admin/users/:id/edit"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminStoreFormPage />
          </Suspense>
        }
      />
      <Route
        path="admin/users/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <UserDetailPage />
          </Suspense>
        }
      />
      <Route
        path="admin/stores"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <StoresPage />
          </Suspense>
        }
      />
      <Route
        path="admin/stores/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <StoreDetailPage />
          </Suspense>
        }
      />
      <Route
        path="admin/notifications/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminNotificationDetailPage />
          </Suspense>
        }
      />
      <Route
        path="admin/notifications"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminNotificationsPage />
          </Suspense>
        }
      />
      <Route path="admin/payments" element={<Suspense fallback={<DashboardPageFallback />}><PaymentsPage /></Suspense>} />
      <Route
        path="admin/map"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <AdminGlobalMapPage />
          </Suspense>
        }
      />
      <Route path="admin" element={<Suspense fallback={<DashboardPageFallback />}><AdminDashboard /></Suspense>} />
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <NotFound role="admin" item="Page" backTo="/dashboard/admin" backLabel="Back to Home" />
          </Suspense>
        }
      />

      {/* Supplier dashboard routes */}
      <Route
        path="supplier/orders/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierOrderDetailPage />
          </Suspense>
        }
      />
      <Route
        path="supplier/orders"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierOrdersPage />
          </Suspense>
        }
      />
      <Route
        path="supplier/capabilities"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierCapabilitiesPage />
          </Suspense>
        }
      />
      <Route
        path="supplier/revenue"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierPaymentsPage />
          </Suspense>
        }
      />
      <Route path="supplier/payments" element={<Navigate to="/dashboard/supplier/revenue" replace />} />
      <Route
        path="supplier/notifications/:id"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierNotificationDetailPage />
          </Suspense>
        }
      />
      <Route
        path="supplier/notifications"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierNotificationsPage />
          </Suspense>
        }
      />
      <Route
        path="supplier/settings"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierSettingsPage />
          </Suspense>
        }
      />
      <Route
        path="supplier/map"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <SupplierGlobalMapPage />
          </Suspense>
        }
      />
      <Route path="supplier" element={<Suspense fallback={<DashboardPageFallback />}><SupplierHomePage /></Suspense>} />
      <Route
        path="supplier/*"
        element={
          <Suspense fallback={<DashboardPageFallback />}>
            <NotFound role="supplier" item="Page" backTo="/dashboard/supplier" backLabel="Back to Home" />
          </Suspense>
        }
      />
    </Routes>
  );
}
