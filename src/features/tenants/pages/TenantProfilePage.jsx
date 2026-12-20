import { useState } from "react";
import Notice from "../../../components/ui/Notice";
import { useAsyncData } from "../../../hooks/useAsyncData";
import TenantForm from "../components/TenantForm";
import { getMyProfile, updateMyProfile } from "../service/tenantService";

// The tenant's own profile (PUT /tenants/me). Rendered inside TenantLayout.
export default function TenantProfilePage() {
  const { data: profile, loading, error, reload } = useAsyncData(getMyProfile);
  const [notice, setNotice] = useState("");

  const handleSave = async (values) => {
    await updateMyProfile(values);
    setNotice("Profile updated successfully.");
    setTimeout(() => setNotice(""), 4000);
    reload();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="mb-0 text-2xl font-semibold text-text">My profile</h1>
        <p className="mb-0 mt-1 text-sm text-text-soft">
          Keep your contact and emergency details up to date.
        </p>
      </div>

      {notice && <Notice type="success">{notice}</Notice>}
      {loading && !profile && <p className="text-sm text-text-soft">Loading your profile...</p>}
      {!loading && error && <Notice>{error}</Notice>}

      {profile && (
        <div className="rounded-2xl border border-border bg-surface p-6">
          {/* key: after a reload the form starts again from what is saved */}
          <TenantForm
            key={`${profile.fullName}|${profile.phoneNo}|${profile.emergencyContactName}|${profile.emergencyContactPhone}`}
            tenant={profile}
            submitLabel="Save profile"
            onSubmit={handleSave}
          />
        </div>
      )}
    </div>
  );
}