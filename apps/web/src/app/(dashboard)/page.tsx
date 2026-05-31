"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { AlertTriangle, Radar, Server, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import type { DashboardStats, Finding, Scan } from "@shieldstack/shared";
import { StatCard, Card, Badge } from "@/components/ui";
import { severityColor, formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDashboardStats(), api.getFindings(), api.getScans()])
      .then(([s, f, sc]) => {
        setStats(s);
        setFindings(f.data.filter((x) => x.status === "open").slice(0, 5));
        setScans(sc.data.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return <div className="text-slate-400">Loading dashboard...</div>;
  }

  const severityData = Object.entries(stats.severityBreakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    count: value,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Assets" value={stats.totalAssets} sub="Across web, API, mobile, infra" />
        <StatCard label="Open Findings" value={stats.openFindings} sub={`${stats.criticalFindings} critical`} accent="text-orange-400" />
        <StatCard label="Scans This Month" value={stats.scansThisMonth} sub="Growth plan: daily scans" />
        <StatCard label="Compliance Score" value={`${stats.complianceScore}%`} sub={`MTTR: ${stats.mttrDays} days`} accent="text-emerald-400" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Findings Trend (7 days)">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats.scanTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1e293b" }} />
              <Line type="monotone" dataKey="findings" stroke="#06b6d4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Open Findings by Severity">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={severityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1e293b" }} />
              <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Critical & High Findings"
          action={
            <Link href="/findings" className="text-xs text-cyan-400 hover:underline">
              View all
            </Link>
          }
        >
          <div className="space-y-3">
            {findings.map((f) => (
              <Link
                key={f.id}
                href={`/findings/${f.id}`}
                className="flex items-start gap-3 rounded-lg border border-slate-800 p-3 transition-colors hover:border-slate-700 hover:bg-slate-800/30"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-white">{f.title}</div>
                  <div className="text-xs text-slate-500">{f.assetName}</div>
                </div>
                <Badge className={severityColor(f.severity)}>{f.severity}</Badge>
              </Link>
            ))}
          </div>
        </Card>

        <Card
          title="Recent Scans"
          action={
            <Link href="/scans" className="text-xs text-cyan-400 hover:underline">
              View all
            </Link>
          }
        >
          <div className="space-y-3">
            {scans.map((s) => (
              <Link
                key={s.id}
                href={`/scans/${s.id}`}
                className="flex items-center gap-3 rounded-lg border border-slate-800 p-3 transition-colors hover:border-slate-700 hover:bg-slate-800/30"
              >
                <Radar className="h-4 w-4 shrink-0 text-cyan-400" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-white">{s.assetName}</div>
                  <div className="text-xs text-slate-500">
                    {s.scanProfile} · {s.findingsCount} findings
                  </div>
                </div>
                <span className={`text-xs capitalize ${s.status === "completed" ? "text-emerald-400" : s.status === "running" ? "text-cyan-400" : "text-amber-400"}`}>
                  {s.status}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Pipeline Status">
        <div className="grid grid-cols-5 gap-4 text-center">
          {["Discovery", "Scanning", "Triage", "Report", "Remediation"].map((phase, i) => (
            <div key={phase} className="rounded-lg border border-slate-800 p-4">
              <div className="text-xs text-slate-500">{phase}</div>
              <div className="mt-2 flex justify-center">
                {i < 3 ? (
                  <TrendingUp className="h-5 w-5 text-emerald-400" />
                ) : i === 3 ? (
                  <Server className="h-5 w-5 text-cyan-400 animate-pulse-glow" />
                ) : (
                  <Server className="h-5 w-5 text-slate-600" />
                )}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                {i === 1 ? "1 active" : i === 4 ? "4 tickets" : "OK"}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
