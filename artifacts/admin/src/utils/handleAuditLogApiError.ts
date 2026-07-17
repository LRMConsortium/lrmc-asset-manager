export function handleAuditLogApiError(error: any): string {
  console.error("Audit Log API Error:", error);

  if (!error) {
    return "Unknown error occurred.";
  }

  if (typeof error === "string") {
    return error;
  }

  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error;
  }

  if (error.message) {
    return error.message;
  }

  return "Failed to load audit logs.";
}
