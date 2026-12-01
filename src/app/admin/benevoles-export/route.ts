import { desc } from "drizzle-orm";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { volunteers } from "@/lib/schema";

export const dynamic = "force-dynamic";

/** Échappe une cellule CSV et neutralise l'injection de formules (=, +, -, @) dans Excel. */
function cell(v: unknown) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const me = await getAdmin();
  if (!me) return new Response("Non autorisé", { status: 401 });
  const rows = await db().select().from(volunteers).orderBy(desc(volunteers.createdAt));
  const head = ["Reçu le", "Nom", "Téléphone", "E-mail", "Ville", "Domaine", "Disponibilité", "Message", "Statut"];
  const lines = rows.map((v) =>
    [v.createdAt.toISOString(), v.fullName, v.phone, v.email, v.city, v.domain, v.availability, v.message, v.status].map(cell).join(";"),
  );
  const csv = "﻿" + [head.map(cell).join(";"), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="benevoles-faso-keni-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
