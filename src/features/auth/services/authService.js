import { toApiError, toNetworkError, toUnexpectedResponseError, ApiError } from "../../../lib/errors";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Read a cookie stored by the browser.
function getCookie(name) {
  const cookies = document.cookie.split(";");

  const cookie = cookies.find((item) =>
    item.trim().startsWith(`${name}=`)
  );

  return cookie
    ? decodeURIComponent(cookie.trim().substring(name.length + 1))
    : null;
}

// fetch() + friendly errors. `messages` overrides the fallback text per status code.
async function request(path, options, messages) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      ...options,
    });
  } catch {
    throw toNetworkError();
  }

  if (!response.ok) {
    throw await toApiError(response, messages);
  }

  return response;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    throw toUnexpectedResponseError(response.status);
  }
}

// Initialize CSRF token and obtain the raw cookie value.
export async function getCsrfToken() {
  await request("/api/v1/auth/csrf", {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  const csrfToken = getCookie("XSRF-TOKEN");

  if (!csrfToken) {
    throw new ApiError("Unable to start a secure session. Please refresh the page and try again.", 0);
  }

  return csrfToken;
}

// Authenticate the user.
export async function loginUser(credentials) {
  const csrfToken = await getCsrfToken();

  const response = await request(
    "/api/v1/auth/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": csrfToken,
        Accept: "application/json",
      },
      body: JSON.stringify({
        loginId: credentials.loginId,
        password: credentials.password,
      }),
    },
    // For the login call a rejected request means the details were wrong.
    {
      401: "Incorrect login ID or password.",
      403: "Incorrect login ID or password.",
    }
  );

  return readJson(response);
}

// Retrieve the currently authenticated user.
export async function getCurrentUser() {
  const response = await request("/api/v1/auth/me", {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  return readJson(response);
}

// Logout the current user.
export async function logoutUser() {
  const csrfToken = await getCsrfToken();

  await request("/api/v1/auth/logout", {
    method: "POST",
    headers: {
      "X-XSRF-TOKEN": csrfToken,
      Accept: "application/json",
    },
  });

  return true;
}