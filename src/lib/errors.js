// Central place that turns "something failed" into a message a normal user can read.
// Rule: the screen never shows a raw status code, JSON, SQL or a stack trace.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const NETWORK_ERROR_MESSAGE =
  "Unable to reach the server. Please check your internet connection and try again.";

const SERVER_ERROR_MESSAGE =
  "Something went wrong on our side. Please try again in a moment.";

const STATUS_MESSAGES = {
  400: "Some of the details are not valid. Please check them and try again.",
  401: "Your session has expired. Please log in again.",
  403: "You don't have permission to do this.",
  404: "We couldn't find what you were looking for.",
  408: "The request took too long. Please try again.",
  409: "This conflicts with existing data. Please check and try again.",
  413: "The data you sent is too large.",
  429: "Too many attempts. Please wait a moment and try again.",
};

// Messages written for people are short plain sentences (the backend's own error texts).
// Anything that looks technical is ignored and replaced by a friendly fallback.
function isReadableMessage(text) {
  const message = (text ?? "").trim();

  if (!message || message.length > 200) return false;
  if (/^[{[<]/.test(message)) return false; // JSON or HTML error page
  if (/exception|constraint|sql|hibernate|jdbc|stack ?trace|at \S+\(|\borg\.|\bjava\./i.test(message))
    return false;

  return true;
}

/**
 * Build an ApiError from a failed fetch response.
 * @param overrides  per-call messages by status, e.g. { 401: "Incorrect login ID or password." }
 *                   They are used only when the backend sent no readable message of its own.
 */
export async function toApiError(response, overrides = {}) {
  let body = "";
  try {
    body = await response.text();
  } catch {
    // body could not be read - fall back to the status message
  }

  const { status } = response;
  const fallback =
    overrides[status] ??
    (status >= 500 ? SERVER_ERROR_MESSAGE : STATUS_MESSAGES[status]) ??
    "Something went wrong. Please try again.";

  // 5xx bodies are never shown: they are framework error pages / JSON, not messages for users.
  const message = status < 500 && isReadableMessage(body) ? body.trim() : fallback;

  return new ApiError(message, status);
}

// fetch() itself failed (server down, no internet, CORS blocked, ...).
export function toNetworkError() {
  return new ApiError(NETWORK_ERROR_MESSAGE, 0);
}

// A 2xx response whose body is not valid JSON (e.g. a proxy returned an HTML page).
export function toUnexpectedResponseError(status) {
  return new ApiError(SERVER_ERROR_MESSAGE, status);
}