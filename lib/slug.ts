import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

/**
 * Builds a URL-safe, unique slug. Arabic titles contain no latin letters, so
 * a latin-only slugify would produce an empty string; in that case we fall
 * back to a short random id (e.g. "news-k3f9x2ab").
 */
export function baseSlug(title: string, prefix: string): string {
  const latin = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (latin.length >= 3) return latin.slice(0, 60);
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function uniqueSlug(
  title: string,
  prefix: "news" | "analysis"
): Promise<string> {
  const table = prefix === "news" ? schema.newsArticles : schema.analyses;
  const slugCol = (table as any).slug;
  let slug = baseSlug(title, prefix);
  for (let i = 0; i < 5; i++) {
    const existing = await db.select({ id: (table as any).id }).from(table as PgTable).where(eq(slugCol, slug));
    if (existing.length === 0) return slug;
    slug = `${baseSlug(title, prefix)}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

export function cleanMarket(v: unknown): "SAUDI" | "US" | null {
  return v === "SAUDI" || v === "US" ? v : null;
}

export function cleanImageUrl(v: unknown): string | null {
  const s = typeof v === "string" ? v.trim() : "";
  return /^https?:\/\//i.test(s) ? s : null;
}
