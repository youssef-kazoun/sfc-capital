"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Textarea, Select } from "@/components/ui/primitives";

export interface NewsFormValues {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  market: string; // "" = عام، أو SAUDI / US
  stockId: string; // "" = بدون ربط
  coverImage: string;
  published: boolean;
}

export const emptyNewsForm: NewsFormValues = {
  title: "",
  excerpt: "",
  content: "",
  category: "عام",
  market: "",
  stockId: "",
  coverImage: "",
  published: false,
};

interface StockOption {
  id: string;
  symbol: string;
  name: string;
}

export default function NewsForm({
  initial,
  onSubmit,
}: {
  initial?: NewsFormValues;
  onSubmit: (values: NewsFormValues) => Promise<string | null>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<NewsFormValues>(initial || emptyNewsForm);
  const [stocks, setStocks] = useState<StockOption[]>([]);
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
          <label className="text-xs text-slate">القسم</label>
          <Select value={values.category} onChange={(e) => setValues({ ...values, category: e.target.value })}>
            <option>عام</option>
            <option>الأسواق</option>
            <option>الأرباح</option>
            <option>الاقتصاد الكلي</option>
            <option>الشركات</option>
          </Select>
        </div>
        <div>
          <label className="text-xs text-slate">السوق</label>
          <Select value={values.market} onChange={(e) => setValues({ ...values, market: e.target.value })}>
            <option value="">عام (يظهر في الكل فقط)</option>
            <option value="SAUDI">السوق السعودي</option>
            <option value="US">السوق الأمريكي</option>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-xs text-slate">ربط بسهم (اختياري — يظهر الخبر في صفحة السهم)</label>
        <Select value={values.stockId} onChange={(e) => setValues({ ...values, stockId: e.target.value })}>
          <option value="">بدون ربط</option>
          {stocks.map((s) => (
            <option key={s.id} value={s.id}>
              {s.symbol} — {s.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="text-xs text-slate">رابط صورة الغلاف (اختياري — لازم يبدأ بـ https://)</label>
        <Input
          value={values.coverImage}
          onChange={(e) => setValues({ ...values, coverImage: e.target.value })}
          placeholder="https://..."
          dir="ltr"
        />
        <p className="text-xs text-slate mt-1">استخدم صورة تملك حقوقها أو مرخّصة للاستخدام.</p>
      </div>

      <div>
        <label className="text-xs text-slate">المقتطف (سطرين تقريبًا — يظهر في القوائم)</label>
        <Textarea rows={2} value={values.excerpt} onChange={(e) => setValues({ ...values, excerpt: e.target.value })} required />
      </div>
      <div>
        <label className="text-xs text-slate">المحتوى (سيب سطر فاضي بين كل فقرة والتانية)</label>
        <Textarea rows={12} value={values.content} onChange={(e) => setValues({ ...values, content: e.target.value })} required />
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={values.published}
          onChange={(e) => setValues({ ...values, published: e.target.checked })}
        />
        نشر الآن (لو مش معلّمة يفضل مسودة ومش بيظهر للزوار)
      </label>

      {error && <p className="text-sm text-loss">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>{busy ? "جاري الحفظ..." : "حفظ"}</Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/news")}>إلغاء</Button>
      </div>
    </form>
  );
}
