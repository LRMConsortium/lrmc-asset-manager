import { getApiUrl, getServiceToken } from "./env.js";

export async function apiClient(path, method = "GET", body = null) {
  const url = `${getApiUrl()}/api/${path}`;

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getServiceToken()}`
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}
