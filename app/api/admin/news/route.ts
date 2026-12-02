import { NextResponse } from "next/server";
import { requireApiRole, apiErrorResponse } from "@/lib/api-guard";
import { db, schema } from "@/db";
import { desc } from "drizzle-orm";
import { uniqueSlug, cleanMarket, cleanImageUrl } from "@/lib/slug";

const STAFF = ["ADMIN", "ANALYST"];

export async function GET() {
  try {
    await requireApiRole(STAFF);
    const rows = await db.select().from(schema.newsArticles).orderBy(desc(schema.newsArticles.createdAt));
    return NextResponse.json(rows);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireApiRole(STAFF);
    const body = await req.json();

    if (!body.title || !body.excerpt || !body.content) {
      return NextResponse.json({ error: "العنوان والمقتطف والمحتوى مطلوبين" }, { status: 400 });
    }

    const slug = await uniqueSlug(body.title, "news");

    const [row] = await db
      .insert(schema.newsArticles)
      .values({
        slug,
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category || "عام",
        market: cleanMarket(body.market),
        coverImage: cleanImageUrl(body.coverImage),
        published: !!body.published,
        publishedAt: body.published ? new Date().toISOString() : null,
        authorId: user.id,
      })
      .returning();

    if (body.stockId) {
      await db.insert(schema.newsArticleStocks).values({ newsId: row.id, stockId: body.stockId });
    }

    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
