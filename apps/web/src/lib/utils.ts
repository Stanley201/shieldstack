import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function severityColor(severity: string) {
  switch (severity) {
    case "critical":
      return "bg-red-500/20 text-red-400 border-red-500/40";
    case "high":
      return "bg-orange-500/20 text-orange-400 border-orange-500/40";
    case "medium":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/40";
    case "low":
      return "bg-blue-500/20 text-blue-400 border-blue-500/40";
    default:
      return "bg-slate-500/20 text-slate-400 border-slate-500/40";
  }
}

export function statusColor(status: string) {
  switch (status) {
    case "completed":
    case "active":
    case "resolved":
    case "done":
      return "text-emerald-400";
    case "running":
    case "in_progress":
      return "text-cyan-400";
    case "queued":
    case "pending":
    case "open":
      return "text-amber-400";
    case "failed":
    case "inactive":
      return "text-red-400";
    default:
      return "text-slate-400";
  }
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeUntil(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff < 0) return "Overdue";
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return `${hours}h remaining`;
  return `${Math.floor(hours / 24)}d remaining`;
}
