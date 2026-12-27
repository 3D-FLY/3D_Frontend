import "./App.css";
import { Suspense } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Routes,
  Route,
  Outlet,
  Navigate,
} from "react-router-dom";
import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";
import PageTransition from "./components/layout/PageTransition.tsx";
import Home from "./pages/Home";
import About from "./pages/About";
import Explore from "./pages/Explore";
import FAQPage from "./pages/FAQPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import Store from "./pages/Store";
import Blog from "./pages/Blog";
import STLPricing from "./pages/STLPricing";
import JoinAsPartnerPage from "./pages/JoinAsPartnerPage";
import JoinPage from "./pages/JoinPage";
import RegistrationForm from "./features/auth/RegistrationForm.tsx";
import LoginForm from "./features/auth/LoginForm.tsx";
import ScrollToTop from "./components/ui/ScrollToTop.tsx";
import MyStore from "./pages/dashboard/seller/MyStore.tsx";
import AdminDashboard from "./pages/dashboard/admin/AdminDashboard.tsx";
import SupplierHomePage from "./pages/dashboard/supplier/SupplierHome.tsx";
import LoadingPage from "./pages/LoadingPage.tsx";
import DashboardPageFallback from "./features/dashboard/DashboardPageFallback.tsx";
import NotFound from "./features/dashboard/components/NotFound.tsx";
import { lazyPage } from "./features/dashboard/pageLoading.ts";
import AdminDashboardShell from "./features/dashboard/AdminDashboardShell.tsx";
import SupplierMapPage from "./pages/dashboard/admin/SupplierMapPage.jsx";
import PaymentsPage from "./pages/dashboard/admin/FinancePage.tsx";
import PartnerMapPage from "./pages/PartnerMapPage.jsx";
import { PartnerLocationsProvider } from "./features/network/PartnerLocationsContext.jsx";

