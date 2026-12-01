"use server";

import { db } from "@/lib/db";
import { volunteers } from "@/lib/schema";
import { clientFingerprint, rateLimit } from "@/lib/rate-limit";
import { flatten, volunteerSchema, type FieldErrors } from "@/lib/validation";

export type VolunteerState = { ok: boolean; message?: string; errors?: FieldErrors; values?: Record<string, string>; nonce?: number };

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};

export async function submitVolunteer(_: VolunteerState, form: FormData): Promise<VolunteerState> {
  const values = {
    fullName: str(form, "fullName"), phone: str(form, "phone"), email: str(form, "email"),
    city: str(form, "city"), domain: str(form, "domain"), availability: str(form, "availability"),
    message: str(form, "message"),
  };

  // Pièges à robots : champ caché rempli, ou formulaire soumis en moins de 3 s.
  const started = Number(str(form, "startedAt"));
  const elapsed = Date.now() - started;
  if (str(form, "website") !== "" || !Number.isFinite(started) || elapsed < 3000 || elapsed > 6 * 3600_000) {
    // Réponse identique à un succès pour ne rien apprendre au robot.
    return { ok: true, message: "Merci ! Votre candidature a bien été envoyée." };
  }

  const parsed = volunteerSchema.safeParse({ ...values, consent: str(form, "consent") });
  if (!parsed.success) return { ok: false, errors: flatten(parsed.error), values, nonce: Date.now() };

  try {
    const fp = await clientFingerprint();
    if (!(await rateLimit(`vol:${fp}`, 5, 3600))) {
      return { ok: false, message: "Trop de tentatives. Merci de réessayer dans une heure.", values, nonce: Date.now() };
    }
    const d = parsed.data;
    await db().insert(volunteers).values({
      fullName: d.fullName, phone: d.phone, email: d.email || null, city: d.city,
      domain: d.domain, availability: d.availability, message: d.message || null, consent: true,
    });
  } catch (e) {
    console.error("submitVolunteer", e);
    return { ok: false, message: "Une erreur est survenue. Réessayez, ou contactez-nous sur WhatsApp.", values, nonce: Date.now() };
  }
  return { ok: true, message: "Merci ! Votre candidature a bien été envoyée. L'équipe Faso Keni vous recontactera." };
}
