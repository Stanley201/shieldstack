import {
  assets as seedAssets,
  auditLogs as seedAuditLogs,
  currentUser,
  dashboardStats as seedDashboardStats,
  DEMO_TENANT_ID,
  findings as seedFindings,
  integrations as seedIntegrations,
  msspSubTenants as seedMsspSubTenants,
  remediationTickets as seedRemediationTickets,
  reports as seedReports,
  scans as seedScans,
  tenant,
  whiteLabel,
} from "@shieldstack/shared";
import type {
  Asset,
  AuditLog,
  Finding,
  FindingStatus,
  Integration,
  RemediationTicket,
  Report,
  Scan,
  ScanProfile,
  Tenant,
} from "@shieldstack/shared";
import { v4 as uuidv4 } from "uuid";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

class DataStore {
  tenant = clone(tenant);
  whiteLabel = clone(whiteLabel);
  currentUser = clone(currentUser);
  assets: Asset[] = clone(seedAssets);
  scans: Scan[] = clone(seedScans);
  findings: Finding[] = clone(seedFindings);
  reports: Report[] = clone(seedReports);
  remediationTickets: RemediationTicket[] = clone(seedRemediationTickets);
  integrations: Integration[] = clone(seedIntegrations);
  auditLogs: AuditLog[] = clone(seedAuditLogs);
  msspSubTenants: Tenant[] = clone(seedMsspSubTenants);

  getDashboardStats() {
    const openFindings = this.findings.filter((f) => f.status === "open");
    return {
      ...seedDashboardStats,
      totalAssets: this.assets.length,
      openFindings: openFindings.length,
      criticalFindings: openFindings.filter((f) => f.severity === "critical").length,
      severityBreakdown: {
        critical: openFindings.filter((f) => f.severity === "critical").length,
        high: openFindings.filter((f) => f.severity === "high").length,
        medium: openFindings.filter((f) => f.severity === "medium").length,
        low: openFindings.filter((f) => f.severity === "low").length,
        info: openFindings.filter((f) => f.severity === "info").length,
      },
    };
  }

  createAsset(input: Pick<Asset, "type" | "identifier" | "criticality" | "tags">) {
    const asset: Asset = {
      id: `ast_${uuidv4().slice(0, 8)}`,
      tenantId: DEMO_TENANT_ID,
      lastSeenAt: new Date().toISOString(),
      ...input,
    };
    this.assets.push(asset);
    this.pushAudit("asset.created", "asset", asset.id);
    return asset;
  }

  createScan(input: { assetId: string; scanProfile: ScanProfile }) {
    const asset = this.assets.find((a) => a.id === input.assetId);
    if (!asset) throw new Error("Asset not found");

    const scan: Scan = {
      id: `scn_${uuidv4().slice(0, 8)}`,
      tenantId: DEMO_TENANT_ID,
      assetId: asset.id,
      assetName: asset.identifier.replace(/^https?:\/\//, "").split("/")[0],
      scanProfile: input.scanProfile,
      status: "queued",
      scheduledAt: new Date().toISOString(),
      findingsCount: 0,
      criticalCount: 0,
      phases: [
        { id: uuidv4(), phase: "discovery", status: "queued", slaDeadline: new Date(Date.now() + 2 * 3600000).toISOString(), progress: 0 },
        { id: uuidv4(), phase: "scanning", status: "queued", slaDeadline: new Date(Date.now() + 12 * 3600000).toISOString(), progress: 0 },
        { id: uuidv4(), phase: "triage", status: "queued", slaDeadline: new Date(Date.now() + 16 * 3600000).toISOString(), progress: 0 },
        { id: uuidv4(), phase: "report", status: "queued", slaDeadline: new Date(Date.now() + 18 * 3600000).toISOString(), progress: 0 },
        { id: uuidv4(), phase: "remediation", status: "queued", slaDeadline: new Date(Date.now() + 7 * 86400000).toISOString(), progress: 0 },
      ],
      toolRuns: [],
    };
    this.scans.unshift(scan);
    this.pushAudit("scan.created", "scan", scan.id);
    return scan;
  }

  updateFindingStatus(id: string, status: FindingStatus) {
    const finding = this.findings.find((f) => f.id === id);
    if (!finding) throw new Error("Finding not found");
    finding.status = status;
    if (status === "false_positive") finding.triage.humanOverride = true;
    this.pushAudit("finding.status_updated", "finding", id);
    return finding;
  }

  createReport(scanId: string, frameworks: string[]) {
    const scan = this.scans.find((s) => s.id === scanId);
    if (!scan) throw new Error("Scan not found");

    const scanFindings = this.findings.filter((f) => f.scanId === scanId);
    const summary = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    for (const f of scanFindings) summary[f.severity]++;

    const report: Report = {
      id: `rpt_${uuidv4().slice(0, 8)}`,
      tenantId: DEMO_TENANT_ID,
      scanId,
      scanName: `${scan.assetName} — ${scan.scanProfile} scan`,
      frameworks,
      generatedAt: new Date().toISOString(),
      findingsSummary: summary,
    };
    this.reports.unshift(report);
    this.pushAudit("report.generated", "report", report.id);
    return report;
  }

  createRemediationTicket(findingId: string) {
    const finding = this.findings.find((f) => f.id === findingId);
    if (!finding) throw new Error("Finding not found");

    const existing = this.remediationTickets.find((t) => t.findingId === findingId);
    if (existing) return existing;

    const ticket: RemediationTicket = {
      id: `tkt_${uuidv4().slice(0, 8)}`,
      findingId,
      findingTitle: finding.title,
      severity: finding.severity,
      externalRef: `PAY-${Math.floor(Math.random() * 900 + 100)}`,
      status: "open",
      slaDueAt: new Date(Date.now() + 3 * 86400000).toISOString(),
      syncedAt: new Date().toISOString(),
    };
    this.remediationTickets.unshift(ticket);
    this.pushAudit("remediation.ticket_created", "remediation", ticket.id);
    return ticket;
  }

  connectIntegration(provider: Integration["provider"]) {
    let integration = this.integrations.find((i) => i.provider === provider);
    if (!integration) {
      integration = {
        id: `int_${uuidv4().slice(0, 8)}`,
        tenantId: DEMO_TENANT_ID,
        provider,
        status: "active",
        connectedAt: new Date().toISOString(),
        config: {},
      };
      this.integrations.push(integration);
    } else {
      integration.status = "active";
      integration.connectedAt = new Date().toISOString();
    }
    this.pushAudit("integration.connected", "integration", integration.id);
    return integration;
  }

  createSubTenant(name: string, planTier: Tenant["planTier"]) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    const sub: Tenant = {
      id: `tnt_${uuidv4().slice(0, 8)}`,
      name,
      slug,
      planTier,
      msspParentId: DEMO_TENANT_ID,
      scanNamespace: `ns-${slug}`,
      dataRegion: "eu-west-1",
      createdAt: new Date().toISOString(),
    };
    this.msspSubTenants.push(sub);
    this.pushAudit("tenant.created", "tenant", sub.id);
    return sub;
  }

  private pushAudit(action: string, resourceType: string, resourceId?: string) {
    this.auditLogs.unshift({
      id: this.auditLogs.length + 1,
      tenantId: DEMO_TENANT_ID,
      actorEmail: this.currentUser.email,
      action,
      resourceType,
      resourceId,
      createdAt: new Date().toISOString(),
    });
  }
}

export const store = new DataStore();
