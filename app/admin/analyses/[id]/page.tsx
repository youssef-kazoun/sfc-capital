"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import AnalysisForm, { AnalysisFormValues } from "@/components/admin/analysis-form";

export default function EditAnalysisPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [initial, setInitial] = useState<AnalysisFormValues | null>(null);

  useEffect(() => {
    fetch(`/api/admin/analyses/${params.id}`)
      .then((r) => r.json())
      .then((d) =>
        setInitial({
          title: d.title,
          type: d.type,
          summary: d.summary,
          content: d.content,
          stockId: d.stockId || "",
          published: d.published,
        })
      );
  }, [params.id]);

  async function handleSubmit(values: AnalysisFormValues): Promise<string | null> {
    const res = await fetch(`/api/admin/analyses/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) { router.push("/admin/analyses"); return null; }
    const data = await res.json().catch(() => ({}));
    return data.error || "تعذّر حفظ التعديل.";
  }

  if (!initial) return <p className="text-slate">جاري التحميل...</p>;
  return (
    <div>
      <h1 className="font-display text-2xl text-ink mb-6">تعديل التحليل</h1>
      <AnalysisForm initial={initial} onSubmit={handleSubmit} />
    </div>
  );
}
