"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import type { Asset, Scan } from "@shieldstack/shared";
import { Card, Button, Badge } from "@/components/ui";
import { formatDate, statusColor } from "@/lib/utils";

export default function ScansPage() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [showLaunch, setShowLaunch] = useState(false);
  const [launchForm, setLaunchForm] = useState({ assetId: "", scanProfile: "standard" });

  const load = () => api.getScans().then((r) => setScans(r.data));

  useEffect(() => {
    load();
    api.getAssets().then((r) => setAssets(r.data));
  }, []);

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createScan(launchForm);
    setShowLaunch(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Scan Console</h2>
          <p className="text-sm text-slate-500">5-phase pipeline: Discovery → Scan → Triage → Report → Remediation</p>
        </div>
        <Button onClick={() => setShowLaunch(!showLaunch)}>
          <Play className="h-4 w-4" />
          Launch Scan
        </Button>
      </div>

      {showLaunch && (
        <Card title="New Scan">
          <form onSubmit={handleLaunch} className="flex flex-wrap gap-4">
            <select
              required
              value={launchForm.assetId}
              onChange={(e) => setLaunchForm({ ...launchForm, assetId: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="">Select asset...</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.identifier}
                </option>
              ))}
            </select>
            <select
              value={launchForm.scanProfile}
              onChange={(e) => setLaunchForm({ ...launchForm, scanProfile: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="quick">Quick</option>
              <option value="standard">Standard</option>
              <option value="deep">Deep</option>
            </select>
            <Button type="submit">Start Scan</Button>
          </form>
        </Card>
      )}

      <div className="space-y-4">
        {scans.map((scan) => (
          <Link key={scan.id} href={`/scans/${scan.id}`}>
            <Card className="transition-colors hover:border-cyan-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-white">{scan.assetName}</h3>
                    <Badge className="border-slate-700 bg-slate-800 capitalize text-slate-300">{scan.scanProfile}</Badge>
                    <span className={`text-sm capitalize ${statusColor(scan.status)}`}>{scan.status}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {scan.findingsCount} findings · {scan.criticalCount} critical
                    {scan.startedAt && ` · Started ${formatDate(scan.startedAt)}`}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-600" />
              </div>
              <div className="mt-4 flex gap-2">
                {scan.phases.map((p) => (
                  <div key={p.id} className="flex-1">
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="capitalize text-slate-500">{p.phase}</span>
                      <span className="text-slate-600">{p.progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          p.status === "completed" ? "bg-emerald-500" : p.status === "running" ? "bg-cyan-500" : "bg-slate-700"
                        }`}
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
