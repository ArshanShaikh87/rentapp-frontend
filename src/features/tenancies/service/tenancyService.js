import { apiRequest } from "../../../lib/apiClient";

const BASE = "/api/v1/tenancies";

export const getTenancies = () => apiRequest(BASE);
export const getMyTenancies = () => apiRequest(`${BASE}/me`);
export const createTenancy = (body) => apiRequest(BASE, { method: "POST", body });
export const updateTenancy = (id, body) =>
  apiRequest(`${BASE}/${id}`, { method: "PUT", body });
export const closeTenancy = (id, body) =>
  apiRequest(`${BASE}/${id}/close`, { method: "POST", body });