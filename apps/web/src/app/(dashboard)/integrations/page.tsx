"use client";

import { useEffect, useState } from "react";
import { Github, Gitlab, MessageSquare, Cloud, Ticket, Check, X } from "lucide-react";
import { api } from "@/lib/api";
import type { Integration } from "@shieldstack/shared";
import { Card, Button, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

const providerMeta: Record<string, { label: string; icon: React.ReactNode; desc: string }> = {
  github: { label: "GitHub", icon: <Github className="h-5 w-5" />, desc: "PR checks, repo scanning, webhooks" },
  gitlab: { label: "GitLab", icon: <Gitlab className="h-5 w-5" />, desc: "Pipeline integration, MR comments" },
  jira: { label: "Jira", icon: <Ticket className="h-5 w-5" />, desc: "Auto-create remediation tickets" },
  slack: { label: "Slack", icon: <MessageSquare className="h-5 w-5" />, desc: "Critical finding alerts" },
  aws: { label: "AWS", icon: <Cloud className="h-5 w-5" />, desc: "EC2, SG, Security Hub inventory" },
  gcp: { label: "GCP", icon: <Cloud className="h-5 w-5" />, desc: "GCE, Cloud Armor, SCC sync" },
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);

  const load = () => api.getIntegrations().then((r) => setIntegrations(r.data));

  useEffect(() => {
    load();
  }, []);

  const handleConnect = async (provider: string) => {
    setConnecting(provider);
    await api.connectIntegration(provider);
    setConnecting(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Integrations Hub</h2>
        <p className="text-sm text-slate-500">Connect GitHub, GitLab, Jira, Slack, AWS, and GCP</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {integrations.map((int) => {
          const meta = providerMeta[int.provider];
          const isActive = int.status === "active";
          return (
            <Card key={int.id}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${isActive ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800 text-slate-500"}`}>
                    {meta.icon}
                  </div>
                  <div>
                    <h3 className="font-medium text-white">{meta.label}</h3>
                    <p className="text-xs text-slate-500">{meta.desc}</p>
                  </div>
                </div>
                {isActive ? (
                  <Check className="h-5 w-5 text-emerald-400" />
                ) : (
                  <X className="h-5 w-5 text-slate-600" />
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4">
                <Badge
                  className={
                    isActive
                      ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-400"
                      : int.status === "pending"
                        ? "border-amber-500/40 bg-amber-500/20 text-amber-400"
                        : "border-slate-700 text-slate-500"
                  }
                >
                  {int.status}
                </Badge>
                {!isActive && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleConnect(int.provider)}
                    disabled={connecting === int.provider}
                  >
                    {connecting === int.provider ? "Connecting..." : "Connect"}
                  </Button>
                )}
              </div>
              {isActive && int.connectedAt && (
                <div className="mt-2 text-xs text-slate-500">Connected {formatDate(int.connectedAt)}</div>
              )}
              {Object.keys(int.config).length > 0 && (
                <div className="mt-2 space-y-1">
                  {Object.entries(int.config).map(([k, v]) => (
                    <div key={k} className="text-xs text-slate-500">
                      {k}: <span className="text-slate-400">{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
