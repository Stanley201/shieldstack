const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "API request failed");
  }
  return res.json();
}

export const api = {
  getTenant: () => fetchApi<{ tenant: unknown; whiteLabel: unknown; user: unknown }>("/v1/tenant"),
  getDashboardStats: () => fetchApi<import("@shieldstack/shared").DashboardStats>("/v1/dashboard/stats"),
  getAssets: () => fetchApi<{ data: import("@shieldstack/shared").Asset[]; total: number }>("/v1/assets"),
  createAsset: (body: { type: string; identifier: string; criticality?: number; tags?: string[] }) =>
    fetchApi<import("@shieldstack/shared").Asset>("/v1/assets", { method: "POST", body: JSON.stringify(body) }),
  discoverAssets: () => fetchApi("/v1/assets/discover", { method: "POST" }),
  getScans: () => fetchApi<{ data: import("@shieldstack/shared").Scan[]; total: number }>("/v1/scans"),
  getScan: (id: string) => fetchApi<import("@shieldstack/shared").Scan>(`/v1/scans/${id}`),
  createScan: (body: { assetId: string; scanProfile: string }) =>
    fetchApi<import("@shieldstack/shared").Scan>("/v1/scans", { method: "POST", body: JSON.stringify(body) }),
  getFindings: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return fetchApi<{ data: import("@shieldstack/shared").Finding[]; total: number }>(`/v1/findings${qs}`);
  },
  getFinding: (id: string) => fetchApi<import("@shieldstack/shared").Finding>(`/v1/findings/${id}`),
  updateFinding: (id: string, status: string) =>
    fetchApi<import("@shieldstack/shared").Finding>(`/v1/findings/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  getReports: () => fetchApi<{ data: import("@shieldstack/shared").Report[]; total: number }>("/v1/reports"),
  createReport: (body: { scanId: string; frameworks: string[] }) =>
    fetchApi<import("@shieldstack/shared").Report>("/v1/reports", { method: "POST", body: JSON.stringify(body) }),
  getRemediationTickets: () =>
    fetchApi<{ data: import("@shieldstack/shared").RemediationTicket[]; total: number }>("/v1/remediation/tickets"),
  createRemediationTicket: (findingId: string) =>
    fetchApi<import("@shieldstack/shared").RemediationTicket>("/v1/remediation/tickets", { method: "POST", body: JSON.stringify({ findingId }) }),
  getIntegrations: () => fetchApi<{ data: import("@shieldstack/shared").Integration[] }>("/v1/integrations"),
  connectIntegration: (provider: string) =>
    fetchApi<import("@shieldstack/shared").Integration>(`/v1/integrations/${provider}/connect`, { method: "POST" }),
  getAuditLogs: () => fetchApi<{ data: import("@shieldstack/shared").AuditLog[] }>("/v1/audit-logs"),
  getSubTenants: () => fetchApi<{ data: import("@shieldstack/shared").Tenant[] }>("/v1/tenants"),
  createSubTenant: (body: { name: string; planTier: string }) =>
    fetchApi<import("@shieldstack/shared").Tenant>("/v1/tenants", { method: "POST", body: JSON.stringify(body) }),
  getComplianceMappings: () => fetchApi("/v1/compliance/mappings"),
  getReportDownload: (id: string) =>
    fetchApi<{ url: string; expiresIn: number }>(`/v1/reports/${id}/download`),
};
