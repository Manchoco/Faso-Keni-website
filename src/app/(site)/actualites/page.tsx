import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { allPublishedNews, formatDate } from "@/lib/news";

export const revalidate = 300;
export const metadata: Metadata = { title: "Actualités", description: "Les dernières actions de l'ONG Faso Keni sur le terrain." };

export default async function Actualites() {
  let items: Awaited<ReturnType<typeof allPublishedNews>> = [];
  try { items = await allPublishedNews(); } catch (e) { console.error(e); }
  return (
    <main id="contenu" className="section inner page">
      <div className="wrap">
        <div className="reveal">
          <p className="kicker r">Actualités</p>
          <h1 className="display inner-title r" style={{ "--i": 1, marginBottom: 56 } as React.CSSProperties}>Sur le terrain.</h1>
        </div>
        {items.length === 0 ? (
          <p className="empty">Aucune actualité pour le moment.</p>
        ) : (
          <div className="news-grid reveal">
            {items.map((n, i) => (
              <Link key={n.id} href={`/actualites/${n.slug}`} className="news-card r" style={{ "--i": i % 3 } as React.CSSProperties}>
                <div className="thumb">
                  {n.coverUrl && <Image src={n.coverUrl} alt={n.coverAlt ?? ""} width={800} height={600} sizes="(max-width: 900px) 92vw, 30vw" />}
                </div>
                <time dateTime={n.publishedAt?.toISOString()}>{formatDate(n.publishedAt)}</time>
                <h2 style={{ fontFamily: "var(--font-display), serif", fontSize: "1.55rem", lineHeight: 1.15 }}>{n.title}</h2>
                <p>{n.excerpt}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
