import { getApiUrl } from "./env";
import { serviceToken } from "./serviceToken";

export async function apiClient(path, method = "GET", body = null) {
  const baseUrl = getApiUrl();
  const url = `${baseUrl}/api/${path}`;

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${serviceToken()}`
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`API Error ${response.status}: ${errorText}`);
  }

  return response.json();
}
