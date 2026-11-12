"use client";

import { useRouter } from "next/navigation";
import AnalysisForm, { AnalysisFormValues } from "@/components/admin/analysis-form";

export default function NewAnalysisPage() {
  const router = useRouter();
  async function handleSubmit(values: AnalysisFormValues): Promise<string | null> {
    const res = await fetch("/api/admin/analyses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) { router.push("/admin/analyses"); return null; }
    const data = await res.json().catch(() => ({}));
    return data.error || "تعذّر حفظ التحليل.";
  }
  return (
    <div>
      <h1 className="font-display text-2xl text-ink mb-6">تحليل جديد</h1>
      <AnalysisForm onSubmit={handleSubmit} />
    </div>
  );
}
