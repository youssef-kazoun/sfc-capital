import { NextResponse } from "next/server";
import { requireApiRole, apiErrorResponse } from "@/lib/api-guard";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { cleanMarket, cleanImageUrl } from "@/lib/slug";

const STAFF = ["ADMIN", "ANALYST"];

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireApiRole(STAFF);
    const { id } = await ctx.params;
    const rows = await db.select().from(schema.newsArticles).where(eq(schema.newsArticles.id, id));
    const row = rows[0];
    if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    const links = await db
      .select({ stockId: schema.newsArticleStocks.stockId })
      .from(schema.newsArticleStocks)
      .where(eq(schema.newsArticleStocks.newsId, id));
    return NextResponse.json({ ...row, stockId: links[0]?.stockId ?? null });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireApiRole(STAFF);
    const { id } = await ctx.params;
    const body = await req.json();

    const current = (await db.select().from(schema.newsArticles).where(eq(schema.newsArticles.id, id)))[0];
    if (!current) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    const publishing = !!body.published;
    await db
      .update(schema.newsArticles)
      .set({
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category,
        market: cleanMarket(body.market),
        coverImage: cleanImageUrl(body.coverImage),
        published: publishing,
        // keep the original publish date when just editing an already-published article
        publishedAt: publishing ? current.publishedAt ?? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.newsArticles.id, id));

    await db.delete(schema.newsArticleStocks).where(eq(schema.newsArticleStocks.newsId, id));
    if (body.stockId) {
      await db.insert(schema.newsArticleStocks).values({ newsId: id, stockId: body.stockId });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireApiRole(STAFF);
    const { id } = await ctx.params;
    await db.delete(schema.newsArticles).where(eq(schema.newsArticles.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
