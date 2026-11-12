"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Textarea, Select } from "@/components/ui/primitives";

export interface AnalysisFormValues {
  title: string;
  type: string;
  summary: string;
  content: string;
  stockId: string;
  published: boolean;
}

export const emptyAnalysisForm: AnalysisFormValues = {
  title: "",
  type: "فني",
  summary: "",
  content: "",
  stockId: "",
  published: false,
};

export default function AnalysisForm({
  initial,
  onSubmit,
}: {
  initial?: AnalysisFormValues;
  onSubmit: (values: AnalysisFormValues) => Promise<string | null>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<AnalysisFormValues>(initial || emptyAnalysisForm);
  const [stocks, setStocks] = useState<{ id: string; symbol: string; name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/stocks").then((r) => r.json()).then(setStocks).catch(() => setStocks([]));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await onSubmit(values);
    setBusy(false);
    if (err) setError(err);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className="text-xs text-slate">العنوان</label>
        <Input value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate">نوع التحليل</label>
          <Select value={values.type} onChange={(e) => setValues({ ...values, type: e.target.value })}>
            <option>فني</option>
            <option>أساسي</option>
            <option>اقتصاد كلي</option>
          </Select>
        </div>
        <div>
          <label className="text-xs text-slate">ربط بسهم (اختياري)</label>
          <Select value={values.stockId} onChange={(e) => setValues({ ...values, stockId: e.target.value })}>
            <option value="">بدون ربط</option>
            {stocks.map((s) => (
              <option key={s.id} value={s.id}>{s.symbol} — {s.name}</option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <label className="text-xs text-slate">الملخص</label>
        <Textarea rows={2} value={values.summary} onChange={(e) => setValues({ ...values, summary: e.target.value })} required />
      </div>
      <div>
        <label className="text-xs text-slate">المحتوى (سيب سطر فاضي بين الفقرات)</label>
        <Textarea rows={12} value={values.content} onChange={(e) => setValues({ ...values, content: e.target.value })} required />
      </div>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={values.published} onChange={(e) => setValues({ ...values, published: e.target.checked })} />
        نشر الآن (لو مش معلّمة يفضل مسودة)
      </label>
      {error && <p className="text-sm text-loss">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>{busy ? "جاري الحفظ..." : "حفظ"}</Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/analyses")}>إلغاء</Button>
      </div>
    </form>
  );
}
