import Notice from "../../../components/ui/Notice";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { getMyTenancies } from "../service/tenancyService";
import { formatDate, money } from "../utils";

export default function MyTenancyCard() {
  const { data, loading, error } = useAsyncData(getMyTenancies);

  if (loading) return <p className="text-sm text-text-soft">Loading your tenancy...</p>;
  if (error) return <Notice>{error}</Notice>;

  return (
    <section className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="mb-0 font-semibold text-text">My tenancy</h2>
      {data.length === 0 && (
        <p className="mb-0 mt-3 text-sm text-text-soft">No tenancy has been assigned to you yet.</p>
      )}
      {data.map((t) => (
        <div key={t.id} className="mt-4 border-t border-border pt-4 text-sm text-text-soft">
          <p className="mb-0 font-medium text-text">
            {t.societyName}, {t.propertyNumber} ({t.status === "ACTIVE" ? "Active" : "Ended"})
          </p>
          <p className="mb-0">From {formatDate(t.startDate)}{t.endDate && ` to ${formatDate(t.endDate)}`}</p>
          <p className="mb-0">
            Rent {money(t.monthlyRent)}, due day {t.rentDueDay}. Deposit {money(t.securityDeposit)}.
          </p>
        </div>
      ))}
    </section>
  );
}