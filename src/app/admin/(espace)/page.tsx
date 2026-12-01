import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { news, volunteers } from "@/lib/schema";

export default async function Dashboard() {
  await requireAdmin();
  const [[pub], [drafts], [newVol], [allVol]] = await Promise.all([
    db().select({ n: count() }).from(news).where(eq(news.status, "published")),
    db().select({ n: count() }).from(news).where(eq(news.status, "draft")),
    db().select({ n: count() }).from(volunteers).where(eq(volunteers.status, "nouveau")),
    db().select({ n: count() }).from(volunteers),
  ]);
  const cards = [
    { label: "Actualités publiées", n: pub.n, href: "/admin/actualites" },
    { label: "Brouillons", n: drafts.n, href: "/admin/actualites" },
    { label: "Nouveaux bénévoles", n: newVol.n, href: "/admin/benevoles" },
    { label: "Bénévoles au total", n: allVol.n, href: "/admin/benevoles" },
  ];
  return (
    <>
      <h1>Tableau de bord</h1>
      <div className="values" style={{ marginBottom: 32 }}>
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="value" style={{ textDecoration: "none", minHeight: 150 }}>
            <p>{c.label}</p>
            <h3>{c.n}</h3>
          </Link>
        ))}
      </div>
      <Link href="/admin/actualites/nouvelle" className="btn btn-accent">Publier une actualité</Link>
    </>
  );
}
