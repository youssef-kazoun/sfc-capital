import { NextResponse } from "next/server";
import { requireApiRole, apiErrorResponse } from "@/lib/api-guard";
import { db, schema } from "@/db";
import { desc } from "drizzle-orm";
import { uniqueSlug } from "@/lib/slug";

const STAFF = ["ADMIN", "ANALYST"];

export async function GET() {
  try {
    await requireApiRole(STAFF);
    const rows = await db.select().from(schema.analyses).orderBy(desc(schema.analyses.createdAt));
    return NextResponse.json(rows);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireApiRole(STAFF);
    const body = await req.json();
    if (!body.title || !body.summary || !body.content) {
      return NextResponse.json({ error: "العنوان والملخص والمحتوى مطلوبين" }, { status: 400 });
    }
    const slug = await uniqueSlug(body.title, "analysis");
    const [row] = await db
      .insert(schema.analyses)
      .values({
        slug,
        title: body.title,
        type: body.type || "فني",
        summary: body.summary,
        content: body.content,
        stockId: body.stockId || null,
        published: !!body.published,
        authorId: user.id,
      })
      .returning();
    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
