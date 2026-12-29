import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import LoginPage from "./features/auth/pages/LoginPage";
import { useAuth } from "./features/auth/context/AuthContext";
import OwnerLayout from "./layouts/OwnerLayout";
import TenantLayout from "./layouts/TenantLayout";
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import TenantDashboardPage from "./features/dashboard/pages/TenantDashboardPage";
import SocietiesPage from "./features/societies/pages/SocietiesPage";
import PropertiesPage from "./features/properties/pages/PropertiesPage";
import TenantsPage from "./features/tenants/pages/TenantsPage";
import TenantProfilePage from "./features/tenants/pages/TenantProfilePage";
import ChangePasswordPage from "./features/auth/pages/ChangePasswordPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import TenanciesPage from "./features/tenancies/pages/TenanciesPage";

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg text-text">
      <p className="text-sm text-text-soft">Checking your session...</p>
    </div>
  );
}

// After login, go back to the page the user originally tried to open.
function RedirectAfterLogin() {
  const location = useLocation();
  return <Navigate to={location.state?.from ?? "/dashboard"} replace />;
}

export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Splash />;

  // Logged out: only the login page is reachable.
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
              state={{ from: location.pathname + location.search }}
            />
          }
        />
      </Routes>
    );
  }

  if (user.role === "OWNER") {
    return (
      <Routes>
        <Route path="/login" element={<RedirectAfterLogin />} />

        <Route element={<OwnerLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/societies" element={<SocietiesPage />} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route path="/tenants" element={<TenantsPage />} />
          <Route path="/payments" element={<ComingSoonPage title="Payments" />} />
          <Route path="/reports" element={<ComingSoonPage title="Reports" />} />
          <Route path="/settings" element={<ComingSoonPage title="Settings" />} />
          <Route path="/tenancies" element={<TenanciesPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    );
  }

  if (user.role === "TENANT") {
    // A tenant who still has the temporary password can only open the change-password page.
    const mustChangePassword = user.mustChangePassword === true;

    return (
      <Routes>
        <Route path="/login" element={<RedirectAfterLogin />} />

        <Route element={<TenantLayout />}>
          <Route path="/change-password" element={<ChangePasswordPage />} />

          {mustChangePassword ? (
            <Route path="*" element={<Navigate to="/change-password" replace />} />
          ) : (
            <>
              <Route path="/dashboard" element={<TenantDashboardPage />} />
              <Route path="/profile" element={<TenantProfilePage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </>
          )}
        </Route>
      </Routes>
    );
  }

  return (
    <p className="p-8 text-danger">
      Your account does not have a supported role.
    </p>
  );
}