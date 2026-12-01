"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { admins, rateLimits } from "@/lib/schema";
import { clientFingerprint, rateLimit } from "@/lib/rate-limit";

export type FormState = { ok?: boolean; message?: string; email?: string };

// Hachage factice : la comparaison prend le même temps que l'e-mail existe ou non.
const DUMMY_HASH = "$2b$12$46oPCs5cciQld9NxcTTe..4hfcHEWMHy8hYN7A/w6bmWbDRODL9xS";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const generic = { message: "Identifiants incorrects.", email };

  const fp = await clientFingerprint();
  // Par IP : 10 essais / 15 min. Par e-mail : 20, plus large, pour qu'un tiers ne puisse
  // pas bloquer à lui seul l'accès de l'administratrice en visant son adresse.
  const [okIp, okEmail] = await Promise.all([
    rateLimit(`login-ip:${fp}`, 10, 900),
    rateLimit(`login-email:${email}`, 20, 900),
  ]);
  if (!okIp || !okEmail) return { message: "Trop de tentatives. Réessayez dans 15 minutes.", email };
  if (!email || !password) return generic;

  const [a] = await db().select().from(admins).where(eq(admins.email, email)).limit(1);
  const valid = await bcrypt.compare(password, a?.passwordHash ?? DUMMY_HASH);
  if (!a || !valid) return generic;

  // Connexion réussie : on remet à zéro le compteur de cet e-mail.
  await db().delete(rateLimits).where(eq(rateLimits.key, `login-email:${email}`));
  await createSession(a.id, a.sessionVersion);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/connexion");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (next.length < 12) return { message: "Le nouveau mot de passe doit contenir au moins 12 caractères." };
  if (next.length > 200) return { message: "Mot de passe trop long." };
  if (next !== confirm) return { message: "Les deux mots de passe ne correspondent pas." };

  const [a] = await db().select().from(admins).where(eq(admins.id, me.id)).limit(1);
  if (!a || !(await bcrypt.compare(current, a.passwordHash))) return { message: "Mot de passe actuel incorrect." };

  const hash = await bcrypt.hash(next, 12);
  // Incrémenter la version invalide toutes les autres sessions ouvertes.
  const [u] = await db().update(admins)
    .set({ passwordHash: hash, sessionVersion: sql`${admins.sessionVersion} + 1`, updatedAt: new Date() })
    .where(eq(admins.id, a.id)).returning({ v: admins.sessionVersion });
  await createSession(a.id, u.v);
  return { ok: true, message: "Mot de passe modifié. Les autres sessions ont été déconnectées." };
}
