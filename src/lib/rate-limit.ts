import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "drizzle-orm";
import { db } from "./db";

/** IP du visiteur, hachée avec un secret : on ne stocke jamais l'IP en clair. */
export async function clientFingerprint(): Promise<string> {
  const h = await headers();
  // Sur Vercel, x-forwarded-for est réécrit par la plateforme (premier élément = client).
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "inconnue";
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error("IP_HASH_SECRET manquant");
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

/**
 * Fenêtre fixe, atomique (un seul UPSERT) : renvoie true si la requête est autorisée.
 * L'opération incrémente même quand la limite est dépassée, ce qui est voulu.
 */
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const rows = await db().execute<{ count: number }>(sql`
    INSERT INTO rate_limits (key, count, window_start)
    VALUES (${key}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSeconds})
                   THEN 1 ELSE rate_limits.count + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSeconds})
                   THEN now() ELSE rate_limits.window_start END
    RETURNING count
  `);
  const count = Number(rows.rows[0]?.count ?? 0);
  // Ménage occasionnel : sans lui, chaque nouvelle IP ajouterait une ligne pour toujours.
  if (Math.random() < 0.02) {
    await db().execute(sql`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`).catch(() => {});
  }
  return count <= max;
}
