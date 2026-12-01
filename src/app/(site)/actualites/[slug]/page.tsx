import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, newsBySlug } from "@/lib/news";
import { renderMarkdown } from "@/lib/markdown";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  return newsBySlug(slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await load((await params).slug);
  if (!n) return { title: "Actualité introuvable" };
  return {
    title: n.title,
    description: n.excerpt,
    openGraph: { title: n.title, description: n.excerpt, type: "article", images: n.coverUrl ? [n.coverUrl] : undefined },
  };
}

export default async function Article({ params }: Props) {
  const n = await load((await params).slug);
  if (!n) notFound();
  return (
    <main id="contenu" className="section inner page">
      <article className="article reveal">
        <Link href="/actualites" className="back r">← Toutes les actualités</Link>
        <p className="kicker r" style={{ "--i": 1, marginTop: 32 } as React.CSSProperties}>
          <time dateTime={n.publishedAt?.toISOString()}>{formatDate(n.publishedAt)}</time>
        </p>
        <h1 className="display inner-title r" style={{ "--i": 2 } as React.CSSProperties}>{n.title}</h1>
        <p className="lead r" style={{ "--i": 3 } as React.CSSProperties}>{n.excerpt}</p>
        {n.coverUrl && (
          <div className="article-cover r" style={{ "--i": 4 } as React.CSSProperties}>
            <Image src={n.coverUrl} alt={n.coverAlt ?? ""} width={1600} height={1067} sizes="(max-width: 760px) 92vw, 720px" priority style={{ width: "100%", height: "auto" }} />
          </div>
        )}
        <div className="prose r" style={{ "--i": 5 } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: renderMarkdown(n.body) }} />
      </article>
    </main>
  );
}
