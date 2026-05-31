"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Globe, Smartphone, Cloud, GitBranch } from "lucide-react";
import { api } from "@/lib/api";
import type { Asset } from "@shieldstack/shared";
import { Card, Button, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

const typeIcons: Record<string, React.ReactNode> = {
  web: <Globe className="h-4 w-4" />,
  api: <Globe className="h-4 w-4" />,
  mobile: <Smartphone className="h-4 w-4" />,
  infra: <Cloud className="h-4 w-4" />,
  repo_metadata: <GitBranch className="h-4 w-4" />,
};

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [form, setForm] = useState({ type: "web", identifier: "", criticality: 3 });

  const load = () => api.getAssets().then((r) => setAssets(r.data));

  useEffect(() => {
    load();
  }, []);

  const handleDiscover = async () => {
    setDiscovering(true);
    await api.discoverAssets();
    setTimeout(() => {
      setDiscovering(false);
      alert("Discovery job queued! New assets will appear within ~2 hours (demo: refresh to see existing).");
    }, 1500);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createAsset(form);
    setForm({ type: "web", identifier: "", criticality: 3 });
    setShowForm(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Asset Inventory</h2>
          <p className="text-sm text-slate-500">Discovered and registered attack surface targets</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleDiscover} disabled={discovering}>
            <Search className="h-4 w-4" />
            {discovering ? "Discovering..." : "Run Discovery"}
          </Button>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" />
            Add Asset
          </Button>
        </div>
      </div>

      {showForm && (
        <Card title="Register New Asset">
          <form onSubmit={handleAdd} className="flex flex-wrap gap-4">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="web">Web</option>
              <option value="api">API</option>
              <option value="mobile">Mobile</option>
              <option value="infra">Infrastructure</option>
              <option value="repo_metadata">Repository</option>
            </select>
            <input
              required
              placeholder="URL, ARN, or identifier"
              value={form.identifier}
              onChange={(e) => setForm({ ...form, identifier: e.target.value })}
              className="min-w-[280px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-600"
            />
            <Button type="submit">Save Asset</Button>
          </form>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-left text-xs uppercase text-slate-500">
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Identifier</th>
                <th className="pb-3 pr-4">Criticality</th>
                <th className="pb-3 pr-4">Tags</th>
                <th className="pb-3">Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2 text-cyan-400">
                      {typeIcons[a.type]}
                      <span className="capitalize text-slate-300">{a.type.replace("_", " ")}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-white">{a.identifier}</td>
                  <td className="py-3 pr-4">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-2 w-2 rounded-full ${i < a.criticality ? "bg-orange-400" : "bg-slate-700"}`}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {a.tags.map((t) => (
                        <Badge key={t} className="border-slate-700 bg-slate-800 text-slate-400">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 text-slate-500">{formatDate(a.lastSeenAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
