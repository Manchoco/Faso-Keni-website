import Link from "next/link";
import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { news } from "@/lib/schema";
import { formatDate } from "@/lib/news";
import { deleteNews } from "./actions";

export default async function AdminNews({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const rows = await db().select().from(news).orderBy(desc(news.createdAt)).limit(200);
  return (
    <>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Actualités</h1>
        <Link href="/admin/actualites/nouvelle" className="btn btn-accent">Nouvelle actualité</Link>
      </div>
      {ok && <p className="alert alert-ok" role="status" style={{ marginBottom: 20 }}>Actualité enregistrée.</p>}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Titre</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={4}>Aucune actualité.</td></tr>}
            {rows.map((n) => (
              <tr key={n.id}>
                <td>{n.title}</td>
                <td><span className={`pill ${n.status === "published" ? "pill-pub" : ""}`}>{n.status === "published" ? "Publiée" : "Brouillon"}</span></td>
                <td>{formatDate(n.publishedAt)}</td>
                <td>
                  <div className="row-actions">
                    <Link href={`/admin/actualites/${n.id}`} className="btn btn-ghost btn-sm">Modifier</Link>
                    {n.status === "published" && <Link href={`/actualites/${n.slug}`} target="_blank" className="btn btn-ghost btn-sm">Voir</Link>}
                    <form action={deleteNews} className="row-actions">
                      <input type="hidden" name="id" value={n.id} />
                      <label className="hint" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <input type="checkbox" name="confirm" required /> confirmer
                      </label>
                      <button className="btn btn-danger btn-sm">Supprimer</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
