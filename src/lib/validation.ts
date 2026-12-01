import { z } from "zod";

export const DOMAINS = [
  "Santé & hygiène",
  "Éducation & accompagnement scolaire",
  "Agriculture",
  "Communication & médias",
  "Logistique & événements",
  "Autre",
] as const;

export const AVAILABILITIES = [
  "Ponctuelle (événements)",
  "Quelques heures par mois",
  "Régulière (chaque semaine)",
] as const;

const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();

export const volunteerSchema = z.object({
  fullName: z.string().transform(clean).pipe(z.string().min(2, "Indiquez votre nom complet.").max(120)),
  phone: z.string().transform(clean).pipe(z.string().regex(/^\+?[0-9 ().-]{8,20}$/, "Numéro de téléphone invalide.")),
  email: z.string().transform(clean).pipe(z.union([z.literal(""), z.email("Adresse e-mail invalide.").max(160)])),
  city: z.string().transform(clean).pipe(z.string().min(2, "Indiquez votre ville ou commune.").max(80)),
  domain: z.enum(DOMAINS, { error: "Choisissez un domaine." }),
  availability: z.enum(AVAILABILITIES, { error: "Choisissez une disponibilité." }),
  message: z.string().transform(clean).pipe(z.string().max(1000, "1000 caractères maximum.")),
  consent: z.literal("on", { error: "Votre accord est nécessaire pour que nous puissions vous recontacter." }),
});

export const newsSchema = z.object({
  title: z.string().transform(clean).pipe(z.string().min(4, "Titre trop court.").max(140)),
  excerpt: z.string().transform(clean).pipe(z.string().min(10, "Résumé trop court.").max(280, "280 caractères maximum.")),
  body: z.string().trim().min(20, "Contenu trop court.").max(20000),
  coverAlt: z.string().transform(clean).pipe(z.string().max(200)),
  status: z.enum(["draft", "published"]),
  publishedAt: z.string().trim().refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Date invalide."),
});

export type FieldErrors = Record<string, string | undefined>;

export function flatten(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? "_");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
