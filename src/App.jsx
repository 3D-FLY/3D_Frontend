import "./App.css";
import { lazy, Suspense } from "react";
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
import AdminDashboardShell from "./features/dashboard/AdminDashboardShell.tsx";
import SupplierMapPage from "./pages/dashboard/admin/SupplierMapPage.jsx";
import PaymentsPage from "./pages/dashboard/admin/FinancePage.tsx";
import PartnerMapPage from "./pages/PartnerMapPage.jsx";
import { PartnerLocationsProvider } from "./features/network/PartnerLocationsContext.jsx";

const SuppliersPage          = lazy(() => import("./pages/dashboard/admin/SuppliersPage.jsx"));
const SellerOrdersPage        = lazy(() => import("./pages/dashboard/seller/Orders.tsx"));
const SellerBillingPage       = lazy(() => import("./pages/dashboard/seller/Billing.tsx"));
const SellerSettingsPage      = lazy(() => import("./pages/dashboard/seller/Settings.tsx"));
const SellerIntegrationPage   = lazy(() => import("./pages/dashboard/seller/Integration.tsx"));
const SellerAddProductPage    = lazy(() => import("./pages/dashboard/seller/AddProduct.tsx"));
const SellerProductsPage      = lazy(() => import("./pages/dashboard/seller/Products.tsx"));
const SellerProductDetailPage  = lazy(() => import("./pages/dashboard/seller/ProductDetail.tsx"));
const SellerOrderDetailPage    = lazy(() => import("./pages/dashboard/seller/OrderDetail.tsx"));
const SellerNotificationsPage      = lazy(() => import("./pages/dashboard/seller/NotificationsPage.tsx"));
const SellerNotificationDetailPage = lazy(() => import("./pages/dashboard/seller/NotificationDetailPage.tsx"));
const AdminNotificationsPage       = lazy(() => import("./pages/dashboard/admin/NotificationsPage.tsx"));
const AdminNotificationDetailPage  = lazy(() => import("./pages/dashboard/admin/NotificationDetailPage.tsx"));
const OrdersPage      = lazy(() => import("./pages/dashboard/admin/OrdersPage.jsx"));
const AdminOrderDetailPage = lazy(() => import("./pages/dashboard/admin/AdminOrderDetail.tsx"));
const AdminSupplierFormPage = lazy(() => import("./pages/dashboard/admin/AdminSupplierForm.tsx"));
const AdminStoreFormPage = lazy(() => import("./pages/dashboard/admin/AdminStoreForm.tsx"));
const SettingsPage    = lazy(() => import("./pages/dashboard/admin/SettingsPage.jsx"));
const UsersPage       = lazy(() => import("./pages/dashboard/admin/UsersPage.tsx"));
const UserDetailPage    = lazy(() => import("./pages/dashboard/admin/UserDetailPage.tsx"));
const SupplierDetailPage = lazy(() => import("./pages/dashboard/admin/SupplierDetailPage.jsx"));
const StoresPage         = lazy(() => import("./pages/dashboard/admin/StoresPage.tsx"));
const StoreDetailPage    = lazy(() => import("./pages/dashboard/admin/StoreDetailPage.tsx"));
const SupplierOrdersPage         = lazy(() => import("./pages/dashboard/supplier/SupplierOrders.tsx"));
const SupplierOrderDetailPage    = lazy(() => import("./pages/dashboard/supplier/SupplierOrderDetail.tsx"));
const SupplierCapabilitiesPage   = lazy(() => import("./pages/dashboard/supplier/SupplierCapabilities.tsx"));
const SupplierPaymentsPage       = lazy(() => import("./pages/dashboard/supplier/SupplierPayments.tsx"));
const SupplierNotificationsPage      = lazy(() => import("./pages/dashboard/supplier/SupplierNotifications.tsx"));
const SupplierNotificationDetailPage = lazy(() => import("./pages/dashboard/supplier/SupplierNotificationDetail.tsx"));
const SupplierSettingsPage       = lazy(() => import("./pages/dashboard/supplier/SupplierSettings.tsx"));
const AdminGlobalMapPage    = lazy(() => import("./pages/dashboard/admin/MapPage.tsx"));
const SellerGlobalMapPage   = lazy(() => import("./pages/dashboard/seller/MapPage.tsx"));
const SupplierGlobalMapPage = lazy(() => import("./pages/dashboard/supplier/MapPage.tsx"));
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
            <Suspense fallback={null}>
              <SellerOrderDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/orders"
          element={
            <Suspense fallback={null}>
              <SellerOrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/billing"
          element={
            <Suspense fallback={null}>
              <SellerBillingPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/settings"
          element={
            <Suspense fallback={null}>
              <SellerSettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/integration"
          element={
            <Suspense fallback={null}>
              <SellerIntegrationPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products/new"
          element={
            <Suspense fallback={null}>
              <SellerAddProductPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products/edit/:id"
          element={
            <Suspense fallback={null}>
              <SellerAddProductPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products/:id"
          element={
            <Suspense fallback={null}>
              <SellerProductDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/products"
          element={
            <Suspense fallback={null}>
              <SellerProductsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/notifications/:id"
          element={
            <Suspense fallback={null}>
              <SellerNotificationDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/notifications"
          element={
            <Suspense fallback={null}>
              <SellerNotificationsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/seller/map"
          element={
            <Suspense fallback={null}>
              <SellerGlobalMapPage />
            </Suspense>
          }
        />
        {/* Dashboard homes have a Suspense wrapper although they are not lazy: the shared boundary keeps
            the current page and its bars on screen while the next page loads. */}
        <Route path="/dashboard/seller/*" element={<Suspense fallback={null}><MyStore /></Suspense>} />
        <Route path="/dashboard/store" element={<MyStore />} />
        <Route
          path="/dashboard/admin/suppliers/new"
          element={
            <Suspense fallback={null}>
              <AdminSupplierFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/suppliers/:id/edit"
          element={
            <Suspense fallback={null}>
              <AdminSupplierFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/suppliers/:id"
          element={
            <Suspense fallback={null}>
              <SupplierDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/suppliers"
          element={
            <Suspense fallback={null}>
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
            <Suspense fallback={null}>
              <AdminOrderDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/orders"
          element={
            <Suspense fallback={null}>
              <OrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/settings"
          element={
            <Suspense fallback={null}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users"
          element={
            <Suspense fallback={null}>
              <UsersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users/new"
          element={
            <Suspense fallback={null}>
              <AdminStoreFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users/:id/edit"
          element={
            <Suspense fallback={null}>
              <AdminStoreFormPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/users/:id"
          element={
            <Suspense fallback={null}>
              <UserDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/stores"
          element={
            <Suspense fallback={null}>
              <StoresPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/stores/:id"
          element={
            <Suspense fallback={null}>
              <StoreDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/notifications/:id"
          element={
            <Suspense fallback={null}>
              <AdminNotificationDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin/notifications"
          element={
            <Suspense fallback={null}>
              <AdminNotificationsPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/admin/payments" element={<Suspense fallback={null}><PaymentsPage /></Suspense>} />
        <Route
          path="/dashboard/admin/map"
          element={
            <Suspense fallback={null}>
              <AdminGlobalMapPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/admin/*" element={<Suspense fallback={null}><AdminDashboard /></Suspense>} />

        {/* Supplier dashboard routes */}
        <Route
          path="/dashboard/supplier/orders/:id"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierOrderDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/orders"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierOrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/capabilities"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierCapabilitiesPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/revenue"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierPaymentsPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/supplier/payments" element={<Navigate to="/dashboard/supplier/revenue" replace />} />
        <Route
          path="/dashboard/supplier/notifications/:id"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierNotificationDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/notifications"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierNotificationsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/settings"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierSettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/supplier/map"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SupplierGlobalMapPage />
            </Suspense>
          }
        />
        <Route path="/dashboard/supplier/*" element={<Suspense fallback={null}><SupplierHomePage /></Suspense>} />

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
