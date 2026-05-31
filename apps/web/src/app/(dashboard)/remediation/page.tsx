"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import type { RemediationTicket } from "@shieldstack/shared";
import { Card, Badge } from "@/components/ui";
import { severityColor, timeUntil, statusColor } from "@/lib/utils";

export default function RemediationPage() {
  const [tickets, setTickets] = useState<RemediationTicket[]>([]);

  useEffect(() => {
    api.getRemediationTickets().then((r) => setTickets(r.data));
  }, []);

  const open = tickets.filter((t) => t.status !== "done");
  const done = tickets.filter((t) => t.status === "done");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Remediation Board</h2>
        <p className="text-sm text-slate-500">Jira-linked tickets with SLA tracking and MTTR metrics</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[var(--card)] p-4 text-center">
          <div className="text-2xl font-bold text-amber-400">{open.length}</div>
          <div className="text-xs text-slate-500">Open Tickets</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[var(--card)] p-4 text-center">
          <div className="text-2xl font-bold text-red-400">
            {open.filter((t) => new Date(t.slaDueAt) < new Date()).length}
          </div>
          <div className="text-xs text-slate-500">SLA Breached</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[var(--card)] p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">4.2d</div>
          <div className="text-xs text-slate-500">Avg MTTR</div>
        </div>
      </div>

      <Card title="Active Remediation">
        <div className="space-y-3">
          {open.map((t) => (
            <div key={t.id} className="flex items-center gap-4 rounded-lg border border-slate-800 p-4">
              <div className="flex-1 min-w-0">
                <Link href={`/findings/${t.findingId}`} className="font-medium text-white hover:text-cyan-400">
                  {t.findingTitle}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {t.externalRef && (
                    <span className="flex items-center gap-1 text-cyan-400">
                      <ExternalLink className="h-3 w-3" />
                      {t.externalRef}
                    </span>
                  )}
                  <span className={`flex items-center gap-1 ${new Date(t.slaDueAt) < new Date() ? "text-red-400" : "text-slate-500"}`}>
                    <Clock className="h-3 w-3" />
                    {timeUntil(t.slaDueAt)}
                  </span>
                </div>
              </div>
              <Badge className={severityColor(t.severity)}>{t.severity}</Badge>
              <span className={`text-xs capitalize ${statusColor(t.status)}`}>{t.status.replace("_", " ")}</span>
            </div>
          ))}
        </div>
      </Card>

      {done.length > 0 && (
        <Card title="Recently Resolved">
          <p className="text-sm text-slate-500">No resolved tickets in demo data yet.</p>
        </Card>
      )}
    </div>
  );
}
