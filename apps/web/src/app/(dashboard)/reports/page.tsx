"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Plus } from "lucide-react";
import { api } from "@/lib/api";
import type { Report, Scan } from "@shieldstack/shared";
import { Card, Button, Badge } from "@/components/ui";
import { formatDate, severityColor } from "@/lib/utils";

const FRAMEWORKS = [
  { id: "owasp", label: "OWASP Top 10" },
  { id: "pci_dss", label: "PCI-DSS v4.0" },
  { id: "iso27001", label: "ISO 27001 Annex A" },
  { id: "ndpr", label: "NDPR (Nigeria)" },
];

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [scans, setScans] = useState<Scan[]>([]);
  const [showGen, setShowGen] = useState(false);
  const [form, setForm] = useState({ scanId: "", frameworks: ["owasp", "ndpr"] as string[] });

  const load = () => api.getReports().then((r) => setReports(r.data));

  useEffect(() => {
    load();
    api.getScans().then((r) => setScans(r.data.filter((s) => s.status === "completed")));
  }, []);

  const toggleFramework = (id: string) => {
    setForm((f) => ({
      ...f,
      frameworks: f.frameworks.includes(id) ? f.frameworks.filter((x) => x !== id) : [...f.frameworks, id],
    }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createReport(form);
    setShowGen(false);
    load();
  };

  const handleDownload = async (id: string) => {
    const { url } = await api.getReportDownload(id);
    alert(`Demo download URL (15min TTL):\n${url}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Compliance Reports</h2>
          <p className="text-sm text-slate-500">Audit-ready PDF/HTML mapped to regulatory frameworks</p>
        </div>
        <Button onClick={() => setShowGen(!showGen)}>
          <Plus className="h-4 w-4" />
          Generate Report
        </Button>
      </div>

      {showGen && (
        <Card title="Generate Compliance Report">
          <form onSubmit={handleGenerate} className="space-y-4">
            <select
              required
              value={form.scanId}
              onChange={(e) => setForm({ ...form, scanId: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="">Select completed scan...</option>
              {scans.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.assetName} — {formatDate(s.completedAt || s.startedAt || "")}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-2">
              {FRAMEWORKS.map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => toggleFramework(fw.id)}
                  className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                    form.frameworks.includes(fw.id)
                      ? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
                      : "border-slate-700 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  {fw.label}
                </button>
              ))}
            </div>
            <Button type="submit">Generate PDF</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <Card key={r.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <FileText className="mt-1 h-5 w-5 text-cyan-400" />
                <div>
                  <h3 className="font-medium text-white">{r.scanName}</h3>
                  <div className="mt-1 text-xs text-slate-500">Generated {formatDate(r.generatedAt)}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.frameworks.map((f) => (
                      <Badge key={f} className="border-slate-700 bg-slate-800 uppercase text-slate-400">
                        {f.replace("_", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDownload(r.id)}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-4">
              {Object.entries(r.findingsSummary).map(([sev, count]) =>
                count > 0 ? (
                  <Badge key={sev} className={severityColor(sev)}>
                    {count} {sev}
                  </Badge>
                ) : null
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
