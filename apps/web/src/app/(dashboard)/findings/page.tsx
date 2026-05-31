import { Suspense } from "react";
import FindingsPage from "./findings-content";

export default function Page() {
  return (
    <Suspense fallback={<div className="text-slate-400">Loading findings...</div>}>
      <FindingsPage />
    </Suspense>
  );
}
