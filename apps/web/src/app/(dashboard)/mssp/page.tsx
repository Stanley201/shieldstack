"use client";

import { useEffect, useState } from "react";
import { Building2, Plus, Users } from "lucide-react";
import { api } from "@/lib/api";
import type { Tenant } from "@shieldstack/shared";
import { Card, Button, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export default function MsspPage() {
  const [subTenants, setSubTenants] = useState<Tenant[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", planTier: "starter" });

  const load = () => api.getSubTenants().then((r) => setSubTenants(r.data));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createSubTenant(form);
    setForm({ name: "", planTier: "starter" });
    setShowForm(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">MSSP Partner Portal</h2>
          <p className="text-sm text-slate-500">Manage white-label sub-tenants for your fintech clients</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Add Sub-Tenant
        </Button>
      </div>

      <Card title="White-Label Configuration">
        <div className="flex items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-cyan-500/20">
            <Building2 className="h-8 w-8 text-cyan-400" />
          </div>
          <div>
            <div className="text-sm text-slate-500">Primary Color</div>
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-cyan-500" />
              <span className="font-mono text-sm text-white">#06b6d4</span>
            </div>
            <div className="mt-2 text-xs text-slate-500">Custom domain: security.payflow.africa (Enterprise)</div>
          </div>
        </div>
      </Card>

      {showForm && (
        <Card title="Create Sub-Tenant">
          <form onSubmit={handleCreate} className="flex flex-wrap gap-4">
            <input
              required
              placeholder="Client company name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="min-w-[240px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
            <select
              value={form.planTier}
              onChange={(e) => setForm({ ...form, planTier: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="starter">Starter ($299/mo)</option>
              <option value="growth">Growth ($899/mo)</option>
              <option value="enterprise">Enterprise ($2,499/mo)</option>
            </select>
            <Button type="submit">Create Tenant</Button>
          </form>
        </Card>
      )}

      <Card title="Sub-Tenants">
        <div className="space-y-3">
          {subTenants.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-800 p-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-slate-500" />
                <div>
                  <div className="font-medium text-white">{t.name}</div>
                  <div className="text-xs text-slate-500">
                    {t.slug} · ns: {t.scanNamespace} · Created {formatDate(t.createdAt)}
                  </div>
                </div>
              </div>
              <Badge className="border-cyan-500/40 bg-cyan-500/10 capitalize text-cyan-400">{t.planTier}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
