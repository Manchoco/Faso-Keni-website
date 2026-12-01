import Link from "next/link";
import { site } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-giant" aria-hidden="true">Faso Keni</div>
      <div className="footer-grid">
        <div>
          <h2>ONG Faso Keni</h2>
          <p style={{ maxWidth: "40ch" }}>{site.tagline}<br />{site.country}</p>
        </div>
        <div>
          <h2>Nous joindre</h2>
          <a href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={site.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
        </div>
        <div>
          <h2>Le site</h2>
          <Link href="/actualites">Actualités</Link>
          <Link href="/engagez-vous">Devenir bénévole</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ONG Faso Keni</span>
        <span>Agir pour notre village, agir pour notre avenir.</span>
      </div>
    </footer>
  );
}
