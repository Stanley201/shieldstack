"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import type { Finding } from "@shieldstack/shared";
import { Card, Badge } from "@/components/ui";
import { severityColor, formatDate } from "@/lib/utils";

export default function FindingsPage() {
  const searchParams = useSearchParams();
  const scanId = searchParams.get("scanId") || undefined;
  const [findings, setFindings] = useState<Finding[]>([]);
  const [filter, setFilter] = useState({ severity: "", status: "" });

  useEffect(() => {
    const params: Record<string, string> = {};
    if (scanId) params.scanId = scanId;
    if (filter.severity) params.severity = filter.severity;
    if (filter.status) params.status = filter.status;
    api.getFindings(params).then((r) => setFindings(r.data));
  }, [scanId, filter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Findings Hub</h2>
        <p className="text-sm text-slate-500">Explainable triage with rule hits and evidence citations</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={filter.severity}
          onChange={(e) => setFilter({ ...filter, severity: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        >
          <option value="">All severities</option>
          {["critical", "high", "medium", "low", "info"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        >
          <option value="">All statuses</option>
          {["open", "false_positive", "accepted", "resolved"].map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {findings.map((f) => (
          <Link key={f.id} href={`/findings/${f.id}`}>
            <Card className="transition-colors hover:border-cyan-500/30">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-white">{f.title}</h3>
                    <Badge className={severityColor(f.severity)}>{f.severity}</Badge>
                    {f.triage.humanOverride && (
                      <Badge className="border-purple-500/40 bg-purple-500/20 text-purple-300">Human override</Badge>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">{f.description}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>{f.assetName}</span>
                    <span>{f.owaspCategory}</span>
                    {f.cweId && <span>{f.cweId}</span>}
                    <span>Last seen {formatDate(f.lastSeenAt)}</span>
                  </div>
                </div>
                <Badge className={`shrink-0 border-slate-700 capitalize ${f.status === "open" ? "text-amber-400" : "text-slate-400"}`}>
                  {f.status.replace("_", " ")}
                </Badge>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
