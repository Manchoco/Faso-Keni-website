import Image from "next/image";
import Link from "next/link";
import Stage from "@/components/scene/Stage";
import { chapters, founder, site, values } from "@/lib/content";
import { formatDate, latestNews } from "@/lib/news";

export const revalidate = 300;

const THREAD_VAR = { rose: "var(--rose)", jaune: "var(--jaune)", bleu: "var(--bleu)", anthracite: "var(--anthracite)" } as const;

function HeroTitle() {
  const word = "Faso Keni";
  return (
    <h1 className="display hero-title" aria-label={word}>
      {word.split(" ").map((w, wi) => (
        <span key={w} className="w" aria-hidden="true">
          {Array.from(w).map((ch, i) => (
            <span key={i} className="l" style={{ "--i": wi * 5 + i } as React.CSSProperties}>{ch}</span>
          ))}
          {wi === 0 && <span className="l" style={{ "--i": 4 } as React.CSSProperties}>{" "}</span>}
        </span>
      ))}
    </h1>
  );
}

function galleryClass(n: number, i: number) {
  if (n === 4) return ["tall", "", "", "wide"][i] ?? "";
  if (n === 3) return ["wide", "", ""][i] ?? "";
  return "";
}

export default async function Home() {
  const news = await latestNews(3);

  return (
    <>
      <Stage />
      <main id="contenu" className="page">
        {/* ——— Accueil ——— */}
        <section className="section hero" data-scene="hero" aria-labelledby="hero-title">
          <div className="wrap" style={{ width: "100%" }}>
            <p className="kicker fade-in" style={{ marginBottom: 18 }}>ONG · {site.country}</p>
            <div id="hero-title"><HeroTitle /></div>
            <div className="hero-foot fade-in">
              <p className="lead hero-tagline">{site.tagline}</p>
              <div className="hero-meta">
                <Link href="/#mission" className="btn btn-ghost">Découvrir notre mission</Link>
                <span className="scroll-cue" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* ——— Mission ——— */}
        <section id="mission" className="section" data-scene="mission" aria-labelledby="mission-title">
          <div className="wrap reveal">
            <p className="kicker r">Notre mission</p>
            <h2 id="mission-title" className="display mission-big r" style={{ "--i": 1, marginTop: 20 } as React.CSSProperties}>
              <em>Faso</em>, c&apos;est le village. Tout commence là.
            </h2>
            <div className="mission-grid">
              <p className="lead r" style={{ "--i": 2 } as React.CSSProperties}>{site.description}</p>
              <p className="mission-note r" style={{ "--i": 3 } as React.CSSProperties}>
                Dignité des jeunes filles, autonomie des femmes, transmission des savoirs, patrimoine :
                chaque action est un fil. Ensemble, ils forment une étoffe solide.
              </p>
            </div>
          </div>
        </section>

        {/* ——— Fondatrice ——— */}
        <section id="fondatrice" className="section" data-scene="fondatrice" aria-labelledby="founder-title">
          <div className="wrap founder">
            <div className="portrait reveal">
              <div className="portrait-threads" />
              <div className="portrait-frame img-reveal">
                <Image src="/images/fondatrice-portrait.webp" alt={`Portrait de ${founder.name}`} width={828} height={828} sizes="(max-width: 900px) 86vw, 40vw" priority={false} />
              </div>
              <div className="portrait-second img-reveal" style={{ "--i": 3 } as React.CSSProperties}>
                <Image src="/images/fondatrice-bureau.webp" alt={`${founder.name} au travail`} width={795} height={1080} sizes="(max-width: 900px) 36vw, 17vw" />
              </div>
            </div>
            <div className="reveal">
              <p className="kicker r">Le mot de la fondatrice</p>
              <h2 id="founder-title" className="sr-only">Le mot de la fondatrice</h2>
              <blockquote className="quote r" style={{ "--i": 1 } as React.CSSProperties}>
                {founder.quote.map((q, i) => <p key={i}>{q}</p>)}
              </blockquote>
              <p className="signature r" style={{ "--i": 2 } as React.CSSProperties}>
                <strong>{founder.name}</strong>
                <span>{founder.role}</span>
              </p>
            </div>
          </div>
        </section>

        {/* ——— Actions ——— */}
        <div id="actions">
          {chapters.map((c, ci) => (
            <section
              key={c.id}
              id={c.id}
              className="section"
              data-scene={c.id}
              aria-labelledby={`${c.id}-title`}
              style={{ "--thread": THREAD_VAR[c.thread] } as React.CSSProperties}
            >
              <div className="wrap">
                <header className="chapter-head reveal">
                  <span className="chapter-index r" aria-hidden="true">{c.index}</span>
                  <div>
                    <p className="kicker chapter-kicker r" style={{ "--i": 1 } as React.CSSProperties}>{c.kicker}</p>
                    <h2 id={`${c.id}-title`} className="display chapter-title r" style={{ "--i": 2 } as React.CSSProperties}>{c.title}</h2>
                    <p className="chapter-meta r" style={{ "--i": 3 } as React.CSSProperties}>
                      {c.date && <span>{c.date}</span>}
                      {c.place && <span>{c.place}</span>}
                    </p>
                  </div>
                </header>
                <div className={`chapter-body ${ci % 2 === 1 ? "reverse" : ""}`}>
                  <div className="chapter-text reveal">
                    {c.paragraphs.map((p, i) => (
                      <p key={i} className="r" style={{ "--i": i } as React.CSSProperties}>{p}</p>
                    ))}
                  </div>
                  <div className={`gallery reveal ${c.images.length === 1 ? "single" : ""}`}>
                    {c.images.map((img, i) => (
                      <figure key={img.src} className={`img-reveal ${galleryClass(c.images.length, i)}`} style={{ "--i": i } as React.CSSProperties}>
                        <Image src={img.src} alt={img.alt} width={img.w} height={img.h} sizes="(max-width: 900px) 92vw, 45vw" />
                      </figure>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* ——— Valeurs ——— */}
        <section className="section" data-scene="valeurs" aria-labelledby="values-title">
          <div className="wrap reveal">
            <p className="kicker r">Ce que nous tissons</p>
            <h2 id="values-title" className="display mission-big r" style={{ "--i": 1, margin: "20px 0 56px" } as React.CSSProperties}>
              Quatre fils, une même étoffe.
            </h2>
            <div className="values r" style={{ "--i": 2 } as React.CSSProperties}>
              {values.map((v, i) => (
                <article className="value" key={v.word}>
                  <div>
                    <i style={{ background: ["var(--rose)", "var(--jaune)", "var(--bleu)", "var(--anthracite)"][i] }} />
                    <h3>{v.word}</h3>
                  </div>
                  <p>{v.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Actualités ——— */}
        <section className="section" data-scene="actualites" aria-labelledby="news-title">
          <div className="wrap">
            <div className="news-head reveal">
              <div>
                <p className="kicker r">Actualités</p>
                <h2 id="news-title" className="display mission-big r" style={{ "--i": 1, marginTop: 20 } as React.CSSProperties}>Sur le terrain.</h2>
              </div>
              <Link href="/actualites" className="btn btn-ghost r" style={{ "--i": 2 } as React.CSSProperties}>Toutes les actualités</Link>
            </div>
            {news.length === 0 ? (
              <p className="empty">Les prochaines actualités arrivent bientôt.</p>
            ) : (
              <div className="news-grid reveal">
                {news.map((n, i) => (
                  <Link key={n.id} href={`/actualites/${n.slug}`} className="news-card r" style={{ "--i": i } as React.CSSProperties}>
                    <div className="thumb">
                      {n.coverUrl && <Image src={n.coverUrl} alt={n.coverAlt ?? ""} width={800} height={600} sizes="(max-width: 900px) 92vw, 30vw" />}
                    </div>
                    <time dateTime={n.publishedAt?.toISOString()}>{formatDate(n.publishedAt)}</time>
                    <h3>{n.title}</h3>
                    <p>{n.excerpt}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ——— Nous rejoindre ——— */}
        <section id="rejoindre" className="section" data-scene="rejoindre" aria-labelledby="join-title" style={{ paddingBottom: "clamp(120px, 20vh, 220px)" }}>
          <div className="wrap reveal">
            <p className="kicker r">Nous rejoindre</p>
            <h2 id="join-title" className="display join-title r" style={{ "--i": 1, marginTop: 20 } as React.CSSProperties}>
              Apportez votre fil.
            </h2>
            <div className="doors">
              <Link href="/engagez-vous" className="door r" style={{ "--i": 2, "--thread": "var(--rose)" } as React.CSSProperties}>
                <div><h3>Devenir bénévole</h3><p>Donnez de votre temps et de vos compétences aux actions de l&apos;ONG.</p></div>
                <span className="arrow" aria-hidden="true">→</span>
              </Link>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="door r" style={{ "--i": 3, "--thread": "var(--jaune)" } as React.CSSProperties}>
                <div><h3>Devenir partenaire</h3><p>Entreprise, institution, association : construisons une action ensemble.</p></div>
                <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="door r" style={{ "--i": 4, "--thread": "var(--bleu)" } as React.CSSProperties}>
                <div><h3>Nous suivre</h3><p>Toutes nos actions, en images, sur la page Facebook de Faso Keni.</p></div>
                <span className="arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
