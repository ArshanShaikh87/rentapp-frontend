import { useState } from "react";
import { Plus } from "lucide-react";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Notice from "../../../components/ui/Notice";
import { useAsyncData } from "../../../hooks/useAsyncData";
import TenancyForm from "../components/TenancyForm";
import CloseTenancyForm from "../components/CloseTenancyForm";
import { closeTenancy, createTenancy, getTenancies, updateTenancy } from "../service/tenancyService";
import { formatDate, money } from "../utils";

const filters = [
  { value: "ACTIVE", label: "Active" },
  { value: "ENDED", label: "Ended" },
  { value: "ALL", label: "All" },
];
const titles = { create: "New tenancy", edit: "Edit tenancy", close: "Close tenancy" };

export default function TenanciesPage() {
  const { data, loading, error, reload } = useAsyncData(getTenancies);
  const [filter, setFilter] = useState("ACTIVE");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  const all = data ?? [];
  const list = all.filter((t) => filter === "ALL" || t.status === filter);
  const close = () => setDialog(null);

  const done = (message) => {
    close();
    setNotice(message);
    setTimeout(() => setNotice(""), 4000);
    reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="mb-0 text-2xl font-semibold text-text">Tenancies</h1>
        <Button size="sm" fullWidth={false} disabled={!data} onClick={() => setDialog({ mode: "create" })}>
          <Plus size={16} /> New tenancy
        </Button>
      </div>

      {notice && <Notice type="success">{notice}</Notice>}
      {error && <Notice>{error}</Notice>}

      <div className="flex gap-2">
        {filters.map((f) => (
          <Button key={f.value} size="sm" fullWidth={false}
            variant={filter === f.value ? "primary" : "outline"} onClick={() => setFilter(f.value)}>
            {f.label}
          </Button>
        ))}
      </div>

      {loading && !data && <p className="text-text-soft">Loading tenancies...</p>}
      {data && list.length === 0 && <p className="text-text-soft">No tenancies here yet.</p>}

      <ul className="space-y-3">
        {list.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
            <div>
              <p className="mb-0 font-semibold text-text">{t.tenantName}</p>
              <p className="mb-0 text-sm text-text-soft">{t.societyName}, {t.propertyNumber}</p>
              <p className="mb-0 text-sm text-text-soft">
                {formatDate(t.startDate)} to {t.endDate ? formatDate(t.endDate) : "present"}
              </p>
              {t.endReason && <p className="mb-0 text-sm text-text-soft">Reason: {t.endReason}</p>}
            </div>
            <div>
              <p className="mb-0 font-semibold text-text">{money(t.monthlyRent)} per month</p>
              <p className="mb-0 text-sm text-text-soft">
                Deposit {money(t.securityDeposit)}, due day {t.rentDueDay}
              </p>
            </div>
            {t.status === "ACTIVE" && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" fullWidth={false}
                  onClick={() => setDialog({ mode: "edit", tenancy: t })}>Edit</Button>
                <Button size="sm" variant="outline" fullWidth={false}
                  onClick={() => setDialog({ mode: "close", tenancy: t })}>Close</Button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {dialog && (
        <Modal title={titles[dialog.mode]} onClose={close}>
          {dialog.mode === "close" ? (
            <CloseTenancyForm tenancy={dialog.tenancy} onCancel={close}
              onSubmit={async (body) => {
                await closeTenancy(dialog.tenancy.id, body);
                done("Tenancy closed.");
              }} />
          ) : (
            <TenancyForm tenancy={dialog.tenancy} onCancel={close}
              activeTenancies={all.filter((t) => t.status === "ACTIVE")}
              onSubmit={async (body) => {
                if (dialog.mode === "edit") await updateTenancy(dialog.tenancy.id, body);
                else await createTenancy(body);
                done(dialog.mode === "edit" ? "Changes saved." : "Tenancy created.");
              }} />
          )}
        </Modal>
      )}
    </div>
  );
}