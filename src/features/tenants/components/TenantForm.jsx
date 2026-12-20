import { useState } from "react";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";

const PHONE = /^\+[1-9][0-9]{7,14}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_MESSAGE = "Enter a valid phone number with country code, e.g. +919876543210";
const RELATIONSHIPS = ["Father", "Mother", "Spouse", "Brother", "Sister", "Friend", "Other"];
const DEFAULT_COUNTRY_CODE = "+91";

// "+91 98765-43210" -> "+919876543210"
const normalizePhone = (value) => value.replace(/[\s\-()]/g, "");
const blankToNull = (value) => (value.trim() === "" ? null : value.trim());

// Mirrors CreateTenantRequestDto / UpdateTenantRequestDto.
function validate(values, isEdit) {
  const errors = {};
  const name = values.fullName.trim();
  const phone = normalizePhone(values.phoneNo);
  const emergencyPhone = normalizePhone(values.emergencyContactPhone);

  if (!name) errors.fullName = "Full name is required";
  else if (name.length < 2) errors.fullName = "Full name must be at least 2 characters";
  else if (name.length > 100) errors.fullName = "Full name must be 100 characters or less";

  if (!isEdit) {
    const email = values.email.trim();
    if (!email) errors.email = "Email is required";
    else if (!EMAIL.test(email)) errors.email = "Enter a valid email address";
  }

  if (!phone) errors.phoneNo = "Phone number is required";
  else if (!PHONE.test(phone)) errors.phoneNo = PHONE_MESSAGE;

  if (values.emergencyContactName.trim().length > 100)
    errors.emergencyContactName = "Name must be 100 characters or less";
  if (values.emergencyContactRelationship.trim().length > 50)
    errors.emergencyContactRelationship = "Relationship must be 50 characters or less";
  if (emergencyPhone && !PHONE.test(emergencyPhone))
    errors.emergencyContactPhone = PHONE_MESSAGE;

  return errors;
}

/**
 * Used for: owner "Add tenant", owner "Edit tenant" and the tenant's own profile.
 * `tenant` present -> edit mode (email is shown but cannot be changed).
 */
export default function TenantForm({ tenant, submitLabel, onSubmit, onCancel }) {
  const isEdit = Boolean(tenant);
  // If the API does not return emergency contact fields, saving would erase them on the server.
  const emergencyNotLoaded = isEdit && !("emergencyContactName" in tenant);

  const [values, setValues] = useState({
    fullName: tenant?.fullName ?? "",
    email: tenant?.email ?? "",
    phoneNo: tenant?.phoneNo ?? DEFAULT_COUNTRY_CODE,
    emergencyContactName: tenant?.emergencyContactName ?? "",
    emergencyContactRelationship: tenant?.emergencyContactRelationship ?? "",
    emergencyContactPhone: tenant?.emergencyContactPhone ?? "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const validationErrors = validate(values, isEdit);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      fullName: values.fullName.trim(),
      phoneNo: normalizePhone(values.phoneNo),
      emergencyContactName: blankToNull(values.emergencyContactName),
      emergencyContactRelationship: blankToNull(values.emergencyContactRelationship),
      emergencyContactPhone: blankToNull(normalizePhone(values.emergencyContactPhone)),
    };
    // Email is the login ID: sent only when creating.
    if (!isEdit) payload.email = values.email.trim().toLowerCase();

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setServerError(err.message || "Unable to save tenant.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input
        id="tenant-name"
        name="fullName"
        label="Full name"
        placeholder="e.g. Rahul Sharma"
        autoComplete="name"
        value={values.fullName}
        onChange={handleChange}
        error={errors.fullName}
        disabled={submitting}
      />

      <div>
        <Input
          id="tenant-email"
          name="email"
          type="email"
          label="Email (used as login ID)"
          placeholder="tenant@example.com"
          autoComplete="off"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          disabled={submitting || isEdit}
        />
        {isEdit && (
          <p className="mb-0 mt-2 text-xs text-text-soft">
            Email is the login ID, so it cannot be changed.
          </p>
        )}
      </div>

      <Input
        id="tenant-phone"
        name="phoneNo"
        label="Phone number"
        placeholder="+919876543210"
        inputMode="tel"
        autoComplete="tel"
        value={values.phoneNo}
        onChange={handleChange}
        error={errors.phoneNo}
        disabled={submitting}
      />

      <div className="border-t border-border pt-4">
        <h3 className="mb-3 text-sm font-semibold text-text">Emergency contact (optional)</h3>

        {emergencyNotLoaded && (
          <p role="alert" className="mb-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger">
            The server did not send the saved emergency contact. Saving now will clear it.
            Ask your developer to return these fields from the tenant API.
          </p>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="tenant-emergency-name"
              name="emergencyContactName"
              label="Contact name"
              placeholder="e.g. Sunita Sharma"
              value={values.emergencyContactName}
              onChange={handleChange}
              error={errors.emergencyContactName}
              disabled={submitting}
            />
            <Input
              id="tenant-emergency-relationship"
              name="emergencyContactRelationship"
              label="Relationship"
              placeholder="e.g. Mother"
              list="tenant-relationship-options"
              value={values.emergencyContactRelationship}
              onChange={handleChange}
              error={errors.emergencyContactRelationship}
              disabled={submitting}
            />
          </div>
          <datalist id="tenant-relationship-options">
            {RELATIONSHIPS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>

          <Input
            id="tenant-emergency-phone"
            name="emergencyContactPhone"
            label="Contact phone"
            placeholder="+919876543210"
            inputMode="tel"
            value={values.emergencyContactPhone}
            onChange={handleChange}
            error={errors.emergencyContactPhone}
            disabled={submitting}
          />
        </div>
      </div>

      {serverError && (
        <p role="alert" className="mb-0 text-sm font-medium text-danger">{serverError}</p>
      )}

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="outline" size="sm" fullWidth={false} onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" fullWidth={false} loading={submitting}>
          {submitLabel ?? (isEdit ? "Save changes" : "Add tenant")}
        </Button>
      </div>
    </form>
  );
}