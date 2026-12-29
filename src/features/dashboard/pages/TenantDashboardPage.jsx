import { Link } from "react-router-dom";
import { CreditCard, Receipt, User, Zap } from "lucide-react";
import Notice from "../../../components/ui/Notice";
import { useAuth } from "../../auth/context/AuthContext";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { getMyProfile } from "../../tenants/service/tenantService";
import MyTenancyCard from "../../tenancies/components/MyTenancyCard";

const upcoming = [
  { title: "Rent bills", icon: Receipt },
  { title: "Utility bills", icon: Zap },
  { title: "Payments", icon: CreditCard },
];

function Detail({ label, value }) {
  return (
    <div>
      <p className="mb-0 text-xs text-text-soft">{label}</p>
      <p className="mb-0 mt-0.5 text-sm font-medium text-text">{value || "—"}</p>
    </div>
  );
}

// Tenant home. Rendered inside TenantLayout.
export default function TenantDashboardPage() {
  const { user } = useAuth();
  const { data: profile, loading, error } = useAsyncData(getMyProfile);

  return (
    <div className="space-y-8">
      <section>
        <p className="mb-0 text-sm text-text-soft">Tenant dashboard</p>
        <h1 className="mb-0 mt-2 text-2xl font-semibold text-text">
          Welcome back, {profile?.fullName ?? user?.loginId}!
        </h1>
        <p className="mb-0 mt-2 text-sm text-text-soft">
          View your rent bills, utility bills and payment information.
        </p>
      </section>

      {!loading && error && <Notice>{error}</Notice>}

      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-surface-secondary p-3 text-secondary">
              <User size={21} />
            </div>
            <h2 className="mb-0 font-semibold text-text">Your details</h2>
          </div>
          <Link to="/profile" className="text-sm font-medium text-secondary">
            Edit profile
          </Link>
        </div>

        {loading ? (
          <p className="mb-0 mt-5 text-sm text-text-soft">Loading your details...</p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Detail label="Full name" value={profile?.fullName} />
            <Detail label="Email" value={profile?.email ?? user?.loginId} />
            <Detail label="Phone" value={profile?.phoneNo} />
          </div>
        )}
      </section>

      <MyTenancyCard />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {upcoming.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between">
                <p className="mb-0 text-sm font-medium text-text-soft">{item.title}</p>
                <div className="rounded-xl bg-surface-secondary p-3 text-secondary">
                  <Icon size={20} />
                </div>
              </div>
              <p className="mb-0 mt-5 text-sm text-text-soft">Coming soon</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}