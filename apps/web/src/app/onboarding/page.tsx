"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, ChevronRight, Check } from "lucide-react";
import { Button, Card } from "@/components/ui";

const STEPS = [
  {
    title: "Connect Version Control",
    desc: "Link GitHub or GitLab for SAST and secrets scanning",
    options: ["GitHub", "GitLab"],
  },
  {
    title: "Define Scan Scope",
    desc: "Add production URLs, APIs, and staging environments",
    options: ["Web App URL", "API Base URL", "Mobile App ID"],
  },
  {
    title: "Connect Cloud",
    desc: "Read-only AWS or GCP for infrastructure scanning",
    options: ["AWS IAM Role", "GCP Service Account"],
  },
  {
    title: "Alert Channels",
    desc: "Slack and Jira for findings and remediation",
    options: ["Slack #security", "Jira Project"],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Record<number, string>>({});

  const finish = () => router.push("/");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] p-8">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/20">
            <Shield className="h-7 w-7 text-cyan-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome to ShieldStack</h1>
          <p className="mt-2 text-slate-400">Set up continuous VAPT in 4 steps</p>
        </div>

        <div className="mb-6 flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-12 rounded-full ${i <= step ? "bg-cyan-500" : "bg-slate-800"}`}
            />
          ))}
        </div>

        <Card title={`Step ${step + 1}: ${STEPS[step].title}`}>
          <p className="mb-4 text-sm text-slate-400">{STEPS[step].desc}</p>
          <div className="space-y-2">
            {STEPS[step].options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelected({ ...selected, [step]: opt })}
                className={`flex w-full items-center justify-between rounded-lg border p-4 text-left transition-colors ${
                  selected[step] === opt
                    ? "border-cyan-500 bg-cyan-500/10 text-white"
                    : "border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                {opt}
                {selected[step] === opt && <Check className="h-4 w-4 text-cyan-400" />}
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep(step + 1)}>
                Continue
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={finish}>Go to Dashboard</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
