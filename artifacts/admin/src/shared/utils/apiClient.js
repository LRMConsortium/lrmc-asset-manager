import { getApiUrl } from "./env";
import { serviceToken } from "./serviceToken";

/**
 * apiClient(path, optionsOrMethod?, body?)
 *
 * Accepts two calling conventions:
 *   apiClient("founder/profile")                              — GET
 *   apiClient("founder/profile", "DELETE")                   — positional method
 *   apiClient("founder/profile", "POST", { foo: "bar" })     — positional method + body
 *   apiClient("founder/profile", { method: "PUT", body: … }) — fetch-style options object
 */
export async function apiClient(path, optionsOrMethod = "GET", legacyBody = null) {
  let method, rawBody;

  if (optionsOrMethod && typeof optionsOrMethod === "object") {
    // Fetch-style: second arg is an options object
    method  = optionsOrMethod.method ?? "GET";
    rawBody = optionsOrMethod.body   ?? null;   // already-stringified or null
  } else {
    // Positional: second arg is a method string, third arg is the body object
    method  = optionsOrMethod;
    rawBody = legacyBody !== null ? JSON.stringify(legacyBody) : null;
  }

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${serviceToken()}`,
    },
  };

  if (rawBody) {
    options.body = rawBody;
  }

  const response = await fetch(`/api/${path}`, options);

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`API Error ${response.status}: ${errorText}`);
  }

  return response.json();
}
