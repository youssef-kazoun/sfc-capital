import { NextResponse } from "next/server";
import { requireApiRole, apiErrorResponse } from "@/lib/api-guard";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

const STAFF = ["ADMIN", "ANALYST"];

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireApiRole(STAFF);
    const { id } = await ctx.params;
    const rows = await db.select().from(schema.analyses).where(eq(schema.analyses.id, id));
    if (!rows[0]) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    return NextResponse.json(rows[0]);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireApiRole(STAFF);
    const { id } = await ctx.params;
    const body = await req.json();
    await db
      .update(schema.analyses)
      .set({
        title: body.title,
        type: body.type,
        summary: body.summary,
        content: body.content,
        stockId: body.stockId || null,
        published: !!body.published,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.analyses.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireApiRole(STAFF);
    const { id } = await ctx.params;
    await db.delete(schema.analyses).where(eq(schema.analyses.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
