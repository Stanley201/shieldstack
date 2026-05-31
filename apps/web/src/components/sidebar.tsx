"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Server,
  Radar,
  ShieldAlert,
  FileText,
  Wrench,
  Plug,
  Settings,
  Building2,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assets", label: "Assets", icon: Server },
  { href: "/scans", label: "Scans", icon: Radar },
  { href: "/findings", label: "Findings", icon: ShieldAlert },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/remediation", label: "Remediation", icon: Wrench },
  { href: "/integrations", label: "Integrations", icon: Plug },
  { href: "/mssp", label: "MSSP Portal", icon: Building2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-60 flex-col border-r border-slate-800 bg-[var(--sidebar)]">
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/20">
          <Shield className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <div className="text-sm font-semibold text-white">ShieldStack</div>
          <div className="text-xs text-slate-500">VaaS Platform</div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              pathname === href || (href !== "/" && pathname.startsWith(href))
                ? "bg-cyan-500/10 text-cyan-400"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-slate-800 p-4">
        <div className="rounded-lg bg-slate-800/50 p-3">
          <div className="text-xs text-slate-500">Tenant</div>
          <div className="text-sm font-medium text-white">PayFlow Africa</div>
          <div className="mt-1 inline-flex rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs text-cyan-400">
            Growth Plan
          </div>
        </div>
      </div>
    </aside>
  );
}
