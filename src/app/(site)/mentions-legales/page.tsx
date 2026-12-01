import type { Metadata } from "next";
import { site } from "@/lib/content";

export const metadata: Metadata = { title: "Mentions légales et confidentialité", robots: { index: true } };

export default function Mentions() {
  return (
    <main id="contenu" className="section inner page">
      <div className="article prose">
        <p className="kicker">Informations légales</p>
        <h1 className="display inner-title">Mentions légales</h1>
        <h2>Éditeur</h2>
        <p>ONG Faso Keni, {site.country}. Responsable de la publication : Mariam KONÉ Epse Kamara, fondatrice.<br />Téléphone : {site.phoneDisplay}.</p>
        <h2>Hébergement</h2>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Base de données : Neon (région Union européenne).</p>
        <h2>Données personnelles</h2>
        <p>Le formulaire « Devenir bénévole » collecte votre nom, votre téléphone, votre ville, votre domaine et votre disponibilité, et facultativement votre e-mail et un message. Ces données servent uniquement à vous recontacter au sujet du bénévolat. Elles ne sont ni vendues ni transmises à des tiers.</p>
        <p>Pour limiter les abus, une empreinte anonymisée de votre adresse IP (hachée, jamais conservée en clair) est utilisée temporairement.</p>
        <p>Vous pouvez demander la consultation, la correction ou la suppression de vos données à tout moment en contactant l&apos;ONG au {site.phoneDisplay}, conformément à la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel.</p>
        <h2>Cookies</h2>
        <p>Ce site n&apos;utilise ni cookie publicitaire ni outil de suivi. Seul l&apos;espace d&apos;administration utilise un cookie technique de session.</p>
        <h2>Photographies</h2>
        <p>Les photographies sont la propriété de l&apos;ONG Faso Keni ou de leurs auteurs et ne peuvent être réutilisées sans autorisation.</p>
      </div>
    </main>
  );
}
