import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { news } from "@/lib/schema";
import NewsForm from "../NewsForm";
import { saveNews } from "../actions";

/** Date au format attendu par <input type="datetime-local">, à l'heure d'Abidjan (UTC+0). */
const toLocalInput = (d: Date | null) => (d ? d.toISOString().slice(0, 16) : "");

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [n] = await db().select().from(news).where(eq(news.id, id)).limit(1);
  if (!n) notFound();
  return (
    <>
      <Link href="/admin/actualites" className="back">← Actualités</Link>
      <h1 style={{ marginTop: 16 }}>Modifier l&apos;actualité</h1>
      <NewsForm
        action={saveNews.bind(null, n.id)}
        initial={{ title: n.title, excerpt: n.excerpt, body: n.body, coverAlt: n.coverAlt ?? "", status: n.status, publishedAt: toLocalInput(n.publishedAt), coverUrl: n.coverUrl }}
      />
    </>
  );
}
