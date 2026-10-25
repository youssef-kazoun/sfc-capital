"use client";

import { useEffect, useState } from "react";
import { Button, Input, Select, Textarea, Card } from "@/components/ui/primitives";
import { Plus, Trash2 } from "lucide-react";

interface SettingField {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "boolean";
}

interface ListItemField {
  key: string;
  label: string;
  multiline?: boolean;
}

const GENERAL_FIELDS: SettingField[] = [
  { key: "site_name", label: "اسم الموقع", placeholder: "SFC Capital" },
  { key: "support_email", label: "بريد الدعم الفني", placeholder: "support@sfccapital.com" },
  { key: "support_phone", label: "هاتف الدعم الفني", placeholder: "+966 50 000 0000" },
  { key: "maintenance_mode", label: "وضع الصيانة", type: "boolean" },
];

const STATS_FIELDS: SettingField[] = [
  { key: "stat_users", label: "عدد العملاء", placeholder: "5000" },
  { key: "stat_recommendations", label: "عدد التوصيات المنشورة", placeholder: "1200" },
  { key: "stat_alerts_sent", label: "عدد التنبيهات المرسلة", placeholder: "30000" },
  { key: "stat_accuracy", label: "دقة التوصيات (%)", placeholder: "87" },
];

const SOCIAL_FIELDS: SettingField[] = [
  { key: "whatsapp_number", label: "رقم واتساب (بالصيغة الدولية بدون +)", placeholder: "9665XXXXXXXX" },
  { key: "telegram_url", label: "رابط تيليجرام" },
  { key: "facebook_url", label: "رابط فيسبوك" },
  { key: "youtube_url", label: "رابط يوتيوب" },
  { key: "x_url", label: "رابط إكس (تويتر)" },
  { key: "instagram_url", label: "رابط إنستجرام" },
  { key: "tiktok_url", label: "رابط تيك توك" },
  { key: "snapchat_url", label: "رابط سناب شات" },
  { key: "linkedin_url", label: "رابط لينكدإن" },
];

const OFFER_FIELDS: ListItemField[] = [
  { key: "title", label: "عنوان العرض" },
  { key: "description", label: "وصف العرض", multiline: true },
  { key: "badge", label: "شارة قصيرة (اختياري، مثل: عرض محدود)" },
];

const TESTIMONIAL_FIELDS: ListItemField[] = [
  { key: "name", label: "اسم العميل" },
  { key: "role", label: "صفة العميل (اختياري)" },
  { key: "quote", label: "نص الرأي", multiline: true },
];

const FAQ_FIELDS: ListItemField[] = [
  { key: "question", label: "السؤال" },
  { key: "answer", label: "الإجابة", multiline: true },
];

function parseList(raw: string | undefined): Record<string, string>[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ListEditor({
  fields,
  addLabel,
  items,
  onChange,
  onSave,
}: {
  fields: ListItemField[];
  addLabel: string;
  items: Record<string, string>[];
  onChange: (items: Record<string, string>[]) => void;
  onSave: () => void;
}) {
  function updateItem(i: number, key: string, value: string) {
    onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: value } : it)));
  }

  return (
    <div className="space-y-4">
      {items.length === 0 && <p className="text-sm text-slate">لا توجد عناصر حتى الآن.</p>}
      {items.map((item, i) => (
        <div key={i} className="rounded-sm border border-line p-3 space-y-3 relative">
          <button
            type="button"
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="absolute top-2 left-2 text-slate hover:text-loss"
            aria-label="حذف"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          {fields.map((f) => (
            <div key={f.key}>
              <label className="text-xs text-slate">{f.label}</label>
              {f.multiline ? (
                <Textarea rows={3} value={item[f.key] || ""} onChange={(e) => updateItem(i, f.key, e.target.value)} />
              ) : (
                <Input value={item[f.key] || ""} onChange={(e) => updateItem(i, f.key, e.target.value)} />
              )}
            </div>
          ))}
        </div>
      ))}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => onChange([...items, Object.fromEntries(fields.map((f) => [f.key, ""]))])}
        >
          <span className="flex items-center gap-1.5"><Plus className="h-4 w-4" /> {addLabel}</span>
        </Button>
        <Button type="button" onClick={onSave}>حفظ</Button>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((rows: { key: string; value: string }[]) => {
        const map: Record<string, string> = {};
        rows.forEach((r) => (map[r.key] = r.value));
        setValues(map);
      });
  }, []);

  async function saveKey(key: string, label: string, valueOverride?: string) {
    setStatus(null);
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value: valueOverride ?? values[key] ?? "" }),
    });
    setStatus(`تم حفظ: ${label}`);
  }

  function renderField(f: SettingField) {
    return (
      <div key={f.key} className="flex items-end gap-2">
        <div className="flex-1">
          <label className="text-xs text-slate">{f.label}</label>
          {f.type === "boolean" ? (
            <Select
              value={values[f.key] || "false"}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            >
              <option value="false">مُعطّل</option>
              <option value="true">مُفعّل</option>
            </Select>
          ) : (
            <Input
              placeholder={f.placeholder}
              value={values[f.key] || ""}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            />
          )}
        </div>
        <Button variant="secondary" onClick={() => saveKey(f.key, f.label)}>حفظ</Button>
      </div>
    );
  }

  function renderList(key: string, label: string, fields: ListItemField[], addLabel: string) {
    const items = parseList(values[key]);
    return (
      <ListEditor
        fields={fields}
        addLabel={addLabel}
        items={items}
        onChange={(next) => setValues({ ...values, [key]: JSON.stringify(next) })}
        onSave={() => saveKey(key, label)}
      />
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl text-ink">إعدادات الموقع</h1>

      <div>
        <h2 className="font-display text-lg text-ink mb-3">عام</h2>
        <Card className="max-w-lg space-y-4">{GENERAL_FIELDS.map(renderField)}</Card>
      </div>

      <div>
        <h2 className="font-display text-lg text-ink mb-3">الإحصائيات المعروضة في الصفحة الرئيسية</h2>
        <Card className="max-w-lg space-y-4">{STATS_FIELDS.map(renderField)}</Card>
      </div>

      <div>
        <h2 className="font-display text-lg text-ink mb-3">روابط التواصل الاجتماعي</h2>
        <p className="text-xs text-slate mb-3">اتركها فاضية لإخفاء أي رابط من الفوتر تلقائيًا.</p>
        <Card className="max-w-lg space-y-4">{SOCIAL_FIELDS.map(renderField)}</Card>
      </div>

      <div>
        <h2 className="font-display text-lg text-ink mb-3">العروض الخاصة</h2>
        <Card className="max-w-lg">{renderList("special_offers", "العروض الخاصة", OFFER_FIELDS, "إضافة عرض")}</Card>
      </div>

      <div>
        <h2 className="font-display text-lg text-ink mb-3">آراء العملاء</h2>
        <Card className="max-w-lg">{renderList("testimonials", "آراء العملاء", TESTIMONIAL_FIELDS, "إضافة رأي")}</Card>
      </div>

      <div>
        <h2 className="font-display text-lg text-ink mb-3">الأسئلة الشائعة</h2>
        <Card className="max-w-lg">{renderList("faq_items", "الأسئلة الشائعة", FAQ_FIELDS, "إضافة سؤال")}</Card>
      </div>

      {status && <p className="text-sm text-gain">{status}</p>}
    </div>
  );
}
