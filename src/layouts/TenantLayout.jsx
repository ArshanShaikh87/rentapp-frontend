import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../features/auth/context/AuthContext";
import ThemeToggle from "../components/ui/ThemeToggle";

const navItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "My profile", to: "/profile" },
  { label: "Change password", to: "/change-password" },
];

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
    isActive
      ? "bg-secondary text-secondary-text"
      : "text-text-soft hover:bg-surface-secondary hover:text-text"
  }`;

// Shell for every tenant page. While the tenant must still change the temporary
// password, the navigation is hidden so there is only one way forward.
export default function TenantLayout() {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const mustChangePassword = user?.mustChangePassword === true;

  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    try {
      await logout();
    } catch (err) {
      setError(err.message || "Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <h1 className="mb-0 text-xl font-semibold">
            Rent<span className="text-secondary">App</span>
          </h1>

          {!mustChangePassword && (
            <nav aria-label="Tenant navigation" className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-3">
            <ThemeToggle variant="icon" />
            <span className="hidden text-sm text-text-soft sm:inline">{user?.loginId}</span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-soft transition hover:bg-surface-secondary hover:text-text disabled:opacity-50"
            >
              <LogOut size={16} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {error && (
          <p className="mb-4 text-sm text-danger" role="alert">{error}</p>
        )}
        <Outlet />
      </main>
    </div>
  );
}