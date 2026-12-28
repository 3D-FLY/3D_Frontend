import "./App.css";
import { Suspense, lazy } from "react";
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
import ScrollToTop from "./components/ui/ScrollToTop.tsx";
import LoadingPage from "./pages/LoadingPage.tsx";
import PartnerMapPage from "./pages/PartnerMapPage.jsx";
import { SHOW_DASHBOARDS } from "./constants/showDashboards.ts";
import { PartnerLocationsProvider } from "./features/network/PartnerLocationsContext.jsx";

// The import() calls must stay inside the condition: this keeps the code out of a build with VITE_HIDE_DASHBOARDS="true".
const DashboardRoutes = SHOW_DASHBOARDS ? lazy(() => import("./pages/dashboard/DashboardRoutes.tsx")) : null;
const LoginForm = SHOW_DASHBOARDS ? lazy(() => import("./features/auth/LoginForm.tsx")) : null;
const RegistrationForm = SHOW_DASHBOARDS ? lazy(() => import("./features/auth/RegistrationForm.tsx")) : null;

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
          path="/dashboard/*"
          element={
            DashboardRoutes ? (
              <Suspense fallback={<LoadingPage />}>
                <DashboardRoutes />
              </Suspense>
            ) : (
              <Navigate to="/" replace />
            )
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
          <Route
            path="/register"
            element={RegistrationForm ? <Suspense fallback={null}><RegistrationForm /></Suspense> : <Navigate to="/join" replace />}
          />
          <Route
            path="/login"
            element={LoginForm ? <Suspense fallback={null}><LoginForm /></Suspense> : <Navigate to="/" replace />}
          />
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
