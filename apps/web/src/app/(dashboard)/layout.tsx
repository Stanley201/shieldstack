import { Sidebar } from "@/components/sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="ml-60 min-h-screen">
        <div className="border-b border-slate-800 bg-[var(--card)]/50 px-8 py-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-white">Automated VAPT-as-a-Service</h1>
              <p className="text-xs text-slate-500">Continuous security for African fintech</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="h-2 w-2 animate-pulse-glow rounded-full bg-emerald-400" />
                All systems operational
              </span>
              <div className="h-8 w-8 rounded-full bg-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-300">
                AO
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
