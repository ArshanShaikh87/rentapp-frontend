import { apiRequest } from "../../../lib/apiClient";

const BASE = "/api/v1/tenants";

// ---------- Owner ----------

// GET /api/v1/tenants  (active and inactive tenants of the logged-in owner)
export function getTenants() {
  return apiRequest(BASE);
}

// GET /api/v1/tenants/{id}
export function getTenantById(id) {
  return apiRequest(`${BASE}/${id}`);
}

// POST /api/v1/tenants
// Response: { tenantId, fullName, loginId, temporaryPassword, message }
export function createTenant(tenantData) {
  return apiRequest(BASE, { method: "POST", body: tenantData });
}

// PUT /api/v1/tenants/{id}
export function updateTenant(id, tenantData) {
  return apiRequest(`${BASE}/${id}`, { method: "PUT", body: tenantData });
}

// PATCH /api/v1/tenants/{id}/deactivate
export function deactivateTenant(id) {
  return apiRequest(`${BASE}/${id}/deactivate`, { method: "PATCH" });
}

// PATCH /api/v1/tenants/{id}/reactivate
export function reactivateTenant(id) {
  return apiRequest(`${BASE}/${id}/reactivate`, { method: "PATCH" });
}

// POST /api/v1/tenants/{id}/reset-password
// Response: { tenantId, loginId, temporaryPassword, message }
export function resetTenantPassword(id) {
  return apiRequest(`${BASE}/${id}/reset-password`, { method: "POST" });
}

// ---------- Tenant (logged-in tenant) ----------

// GET /api/v1/tenants/me   (needs the small backend addition)
export function getMyProfile() {
  return apiRequest(`${BASE}/me`);
}

// PUT /api/v1/tenants/me
export function updateMyProfile(profileData) {
  return apiRequest(`${BASE}/me`, { method: "PUT", body: profileData });
}