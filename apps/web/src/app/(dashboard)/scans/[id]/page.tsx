"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Clock, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Scan } from "@shieldstack/shared";
import { Card, Badge } from "@/components/ui";
import { formatDate, statusColor } from "@/lib/utils";

export default function ScanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [scan, setScan] = useState<Scan | null>(null);

  useEffect(() => {
    if (id) api.getScan(id).then(setScan);
  }, [id]);

  if (!scan) return <div className="text-slate-400">Loading scan...</div>;

  const phaseIcon = (status: string) => {
    if (status === "completed") return <CheckCircle className="h-4 w-4 text-emerald-400" />;
    if (status === "running") return <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />;
    return <Clock className="h-4 w-4 text-slate-600" />;
  };

  return (
    <div className="space-y-6">
      <Link href="/scans" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to scans
      </Link>

      <div>
        <h2 className="text-xl font-semibold text-white">{scan.assetName}</h2>
        <div className="mt-1 flex items-center gap-3 text-sm">
          <Badge className="border-slate-700 bg-slate-800 capitalize">{scan.scanProfile} scan</Badge>
          <span className={`capitalize ${statusColor(scan.status)}`}>{scan.status}</span>
          <span className="text-slate-500">ID: {scan.id}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Pipeline Phases">
          <div className="space-y-4">
            {scan.phases.map((p) => (
              <div key={p.id} className="flex items-center gap-4 rounded-lg border border-slate-800 p-4">
                {phaseIcon(p.status)}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium capitalize text-white">{p.phase}</span>
                    <span className={`text-xs capitalize ${statusColor(p.status)}`}>{p.status}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${p.status === "completed" ? "bg-emerald-500" : "bg-cyan-500"}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <div className="mt-1 text-xs text-slate-500">SLA: {formatDate(p.slaDeadline)}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Tool Runs">
          {scan.toolRuns.length === 0 ? (
            <p className="text-sm text-slate-500">No tool runs yet — scan queued.</p>
          ) : (
            <div className="space-y-2">
              {scan.toolRuns.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-800 px-4 py-3">
                  <span className="font-mono text-sm text-white">{t.toolName}</span>
                  <div className="flex items-center gap-3 text-xs">
                    {t.exitCode !== undefined && (
                      <span className={t.exitCode === 0 ? "text-emerald-400" : "text-amber-400"}>
                        exit {t.exitCode}
                      </span>
                    )}
                    <span className={`capitalize ${statusColor(t.status)}`}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Summary">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-white">{scan.findingsCount}</div>
            <div className="text-xs text-slate-500">Total Findings</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-400">{scan.criticalCount}</div>
            <div className="text-xs text-slate-500">Critical</div>
          </div>
          <div>
            <Link href={`/findings?scanId=${scan.id}`} className="text-sm text-cyan-400 hover:underline">
              View findings →
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
