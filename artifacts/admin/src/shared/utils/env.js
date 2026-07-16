// Determine environment
const isDev = import.meta.env.DEV;

// API URLs
const DEV_API_URL = import.meta.env.VITE_DEV_API_URL || "http://localhost:3000";
const PROD_API_URL = import.meta.env.VITE_PROD_API_URL || "https://lrmconsortium.africa";

// Service token
const SERVICE_TOKEN = import.meta.env.VITE_SERVICE_TOKEN || "";

// Export helpers
export function getApiUrl() {
  return isDev ? DEV_API_URL : PROD_API_URL;
}

export function getServiceToken() {
  return SERVICE_TOKEN;
}
