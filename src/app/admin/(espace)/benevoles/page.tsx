import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { volunteers } from "@/lib/schema";
import { formatDate } from "@/lib/news";
import { deleteVolunteer, setVolunteerStatus } from "./actions";

const LABEL = { nouveau: "Nouveau", contacte: "Contacté", archive: "Archivé" } as const;

export default async function Benevoles() {
  await requireAdmin();
  const rows = await db().select().from(volunteers).orderBy(desc(volunteers.createdAt)).limit(500);
  return (
    <>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Bénévoles</h1>
        <a href="/admin/benevoles-export" className="btn btn-ghost">Exporter (CSV / Excel)</a>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Reçu le</th><th>Nom</th><th>Contact</th><th>Ville</th><th>Domaine · dispo.</th><th>Message</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={8}>Aucune candidature pour le moment.</td></tr>}
            {rows.map((v) => (
              <tr key={v.id}>
                <td style={{ whiteSpace: "nowrap" }}>{formatDate(v.createdAt)}</td>
                <td>{v.fullName}</td>
                <td><a href={`tel:${v.phone.replace(/[^+0-9]/g, "")}`}>{v.phone}</a>{v.email && <><br /><a href={`mailto:${v.email}`}>{v.email}</a></>}</td>
                <td>{v.city}</td>
                <td>{v.domain}<br /><span className="hint">{v.availability}</span></td>
                <td style={{ maxWidth: 280 }}>{v.message ?? "—"}</td>
                <td>
                  <form action={setVolunteerStatus} className="row-actions">
                    <input type="hidden" name="id" value={v.id} />
                    <span className={`pill ${v.status === "nouveau" ? "pill-new" : ""}`}>{LABEL[v.status]}</span>
                    {v.status !== "contacte" && <button name="status" value="contacte" className="btn btn-ghost btn-sm">Contacté</button>}
                    {v.status !== "archive" && <button name="status" value="archive" className="btn btn-ghost btn-sm">Archiver</button>}
                  </form>
                </td>
                <td>
                  <form action={deleteVolunteer} className="row-actions">
                    <input type="hidden" name="id" value={v.id} />
                    <label className="hint" style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" name="confirm" required /> confirmer</label>
                    <button className="btn btn-danger btn-sm">Supprimer</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
