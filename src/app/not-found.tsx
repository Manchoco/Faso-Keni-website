import Link from "next/link";

export default function NotFound() {
  return (
    <main className="login">
      <div style={{ textAlign: "center" }}>
        <p className="kicker">Erreur 404</p>
        <h1 className="display" style={{ fontSize: "clamp(3rem, 9vw, 7rem)", margin: "16px 0 24px" }}>Ce fil s&apos;est perdu.</h1>
        <Link href="/" className="btn">Retour à l&apos;accueil</Link>
      </div>
    </main>
  );
}