const SuppliersPage          = lazyPage(() => import("./pages/dashboard/admin/SuppliersPage.jsx"));
const SellerOrdersPage        = lazyPage(() => import("./pages/dashboard/seller/Orders.tsx"));
const SellerBillingPage       = lazyPage(() => import("./pages/dashboard/seller/Billing.tsx"));
const SellerSettingsPage      = lazyPage(() => import("./pages/dashboard/seller/Settings.tsx"));
const SellerIntegrationPage   = lazyPage(() => import("./pages/dashboard/seller/Integration.tsx"));
const SellerAddProductPage    = lazyPage(() => import("./pages/dashboard/seller/AddProduct.tsx"));
const SellerProductsPage      = lazyPage(() => import("./pages/dashboard/seller/Products.tsx"));
const SellerProductDetailPage  = lazyPage(() => import("./pages/dashboard/seller/ProductDetail.tsx"));
const SellerOrderDetailPage    = lazyPage(() => import("./pages/dashboard/seller/OrderDetail.tsx"));
const SellerNotificationsPage      = lazyPage(() => import("./pages/dashboard/seller/NotificationsPage.tsx"));
const SellerNotificationDetailPage = lazyPage(() => import("./pages/dashboard/seller/NotificationDetailPage.tsx"));
const AdminNotificationsPage       = lazyPage(() => import("./pages/dashboard/admin/NotificationsPage.tsx"));
const AdminNotificationDetailPage  = lazyPage(() => import("./pages/dashboard/admin/NotificationDetailPage.tsx"));
const OrdersPage      = lazyPage(() => import("./pages/dashboard/admin/OrdersPage.jsx"));
const AdminOrderDetailPage = lazyPage(() => import("./pages/dashboard/admin/AdminOrderDetail.tsx"));
const AdminSupplierFormPage = lazyPage(() => import("./pages/dashboard/admin/AdminSupplierForm.tsx"));
const AdminStoreFormPage = lazyPage(() => import("./pages/dashboard/admin/AdminStoreForm.tsx"));
const SettingsPage    = lazyPage(() => import("./pages/dashboard/admin/SettingsPage.jsx"));
const UsersPage       = lazyPage(() => import("./pages/dashboard/admin/UsersPage.tsx"));
const UserDetailPage    = lazyPage(() => import("./pages/dashboard/admin/UserDetailPage.tsx"));
const SupplierDetailPage = lazyPage(() => import("./pages/dashboard/admin/SupplierDetailPage.jsx"));
const StoresPage         = lazyPage(() => import("./pages/dashboard/admin/StoresPage.tsx"));
const StoreDetailPage    = lazyPage(() => import("./pages/dashboard/admin/StoreDetailPage.tsx"));
const SupplierOrdersPage         = lazyPage(() => import("./pages/dashboard/supplier/SupplierOrders.tsx"));
const SupplierOrderDetailPage    = lazyPage(() => import("./pages/dashboard/supplier/SupplierOrderDetail.tsx"));
const SupplierCapabilitiesPage   = lazyPage(() => import("./pages/dashboard/supplier/SupplierCapabilities.tsx"));
const SupplierPaymentsPage       = lazyPage(() => import("./pages/dashboard/supplier/SupplierPayments.tsx"));
const SupplierNotificationsPage      = lazyPage(() => import("./pages/dashboard/supplier/SupplierNotifications.tsx"));
const SupplierNotificationDetailPage = lazyPage(() => import("./pages/dashboard/supplier/SupplierNotificationDetail.tsx"));
const SupplierSettingsPage       = lazyPage(() => import("./pages/dashboard/supplier/SupplierSettings.tsx"));
const AdminGlobalMapPage    = lazyPage(() => import("./pages/dashboard/admin/MapPage.tsx"));
const SellerGlobalMapPage   = lazyPage(() => import("./pages/dashboard/seller/MapPage.tsx"));
const SupplierGlobalMapPage = lazyPage(() => import("./pages/dashboard/supplier/MapPage.tsx"));
/** Layout wrapper for pages that include the global Navbar + Footer. */
function MainLayout() {
  return (
    <div className="App font-sans flex min-h-screen flex-col">
      <Navbar />
      <main className="flex min-h-0 flex-1 flex-col">
        {/* The landing page ("/") has its own entrance animations */}
        <PageTransition skipPaths={["/"]}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Dashboard routes — no landing Navbar/Footer */}
        <Route
          path="/dashboard/seller/orders/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerOrderDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/orders"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerOrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/billing"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerBillingPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/settings"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerSettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/integration"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerIntegrationPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products/new"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerAddProductPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products/edit/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerAddProductPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerProductDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerProductsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/notifications/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerNotificationDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/notifications"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerNotificationsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/map"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SellerGlobalMapPage />
            </Suspense>
          }
        />
        {/* Dashboard homes have a Suspense wrapper although they are not lazy: the shared boundary keeps
            the current page and its bars on screen while the next page loads. */}
        <Route path="/dashboard/seller" element={<Suspense fallback={<DashboardPageFallback />}><MyStore /></Suspense>} />
        <Route
          path="/dashboard/seller/*"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <NotFound role="seller" item="Page" backTo="/dashboard/seller" backLabel="Back to My Store" />
            </Suspense>
          }
        />
        <Route path="/dashboard/store" element={<MyStore />} />
        <Route
          path="/dashboard/admin/suppliers/new"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminSupplierFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/suppliers/:id/edit"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminSupplierFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/suppliers/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/suppliers"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SuppliersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/supplier-map"
          element={
            <AdminDashboardShell>
              <SupplierMapPage />
            </AdminDashboardShell>
          }
        />
        <Route
          path="/dashboard/admin/orders/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminOrderDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/orders"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <OrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/settings"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <UsersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users/new"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminStoreFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users/:id/edit"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminStoreFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <UserDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/stores"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <StoresPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/stores/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <StoreDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/notifications/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminNotificationDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/notifications"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminNotificationsPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/admin/payments" element={<Suspense fallback={<DashboardPageFallback />}><PaymentsPage /></Suspense>} />
        <Route
          path="/dashboard/admin/map"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <AdminGlobalMapPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/admin" element={<Suspense fallback={<DashboardPageFallback />}><AdminDashboard /></Suspense>} />
        <Route
          path="/dashboard/admin/*"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <NotFound role="admin" item="Page" backTo="/dashboard/admin" backLabel="Back to Home" />
            </Suspense>
          }
        />

        {/* Supplier dashboard routes */}
        <Route
          path="/dashboard/supplier/orders/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierOrderDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/orders"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierOrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/capabilities"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierCapabilitiesPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/revenue"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierPaymentsPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/supplier/payments" element={<Navigate to="/dashboard/supplier/revenue" replace />} />
        <Route
          path="/dashboard/supplier/notifications/:id"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierNotificationDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/notifications"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierNotificationsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/settings"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierSettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/map"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <SupplierGlobalMapPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/supplier" element={<Suspense fallback={<DashboardPageFallback />}><SupplierHomePage /></Suspense>} />
        <Route
          path="/dashboard/supplier/*"
          element={
            <Suspense fallback={<DashboardPageFallback />}>
              <NotFound role="supplier" item="Page" backTo="/dashboard/supplier" backLabel="Back to Home" />
            </Suspense>
          }
        />

        <Route path="/loading-preview" element={<LoadingPage />} />

        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/store" element={<Store />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/stl-pricing" element={<STLPricing />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/join-as-partner" element={<JoinAsPartnerPage />} />
          <Route path="/register" element={<RegistrationForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route
            path="/partner-map"
            element={
              <div className="flex min-h-0 flex-1 flex-col bg-dark">
                <PartnerMapPage />
              </div>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

// A data router, because useBlocker (the unsaved-changes question) works only with one. All routes stay in AppRoutes.
const router = createBrowserRouter([{ path: "*", element: <AppRoutes /> }]);

function App() {
  return (
    <PartnerLocationsProvider>
      <RouterProvider router={router} />
    </PartnerLocationsProvider>
  );
}

export default App;
