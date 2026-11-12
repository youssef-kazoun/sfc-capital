"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Row {
  id: string;
  title: string;
  type: string;
  published: boolean;
  createdAt: string;
}

export default function AdminAnalysesPage() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    fetch("/api/admin/analyses").then((r) => r.json()).then(setRows);
  }, []);

  async function remove(id: string) {
    if (!confirm("حذف هذا التحليل؟")) return;
    setRows((r) => r?.filter((x) => x.id !== id) || null);
    await fetch(`/api/admin/analyses/${id}`, { method: "DELETE" });
  }

  if (rows === null) return <p className="text-slate">جاري التحميل...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-ink">إدارة التحليلات</h1>
        <Link href="/admin/analyses/new">
          <Button><span className="flex items-center gap-1.5"><Plus className="h-4 w-4" /> تحليل جديد</span></Button>
        </Link>
      </div>
      <div className="rounded-sm border border-line bg-white divide-y divide-line">
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between px-4 py-3">
            <Link href={`/admin/analyses/${r.id}`} className="flex-1">
              <div className="font-medium text-ink">{r.title}</div>
              <div className="text-xs text-slate">{r.type} · {formatDate(r.createdAt)}</div>
            </Link>
            <Badge tone={r.published ? "gain" : "neutral"}>{r.published ? "منشور" : "مسودة"}</Badge>
            <button onClick={() => remove(r.id)} className="mr-4 text-slate hover:text-loss">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {rows.length === 0 && <p className="p-6 text-slate text-sm">لا توجد تحليلات حتى الآن.</p>}
      </div>
    </div>
  );
}
