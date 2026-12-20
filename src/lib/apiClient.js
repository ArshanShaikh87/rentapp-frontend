import { getCsrfToken } from "../features/auth/services/authService";
import { toApiError, toNetworkError, toUnexpectedResponseError } from "./errors";

export { ApiError } from "./errors";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * Shared request helper for all feature services.
 * - Always sends the session cookie.
 * - Adds the CSRF header for every non-GET request.
 * - Every failure becomes an ApiError whose `message` is safe to show on screen.
 */
export async function apiRequest(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (method !== "GET") {
    headers["X-XSRF-TOKEN"] = await getCsrfToken();
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw toNetworkError();
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    throw toUnexpectedResponseError(response.status);
  }
}