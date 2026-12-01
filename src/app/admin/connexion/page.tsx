import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function Connexion() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="login">
      <div className="login-card">
        <p className="kicker">Faso Keni</p>
        <h1 className="display" style={{ fontSize: "2.6rem" }}>Espace d&apos;administration</h1>
        <LoginForm />
      </div>
    </main>
  );
}
