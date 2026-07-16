import { getServiceToken } from "./env";

// Simple accessor for the LRMC service token
export function serviceToken() {
  const token = getServiceToken();

  if (!token) {
    console.warn("LRMC Warning: No service token found in environment variables.");
  }

  return token;
}
