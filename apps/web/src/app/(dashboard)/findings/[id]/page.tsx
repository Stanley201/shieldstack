"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, FileWarning, Brain } from "lucide-react";
import { api } from "@/lib/api";
import type { Finding } from "@shieldstack/shared";
import { Card, Button, Badge } from "@/components/ui";
import { severityColor } from "@/lib/utils";

export default function FindingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [finding, setFinding] = useState<Finding | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = () => {
    if (id) api.getFinding(id).then(setFinding);
  };

  useEffect(() => {
    load();
  }, [id]);

  const updateStatus = async (status: string) => {
    if (!id) return;
    setUpdating(true);
    await api.updateFinding(id, status);
    load();
    setUpdating(false);
  };

  const createTicket = async () => {
    if (!id) return;
    const ticket = await api.createRemediationTicket(id);
    alert(`Jira ticket ${ticket.externalRef} created!`);
  };

  if (!finding) return <div className="text-slate-400">Loading finding...</div>;

  return (
    <div className="space-y-6">
      <Link href="/findings" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to findings
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-white">{finding.title}</h2>
            <Badge className={severityColor(finding.severity)}>{finding.severity}</Badge>
            {finding.cvssScore && (
              <Badge className="border-slate-700 text-slate-300">CVSS {finding.cvssScore}</Badge>
            )}
          </div>
          <p className="mt-2 max-w-3xl text-slate-400">{finding.description}</p>
          <div className="mt-2 text-sm text-slate-500">
            {finding.assetName} · {finding.owaspCategory} · {finding.cweId}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => updateStatus("false_positive")} disabled={updating}>
            Mark False Positive
          </Button>
          <Button variant="secondary" size="sm" onClick={() => updateStatus("accepted")} disabled={updating}>
            Accept Risk
          </Button>
          <Button size="sm" onClick={createTicket}>
            Create Jira Ticket
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Explainable Triage">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-cyan-400">
              <Brain className="h-4 w-4" />
              <span className="text-sm font-medium">AI-Assisted Analysis (with citations)</span>
            </div>
            {finding.triage.llmRationale && (
              <p className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-300">
                {finding.triage.llmRationale}
              </p>
            )}
            <div>
              <div className="mb-2 text-xs font-medium uppercase text-slate-500">Rule Hits</div>
              {finding.triage.ruleHits.map((r) => (
                <div key={r.ruleId} className="mb-2 rounded-lg border border-slate-800 p-3">
                  <div className="font-mono text-xs text-cyan-400">{r.ruleId}</div>
                  <div className="text-sm text-slate-300">{r.description}</div>
                  <div className="text-xs text-slate-500">Weight: {r.weight}</div>
                </div>
              ))}
            </div>
            <div>
              <div className="mb-2 text-xs font-medium uppercase text-slate-500">Citations</div>
              {finding.triage.llmCitations.map((c, i) => (
                <div key={i} className="mb-2 rounded-lg border border-slate-800 bg-slate-900/30 p-3 font-mono text-xs text-slate-400">
                  [{c.evidenceId}] {c.excerpt}
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Evidence">
            {finding.evidence.map((e) => (
              <div key={e.id} className="mb-3 rounded-lg border border-slate-800 p-3">
                <div className="text-xs uppercase text-slate-500">{e.evidenceType}</div>
                <div className="mt-1 text-sm text-slate-300">{e.summary}</div>
              </div>
            ))}
          </Card>

          <Card title="Compliance Mapping">
            <div className="space-y-2">
              {finding.complianceMappings.map((m, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border border-slate-800 p-3">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <div className="text-xs uppercase text-slate-500">{m.framework.replace("_", " ")}</div>
                    <div className="text-sm font-medium text-white">
                      {m.controlId} — {m.controlTitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card title="Auditor Notes">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <FileWarning className="h-4 w-4" />
          Add notes for your QSA or NDPR auditor during report export.
        </div>
        <textarea
          placeholder="e.g. Remediation planned for sprint 24..."
          className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white placeholder:text-slate-600"
          rows={3}
        />
      </Card>
    </div>
  );
}
