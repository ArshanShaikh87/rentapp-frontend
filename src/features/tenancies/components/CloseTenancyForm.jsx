import { useState } from "react";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Notice from "../../../components/ui/Notice";
import { today } from "../utils";

export default function CloseTenancyForm({ tenancy, onSubmit, onCancel }) {
  const [endDate, setEndDate] = useState(today());
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmit({ endDate, reason });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Notice>{error}</Notice>}
      <Input id="endDate" label="End date" type="date" required min={tenancy.startDate}
        max={today()} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      <Input id="reason" label="Reason" required maxLength={500} value={reason}
        onChange={(e) => setReason(e.target.value)} />
      <div className="flex gap-3">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="danger" loading={saving}>Close tenancy</Button>
      </div>
    </form>
  );
}