import "server-only";
import { and, desc, eq, lte } from "drizzle-orm";
import { db } from "./db";
import { news } from "./schema";

const published = () => and(eq(news.status, "published"), lte(news.publishedAt, new Date()));

export async function latestNews(limit = 3) {
  try {
    return await db().select().from(news).where(published()).orderBy(desc(news.publishedAt)).limit(limit);
  } catch (e) {
    // La page d'accueil ne doit jamais tomber si la base est indisponible.
    console.error("latestNews", e);
    return [];
  }
}

export async function allPublishedNews() {
  return db().select().from(news).where(published()).orderBy(desc(news.publishedAt)).limit(100);
}

export async function newsBySlug(slug: string) {
  const [n] = await db().select().from(news).where(and(eq(news.slug, slug), published())).limit(1);
  return n ?? null;
}

export function formatDate(d: Date | null) {
  if (!d) return "";
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Abidjan" }).format(d);
}
