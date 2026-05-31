export type PlanTier = "starter" | "growth" | "enterprise";
export type AssetType = "web" | "api" | "mobile" | "infra" | "repo_metadata";
export type ScanStatus = "queued" | "running" | "completed" | "failed";
export type ScanProfile = "quick" | "standard" | "deep";
export type ScanPhase = "discovery" | "scanning" | "triage" | "report" | "remediation";
export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type FindingStatus = "open" | "false_positive" | "accepted" | "resolved";
export type UserRole = "owner" | "admin" | "analyst" | "developer" | "read_only" | "mssp_admin";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  planTier: PlanTier;
  msspParentId?: string;
  scanNamespace: string;
  dataRegion: string;
  createdAt: string;
}

export interface WhiteLabelConfig {
  tenantId: string;
  logoUrl?: string;
  primaryColor: string;
  customDomain?: string;
  reportFooter?: string;
}

export interface User {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Asset {
  id: string;
  tenantId: string;
  type: AssetType;
  identifier: string;
  criticality: number;
  tags: string[];
  lastSeenAt: string;
}

export interface ScanPhaseRecord {
  id: string;
  phase: ScanPhase;
  status: ScanStatus;
  slaDeadline: string;
  completedAt?: string;
  progress: number;
}

export interface ToolRun {
  id: string;
  toolName: string;
  exitCode?: number;
  status: ScanStatus;
  startedAt: string;
  completedAt?: string;
}

export interface Scan {
  id: string;
  tenantId: string;
  assetId: string;
  assetName: string;
  scanProfile: ScanProfile;
  status: ScanStatus;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  phases: ScanPhaseRecord[];
  toolRuns: ToolRun[];
  findingsCount: number;
  criticalCount: number;
}

export interface ComplianceMapping {
  framework: "owasp" | "pci_dss" | "iso27001" | "ndpr";
  controlId: string;
  controlTitle: string;
}

export interface TriageExplanation {
  severityFinal: Severity;
  ruleHits: { ruleId: string; description: string; weight: number }[];
  llmRationale?: string;
  llmCitations: { evidenceId: string; excerpt: string }[];
  humanOverride: boolean;
}

export interface FindingEvidence {
  id: string;
  evidenceType: "request" | "response" | "rule_match" | "screenshot_ref";
  summary: string;
}

export interface Finding {
  id: string;
  tenantId: string;
  scanId: string;
  assetId: string;
  assetName: string;
  fingerprint: string;
  title: string;
  description: string;
  severity: Severity;
  cvssScore?: number;
  cweId?: string;
  owaspCategory: string;
  status: FindingStatus;
  firstSeenAt: string;
  lastSeenAt: string;
  complianceMappings: ComplianceMapping[];
  triage: TriageExplanation;
  evidence: FindingEvidence[];
}

export interface Report {
  id: string;
  tenantId: string;
  scanId: string;
  scanName: string;
  frameworks: string[];
  generatedAt: string;
  findingsSummary: Record<Severity, number>;
}

export interface RemediationTicket {
  id: string;
  findingId: string;
  findingTitle: string;
  severity: Severity;
  externalRef?: string;
  status: "open" | "in_progress" | "done";
  slaDueAt: string;
  syncedAt: string;
}

export interface Integration {
  id: string;
  tenantId: string;
  provider: "github" | "gitlab" | "jira" | "slack" | "aws" | "gcp";
  status: "active" | "inactive" | "pending";
  connectedAt?: string;
  config: Record<string, string>;
}

export interface AuditLog {
  id: number;
  tenantId: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalAssets: number;
  openFindings: number;
  criticalFindings: number;
  scansThisMonth: number;
  mttrDays: number;
  complianceScore: number;
  severityBreakdown: Record<Severity, number>;
  scanTrend: { date: string; findings: number; scans: number }[];
}
