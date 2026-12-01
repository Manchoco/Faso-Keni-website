"use server";

import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { and, eq, like, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/markdown";
import { news } from "@/lib/schema";
import { flatten, newsSchema, type FieldErrors } from "@/lib/validation";

export type NewsValues = { title: string; excerpt: string; body: string; coverAlt: string; status: string; publishedAt: string };
export type NewsFormState = { message?: string; errors?: FieldErrors; values?: NewsValues; nonce?: number };

// Vercel refuse les requêtes de plus de 4,5 Mo : on reste en dessous.
const MAX_BYTES = 4 * 1024 * 1024;

/** Type réel du fichier d'après ses premiers octets (on ne croit pas l'extension). */
function sniff(buf: Uint8Array): { ext: string; type: string } | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: "png", type: "image/png" };
  if (String.fromCharCode(...buf.slice(0, 4)) === "RIFF" && String.fromCharCode(...buf.slice(8, 12)) === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

async function uploadCover(file: File): Promise<{ url?: string; error?: string }> {
  if (file.size > MAX_BYTES) return { error: "Image trop lourde (4 Mo maximum)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return { error: "Format d'image non accepté (JPEG, PNG ou WebP)." };
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { error: "Stockage d'images non configuré." };
  const blob = await put(`actualites/${randomUUID()}.${kind.ext}`, Buffer.from(bytes), {
    access: "public",
    contentType: kind.type,
    addRandomSuffix: false,
  });
  return { url: blob.url };
}

async function uniqueSlug(title: string, excludeId?: number) {
  const base = slugify(title);
  const rows = await db().select({ slug: news.slug }).from(news)
    .where(excludeId ? and(like(news.slug, `${base}%`), ne(news.id, excludeId)) : like(news.slug, `${base}%`));
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(base)) return base;
  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

function revalidateAll(slug?: string) {
  revalidatePath("/");
  revalidatePath("/actualites");
  if (slug) revalidatePath(`/actualites/${slug}`);
  revalidatePath("/sitemap.xml");
}

function read(form: FormData) {
  const g = (k: string) => (typeof form.get(k) === "string" ? String(form.get(k)) : "");
  return { title: g("title"), excerpt: g("excerpt"), body: g("body"), coverAlt: g("coverAlt"), status: g("status"), publishedAt: g("publishedAt") };
}

export async function saveNews(id: number | null, _: NewsFormState, form: FormData): Promise<NewsFormState> {
  await requireAdmin();
  const values = read(form);
  const keep = { values, nonce: Date.now() };
  const parsed = newsSchema.safeParse(values);
  if (!parsed.success) return { errors: flatten(parsed.error), message: "Vérifiez les champs signalés.", ...keep };
  const d = parsed.data;

  let coverUrl: string | undefined;
  const file = form.get("cover");
  if (file instanceof File && file.size > 0) {
    const up = await uploadCover(file);
    if (up.error) return { errors: { cover: up.error }, message: up.error, ...keep };
    coverUrl = up.url;
  }

  const publishedAt = d.status === "published" ? (d.publishedAt ? new Date(d.publishedAt) : new Date()) : d.publishedAt ? new Date(d.publishedAt) : null;
  let slug: string;

  try {
    if (id === null) {
      slug = await uniqueSlug(d.title);
      await db().insert(news).values({
        slug, title: d.title, excerpt: d.excerpt, body: d.body,
        coverUrl: coverUrl ?? null, coverAlt: d.coverAlt || null, status: d.status, publishedAt,
      });
    } else {
      const [existing] = await db().select({ slug: news.slug }).from(news).where(eq(news.id, id)).limit(1);
      if (!existing) return { message: "Actualité introuvable.", ...keep };
      slug = existing.slug; // le lien reste stable même si le titre change
      await db().update(news).set({
        title: d.title, excerpt: d.excerpt, body: d.body, coverAlt: d.coverAlt || null,
        status: d.status, publishedAt, updatedAt: new Date(),
        ...(coverUrl ? { coverUrl } : {}),
      }).where(eq(news.id, id));
    }
  } catch (e) {
    console.error("saveNews", e);
    return { message: "Enregistrement impossible. Réessayez.", ...keep };
  }
  revalidateAll(slug);
  redirect("/admin/actualites?ok=1");
}

export async function deleteNews(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || form.get("confirm") !== "on") return;
  const [row] = await db().delete(news).where(eq(news.id, id)).returning({ slug: news.slug });
  revalidateAll(row?.slug);
  redirect("/admin/actualites");
}
