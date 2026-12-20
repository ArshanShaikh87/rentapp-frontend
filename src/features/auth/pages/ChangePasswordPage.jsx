import { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import Button from "../../../components/ui/Button";
import PasswordInput from "../../../components/ui/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { changePassword } from "../services/passwordService";

// Mirrors ChangePasswordRequestDto (new password 8-72 chars) + "must differ from current".
function validate({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};

  if (!currentPassword) errors.currentPassword = "Enter your current password";

  if (!newPassword) errors.newPassword = "Enter a new password";
  else if (newPassword.length < 8) errors.newPassword = "Password must be at least 8 characters";
  else if (newPassword.length > 72) errors.newPassword = "Password must be 72 characters or less";
  else if (newPassword === currentPassword)
    errors.newPassword = "New password must be different from the current password";

  if (!confirmPassword) errors.confirmPassword = "Confirm your new password";
  else if (confirmPassword !== newPassword) errors.confirmPassword = "Passwords do not match";

  return errors;
}

export default function ChangePasswordPage() {
  const { user, clearSession } = useAuth();
  const forced = user?.mustChangePassword === true;

  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setDone(true);
    } catch (err) {
      if (err.status === 401) {
        setErrors({ currentPassword: err.message || "Current password is incorrect" });
      } else {
        setServerError(err.message || "Unable to change password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // The backend ends the session after a password change, so the user must log in again.
  if (done) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <CheckCircle2 size={44} className="mx-auto text-success" />
        <h1 className="mb-0 mt-4 text-xl font-semibold text-text">Password changed</h1>
        <p className="mb-0 mt-2 text-sm text-text-soft">
          For your security you have been signed out. Please log in again with your new password.
        </p>
        <div className="mt-6 flex justify-center">
          <Button fullWidth={false} onClick={clearSession}>Go to login</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-surface-secondary p-3 text-secondary">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1 className="mb-0 text-xl font-semibold text-text">
              {forced ? "Set a new password" : "Change password"}
            </h1>
            <p className="mb-0 text-sm text-text-soft">
              {forced
                ? "Please set your own password before you continue."
                : "Choose a new password for your account."}
            </p>
          </div>
        </div>

        {forced && (
          <p className="mb-0 mt-5 rounded-xl border border-info/20 bg-info/10 px-4 py-3 text-xs leading-5 text-info">
            Use the temporary password given by your property owner as the current password.
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <PasswordInput
            id="current-password"
            name="currentPassword"
            label={forced ? "Temporary password" : "Current password"}
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={handleChange}
            error={errors.currentPassword}
            disabled={submitting}
          />
          <PasswordInput
            id="new-password"
            name="newPassword"
            label="New password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={handleChange}
            error={errors.newPassword}
            disabled={submitting}
          />
          <PasswordInput
            id="confirm-password"
            name="confirmPassword"
            label="Confirm new password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            disabled={submitting}
          />

          {serverError && (
            <p role="alert" className="mb-0 text-sm font-medium text-danger">{serverError}</p>
          )}

          <div className="pt-2">
            <Button type="submit" loading={submitting}>Change password</Button>
          </div>
        </form>
      </div>
    </div>
  );
}