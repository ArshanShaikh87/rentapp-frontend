import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { KeyRound, Pencil, Plus, RefreshCw, Search, UserCheck, UserX, Users } from "lucide-react";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import Notice from "../../../components/ui/Notice";
import Select from "../../../components/ui/Select";
import Pagination from "../../../components/ui/Pagination";
import { useAsyncData } from "../../../hooks/useAsyncData";
import TenantForm from "../components/TenantForm";
import CredentialsDialog from "../components/CredentialsDialog";
import {
  createTenant,
  deactivateTenant,
  getTenants,
  reactivateTenant,
  resetTenantPassword,
  updateTenant,
} from "../service/tenantService";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const actionButton =
  "inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";

function TenantsPage() {
  const { data, loading, error, reload } = useAsyncData(getTenants);
  const tenants = useMemo(
    () => [...(data ?? [])].sort((a, b) => a.fullName.localeCompare(b.fullName)),
    [data]
  );

  // Filters + page live in the URL: /tenants?q=rahul&status=active&page=2
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const statusFilter = searchParams.get("status") ?? "";
  const requestedPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const updateParams = (changes) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value === "" || value === null || value === undefined) next.delete(key);
          else next.set(key, String(value));
        });
        return next;
      },
      { replace: true }
    );
  };

  // dialog: null | { mode: "create" } | { mode: "edit" | "deactivate" | "reset", tenant }
  const [dialog, setDialog] = useState(null);
  const [credentials, setCredentials] = useState(null); // { title, loginId, temporaryPassword }
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [working, setWorking] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const activeCount = tenants.filter((t) => t.isActive).length;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tenants.filter((t) => {
      if (statusFilter === "active" && !t.isActive) return false;
      if (statusFilter === "inactive" && t.isActive) return false;
      if (!term) return true;
      return (
        t.fullName.toLowerCase().includes(term) ||
        (t.email ?? "").toLowerCase().includes(term) ||
        (t.phoneNo ?? "").includes(term)
      );
    });
  }, [tenants, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const closeDialog = () => {
    setDialog(null);
    setActionError("");
  };

  const showNotice = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 4000);
  };

  // Create / Edit (errors are shown inside the form)
  const handleSave = async (values) => {
    if (dialog.mode === "edit") {
      await updateTenant(dialog.tenant.tenantId, values);
      closeDialog();
      showNotice("Tenant updated successfully.");
    } else {
      const created = await createTenant(values);
      closeDialog();
      setCredentials({
        title: "Tenant created",
        loginId: created.loginId,
        temporaryPassword: created.temporaryPassword,
      });
    }
    reload();
  };

  // Deactivate / Reset password (errors are shown inside the confirm dialog)
  const runConfirmedAction = async () => {
    const { mode, tenant } = dialog;
    setWorking(true);
    setActionError("");
    try {
      if (mode === "deactivate") {
        await deactivateTenant(tenant.tenantId);
        closeDialog();
        showNotice(`${tenant.fullName} has been deactivated.`);
      } else {
        const result = await resetTenantPassword(tenant.tenantId);
        closeDialog();
        setCredentials({
          title: "Password reset",
          loginId: result.loginId,
          temporaryPassword: result.temporaryPassword,
        });
      }
      reload();
    } catch (err) {
      setActionError(err.message || "Something went wrong. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  const handleReactivate = async (tenant) => {
    setBusyId(tenant.tenantId);
    try {
      await reactivateTenant(tenant.tenantId);
      showNotice(`${tenant.fullName} has been reactivated.`);
      reload();
    } catch (err) {
      showNotice(err.message || "Unable to reactivate tenant.");
    } finally {
      setBusyId(null);
    }
  };

  const initialLoading = loading && !data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mb-0 text-2xl font-semibold text-text">Tenants</h1>
          <p className="mb-0 mt-1 text-sm text-text-soft">
            Add tenants and manage their login access.
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" size="sm" fullWidth={false} onClick={reload} disabled={loading}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
          <Button size="sm" fullWidth={false} onClick={() => setDialog({ mode: "create" })}>
            <Plus size={16} />
            Add tenant
          </Button>
        </div>
      </div>

      {notice && <Notice type="success">{notice}</Notice>}

      {/* Counts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total tenants", value: tenants.length },
          { label: "Active", value: activeCount },
          { label: "Inactive", value: tenants.length - activeCount },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-surface-secondary p-3 text-secondary">
                <Users size={22} />
              </div>
              <div>
                <p className="mb-0 text-sm text-text-soft">{item.label}</p>
                <p className="mb-0 text-2xl font-semibold text-text">{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {initialLoading && (
        <div className="py-12 text-center text-text-soft">Loading tenants...</div>
      )}

      {!loading && error && <Notice>{error}</Notice>}

      {!loading && !error && tenants.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center">
          <Users size={36} className="mx-auto text-text-soft" />
          <h3 className="mb-0 mt-4 font-medium text-text">No tenants yet</h3>
          <p className="mb-0 mt-2 text-sm text-text-soft">
            Add your first tenant. They will get a temporary password to log in.
          </p>
          <div className="mt-5 flex justify-center">
            <Button size="sm" fullWidth={false} onClick={() => setDialog({ mode: "create" })}>
              <Plus size={16} />
              Add tenant
            </Button>
          </div>
        </div>
      )}

      {tenants.length > 0 && (
        <>
          {/* Filters */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-soft" />
              <input
                type="text"
                value={search}
                onChange={(e) => updateParams({ q: e.target.value, page: "" })}
                placeholder="Search by name, email or phone"
                aria-label="Search tenants"
                className="w-full rounded-xl border border-border bg-surface py-3 pl-10 pr-4 text-sm text-text outline-none transition placeholder:text-text-soft/65 focus:border-secondary focus:ring-4 focus:ring-secondary/10"
              />
            </div>
            <Select
              id="filter-status"
              aria-label="Filter by status"
              placeholder="All statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => updateParams({ status: e.target.value, page: "" })}
            />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface py-10 text-center text-sm text-text-soft">
              No tenants match your filters.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-border bg-surface-secondary text-xs uppercase tracking-wider text-text-soft">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Name</th>
                      <th className="px-5 py-3 font-semibold">Email (login ID)</th>
                      <th className="px-5 py-3 font-semibold">Phone</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((tenant) => (
                      <tr key={tenant.tenantId} className="border-b border-border last:border-0">
                        <td className="px-5 py-4 font-medium text-text">{tenant.fullName}</td>
                        <td className="px-5 py-4 text-text-soft">{tenant.email}</td>
                        <td className="px-5 py-4 text-text-soft">{tenant.phoneNo}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              tenant.isActive ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                            }`}
                          >
                            {tenant.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setDialog({ mode: "edit", tenant })}
                              className={`${actionButton} text-text-soft hover:bg-surface-secondary hover:text-text`}
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDialog({ mode: "reset", tenant })}
                              className={`${actionButton} text-text-soft hover:bg-surface-secondary hover:text-text`}
                              title="Generate a new temporary password"
                            >
                              <KeyRound size={14} />
                              Reset password
                            </button>
                            {tenant.isActive ? (
                              <button
                                type="button"
                                onClick={() => setDialog({ mode: "deactivate", tenant })}
                                className={`${actionButton} text-danger hover:bg-danger/10`}
                              >
                                <UserX size={14} />
                                Deactivate
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleReactivate(tenant)}
                                disabled={busyId === tenant.tenantId}
                                className={`${actionButton} text-success hover:bg-success/10`}
                              >
                                <UserCheck size={14} />
                                {busyId === tenant.tenantId ? "Please wait..." : "Reactivate"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={filtered.length}
                pageSize={PAGE_SIZE}
                onPageChange={(next) => updateParams({ page: next === 1 ? "" : next })}
              />
            </>
          )}
        </>
      )}

      {/* Create / Edit */}
      {(dialog?.mode === "create" || dialog?.mode === "edit") && (
        <Modal
          title={dialog.mode === "edit" ? "Edit tenant" : "Add tenant"}
          description={
            dialog.mode === "edit"
              ? "Update the tenant's contact details."
              : "A temporary password will be generated after you save."
          }
          onClose={closeDialog}
        >
          <TenantForm tenant={dialog.tenant} onSubmit={handleSave} onCancel={closeDialog} />
        </Modal>
      )}

      {/* Deactivate */}
      {dialog?.mode === "deactivate" && (
        <ConfirmDialog
          title="Deactivate tenant?"
          message={`${dialog.tenant.fullName} will no longer be able to log in. You can reactivate them later.`}
          confirmLabel="Deactivate"
          loading={working}
          error={actionError}
          onConfirm={runConfirmedAction}
          onCancel={closeDialog}
        />
      )}

      {/* Reset password */}
      {dialog?.mode === "reset" && (
        <ConfirmDialog
          title="Reset password?"
          message={`A new temporary password will be generated for ${dialog.tenant.fullName}. Their current password will stop working and they must set a new one at next login.`}
          confirmLabel="Reset password"
          loading={working}
          error={actionError}
          onConfirm={runConfirmedAction}
          onCancel={closeDialog}
        />
      )}

      {/* One-time temporary password */}
      {credentials && (
        <CredentialsDialog {...credentials} onClose={() => setCredentials(null)} />
      )}
    </div>
  );
}

export default TenantsPage;