"use client";

import { useEffect, useState } from "react";
import { Key, Shield, User } from "lucide-react";
import { api } from "@/lib/api";
import type { AuditLog } from "@shieldstack/shared";
import { Card, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export default function SettingsPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    api.getAuditLogs().then((r) => setAuditLogs(r.data.slice(0, 10)));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Settings</h2>
        <p className="text-sm text-slate-500">RBAC, API keys, billing, and audit trail</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Organization">
          <div className="space-y-4">
            <div>
              <div className="text-xs text-slate-500">Company</div>
              <div className="text-white">PayFlow Africa</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Plan</div>
              <Badge className="border-cyan-500/40 bg-cyan-500/10 text-cyan-400">Growth — $899/mo</Badge>
            </div>
            <div>
              <div className="text-xs text-slate-500">Data Region</div>
              <div className="text-white">eu-west-1 (encrypted at rest, AES-256)</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Scan Namespace</div>
              <div className="font-mono text-sm text-slate-300">ns-payflow-africa</div>
            </div>
          </div>
        </Card>

        <Card title="Current User">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/20">
              <User className="h-6 w-6 text-cyan-400" />
            </div>
            <div>
              <div className="font-medium text-white">Ada Okonkwo</div>
              <div className="text-sm text-slate-500">ada.okonkwo@payflow.africa</div>
              <Badge className="mt-1 border-slate-700 text-slate-400">admin</Badge>
            </div>
          </div>
        </Card>

        <Card title="API Keys">
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-slate-800 p-3">
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4 text-slate-500" />
                <span className="font-mono text-sm text-slate-300">ss_live_••••••••4f2a</span>
              </div>
              <Badge className="border-slate-700 text-slate-400">scan:write, findings:read</Badge>
            </div>
            <p className="text-xs text-slate-500">Demo mode — API keys are not functional in this MVP build.</p>
          </div>
        </Card>

        <Card title="Security Posture">
          <div className="space-y-3">
            {[
              "Tenant isolation (K8s namespace)",
              "Findings encrypted at rest (AES-256-GCM)",
              "No source code persistence",
              "Explainable AI triage enabled",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                <Shield className="h-4 w-4 text-emerald-400" />
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Audit Log">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-left text-xs uppercase text-slate-500">
                <th className="pb-3 pr-4">Time</th>
                <th className="pb-3 pr-4">Actor</th>
                <th className="pb-3 pr-4">Action</th>
                <th className="pb-3">Resource</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-800/50">
                  <td className="py-2 pr-4 text-slate-500">{formatDate(log.createdAt)}</td>
                  <td className="py-2 pr-4 text-slate-300">{log.actorEmail}</td>
                  <td className="py-2 pr-4 font-mono text-xs text-cyan-400">{log.action}</td>
                  <td className="py-2 text-slate-500">
                    {log.resourceType}
                    {log.resourceId && ` / ${log.resourceId}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
