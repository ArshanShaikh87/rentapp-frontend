import { useCallback, useState } from "react";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Notice from "../../../components/ui/Notice";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { getTenants } from "../../tenants/service/tenantService";
import { getProperties } from "../../properties/service/propertyService";
import { getSocieties } from "../../societies/service/societyService";
import { today } from "../utils";

export default function TenancyForm({ tenancy, activeTenancies, onSubmit, onCancel }) {
  const isEdit = Boolean(tenancy);
  const [values, setValues] = useState({
    tenantId: "",
    propertyId: "",
    startDate: today(),
    monthlyRent: tenancy?.monthlyRent ?? "",
    securityDeposit: tenancy?.securityDeposit ?? "",
    rentDueDay: tenancy?.rentDueDay ?? 5,
    noticePeriodDays: tenancy?.noticePeriodDays ?? 30,
    agreementUrl: tenancy?.agreementUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadOptions = useCallback(
    () =>
      isEdit
        ? Promise.resolve([[], [], []])
        : Promise.all([getTenants(), getProperties(), getSocieties()]),
    [isEdit]
  );
  const { data, loading, error: loadError } = useAsyncData(loadOptions);
  const [tenants, properties, societies] = data ?? [[], [], []];

  const tenantOptions = tenants
    .filter((t) => t.isActive && !activeTenancies.some((a) => a.tenantId === t.tenantId))
    .map((t) => ({ value: t.tenantId, label: t.fullName }));

  const propertyOptions = properties
    .filter(
      (p) =>
        societies.some((s) => s.id === p.societyId) &&
        !activeTenancies.some((a) => a.propertyId === p.id)
    )
    .map((p) => ({
      value: p.id,
      label: `${societies.find((s) => s.id === p.societyId).name}, ${p.propertyNumber}`,
    }));

  const field = (name) => ({
    id: name,
    value: values[name],
    onChange: (e) => setValues((prev) => ({ ...prev, [name]: e.target.value })),
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const terms = {
      monthlyRent: Number(values.monthlyRent),
      securityDeposit: Number(values.securityDeposit),
      rentDueDay: Number(values.rentDueDay),
      noticePeriodDays: Number(values.noticePeriodDays),
      agreementUrl: values.agreementUrl.trim() || null,
    };
    try {
      await onSubmit(
        isEdit
          ? terms
          : {
              ...terms,
              tenantId: Number(values.tenantId),
              propertyId: Number(values.propertyId),
              startDate: values.startDate,
            }
      );
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {(error || loadError) && <Notice>{error || loadError}</Notice>}

      {!isEdit && (
        <>
          <Select label="Tenant" options={tenantOptions} required disabled={loading}
            placeholder={loading ? "Loading..." : "Select a tenant"} {...field("tenantId")} />
          <Select label="Property" options={propertyOptions} required disabled={loading}
            placeholder={loading ? "Loading..." : "Select a vacant property"} {...field("propertyId")} />
          <Input label="Start date" type="date" max={today()} required {...field("startDate")} />
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Monthly rent (₹)" type="number" min="0.01" step="0.01" required {...field("monthlyRent")} />
        <Input label="Security deposit (₹)" type="number" min="0" step="0.01" required {...field("securityDeposit")} />
        <Input label="Rent due day" type="number" min="1" max="31" required {...field("rentDueDay")} />
        <Input label="Notice period (days)" type="number" min="0" max="365" required {...field("noticePeriodDays")} />
      </div>
      <Input label="Agreement link (optional)" type="url" maxLength={1000} {...field("agreementUrl")} />

      <div className="flex gap-3">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>{isEdit ? "Save changes" : "Create tenancy"}</Button>
      </div>
    </form>
  );
}