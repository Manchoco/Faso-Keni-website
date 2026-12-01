import type { Metadata } from "next";
import VolunteerForm from "./VolunteerForm";

export const metadata: Metadata = {
  title: "Devenir bénévole",
  description: "Rejoignez les bénévoles de l'ONG Faso Keni et mettez vos compétences au service des communautés.",
};

export default function EngagezVous() {
  return (
    <main id="contenu" className="section inner page">
      <div className="wrap reveal" style={{ maxWidth: 820 }}>
        <p className="kicker r">Engagez-vous</p>
        <h1 className="display inner-title r" style={{ "--i": 1 } as React.CSSProperties}>Devenez bénévole.</h1>
        <p className="lead r" style={{ "--i": 2, marginBottom: 48, color: "var(--creme-dim)" } as React.CSSProperties}>
          Santé, éducation, agriculture, communication, logistique : chaque compétence compte.
          Laissez-nous vos coordonnées, l&apos;équipe vous recontactera.
        </p>
        <div className="r" style={{ "--i": 3 } as React.CSSProperties}><VolunteerForm /></div>
      </div>
    </main>
  );
}
