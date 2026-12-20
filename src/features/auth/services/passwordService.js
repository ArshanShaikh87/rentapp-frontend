import { apiRequest } from "../../../lib/apiClient";

// POST /api/v1/auth/change-password   (204 No Content)
// The backend invalidates the session after a successful change,
// so the user has to log in again with the new password.
export function changePassword({ currentPassword, newPassword }) {
  return apiRequest("/api/v1/auth/change-password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });
}