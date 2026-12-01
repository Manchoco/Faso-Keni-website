import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export default async function Espace({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  return (
    <>
      <header className="admin-bar">
        <Link href="/admin" className="brand"><span className="brand-name">Faso Keni · Admin</span></Link>
        <nav aria-label="Administration">
          <Link href="/admin/actualites">Actualités</Link>
          <Link href="/admin/benevoles">Bénévoles</Link>
          <Link href="/admin/mot-de-passe">Mot de passe</Link>
          <Link href="/" target="_blank">Voir le site ↗</Link>
        </nav>
        <form action={logout} className="row-actions">
          <span className="hint">{me.email}</span>
          <button className="btn btn-ghost btn-sm">Déconnexion</button>
        </form>
      </header>
      <main className="admin-main">{children}</main>
    </>
  );
}
