import Fastify from "fastify";
import cors from "@fastify/cors";
import { store } from "./store.js";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
});

app.get("/health", async () => ({ status: "ok", service: "shieldstack-api" }));

// Tenant & user
app.get("/v1/tenant", async () => ({
  tenant: store.tenant,
  whiteLabel: store.whiteLabel,
  user: store.currentUser,
}));

app.get("/v1/dashboard/stats", async () => store.getDashboardStats());

// Assets
app.get("/v1/assets", async () => ({ data: store.assets, total: store.assets.length }));

app.post<{ Body: { type: string; identifier: string; criticality?: number; tags?: string[] } }>(
  "/v1/assets",
  async (req, reply) => {
    try {
      const asset = store.createAsset({
        type: req.body.type as never,
        identifier: req.body.identifier,
        criticality: req.body.criticality ?? 3,
        tags: req.body.tags ?? [],
      });
      return reply.code(201).send(asset);
    } catch (e) {
      return reply.code(400).send({ error: (e as Error).message });
    }
  }
);

app.post("/v1/assets/discover", async () => {
  return {
    jobId: `disc_${Date.now()}`,
    status: "queued",
    message: "Discovery job queued — Nmap + passive subdomain enum",
    estimatedCompletion: new Date(Date.now() + 2 * 3600000).toISOString(),
  };
});

// Scans
app.get("/v1/scans", async () => ({ data: store.scans, total: store.scans.length }));

app.get<{ Params: { id: string } }>("/v1/scans/:id", async (req, reply) => {
  const scan = store.scans.find((s) => s.id === req.params.id);
  if (!scan) return reply.code(404).send({ error: "Scan not found" });
  return scan;
});

app.post<{ Body: { assetId: string; scanProfile: string } }>("/v1/scans", async (req, reply) => {
  try {
    const scan = store.createScan({
      assetId: req.body.assetId,
      scanProfile: req.body.scanProfile as never,
    });
    return reply.code(201).send(scan);
  } catch (e) {
    return reply.code(400).send({ error: (e as Error).message });
  }
});

app.get<{ Params: { id: string } }>("/v1/scans/:id/findings", async (req) => {
  const findings = store.findings.filter((f) => f.scanId === req.params.id);
  return { data: findings, total: findings.length };
});

// Findings
app.get("/v1/findings", async (req) => {
  const { severity, status, scanId } = req.query as Record<string, string>;
  let data = [...store.findings];
  if (severity) data = data.filter((f) => f.severity === severity);
  if (status) data = data.filter((f) => f.status === status);
  if (scanId) data = data.filter((f) => f.scanId === scanId);
  return { data, total: data.length };
});

app.get<{ Params: { id: string } }>("/v1/findings/:id", async (req, reply) => {
  const finding = store.findings.find((f) => f.id === req.params.id);
  if (!finding) return reply.code(404).send({ error: "Finding not found" });
  return finding;
});

app.patch<{ Params: { id: string }; Body: { status: string } }>(
  "/v1/findings/:id",
  async (req, reply) => {
    try {
      const finding = store.updateFindingStatus(req.params.id, req.body.status as never);
      return finding;
    } catch (e) {
      return reply.code(404).send({ error: (e as Error).message });
    }
  }
);

app.post<{ Params: { id: string } }>("/v1/findings/:id/triage/explain", async (req, reply) => {
  const finding = store.findings.find((f) => f.id === req.params.id);
  if (!finding) return reply.code(404).send({ error: "Finding not found" });
  return { triage: finding.triage, regeneratedAt: new Date().toISOString() };
});

// Reports
app.get("/v1/reports", async () => ({ data: store.reports, total: store.reports.length }));

app.post<{ Body: { scanId: string; frameworks: string[] } }>("/v1/reports", async (req, reply) => {
  try {
    const report = store.createReport(req.body.scanId, req.body.frameworks);
    return reply.code(201).send(report);
  } catch (e) {
    return reply.code(400).send({ error: (e as Error).message });
  }
});

app.get<{ Params: { id: string } }>("/v1/reports/:id/download", async (req, reply) => {
  const report = store.reports.find((r) => r.id === req.params.id);
  if (!report) return reply.code(404).send({ error: "Report not found" });
  return {
    url: `https://storage.shieldstack.io/${store.tenant.id}/reports/${report.id}.pdf?sig=demo&expires=${Date.now() + 900000}`,
    expiresIn: 900,
  };
});

// Remediation
app.get("/v1/remediation/tickets", async () => ({
  data: store.remediationTickets,
  total: store.remediationTickets.length,
}));

app.post<{ Body: { findingId: string } }>("/v1/remediation/tickets", async (req, reply) => {
  try {
    const ticket = store.createRemediationTicket(req.body.findingId);
    return reply.code(201).send(ticket);
  } catch (e) {
    return reply.code(400).send({ error: (e as Error).message });
  }
});

// Integrations
app.get("/v1/integrations", async () => ({ data: store.integrations }));

app.post<{ Params: { provider: string } }>(
  "/v1/integrations/:provider/connect",
  async (req, reply) => {
    const integration = store.connectIntegration(req.params.provider as never);
    return reply.code(201).send(integration);
  }
);

// Compliance
app.get("/v1/compliance/mappings", async () => {
  const mappings = store.findings.flatMap((f) =>
    f.complianceMappings.map((m) => ({
      findingId: f.id,
      findingTitle: f.title,
      ...m,
    }))
  );
  return { data: mappings, total: mappings.length };
});

// Audit
app.get("/v1/audit-logs", async () => ({ data: store.auditLogs, total: store.auditLogs.length }));

// MSSP
app.get("/v1/tenants", async () => ({ data: store.msspSubTenants }));

app.post<{ Body: { name: string; planTier: string } }>("/v1/tenants", async (req, reply) => {
  const tenant = store.createSubTenant(req.body.name, req.body.planTier as never);
  return reply.code(201).send(tenant);
});

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || "0.0.0.0";

try {
  await app.listen({ port: PORT, host: HOST });
  console.log(`ShieldStack API running at http://localhost:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
