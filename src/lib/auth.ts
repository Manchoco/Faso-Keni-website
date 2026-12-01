import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { admins } from "./schema";

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-fk_session" : "fk_session";
const SESSION_HOURS = 8;

function secretKey() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET manquant ou trop court");
  return new TextEncoder().encode(s);
}

export async function createSession(adminId: number, version: number) {
  const token = await new SignJWT({ v: version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(adminId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secretKey());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Vérification cryptographique seule (utilisable dans proxy.ts). */
export async function verifyToken(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    return { adminId: Number(payload.sub), version: Number(payload.v) };
  } catch {
    return null;
  }
}

/**
 * Vérification complète : jeton valide ET version de session encore active en base
 * (un changement de mot de passe invalide toutes les sessions existantes).
 * À appeler dans CHAQUE page et action admin — le proxy ne suffit pas à lui seul.
 */
export async function getAdmin() {
  const t = await verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!t || !Number.isInteger(t.adminId)) return null;
  const [a] = await db().select({ id: admins.id, email: admins.email, sessionVersion: admins.sessionVersion })
    .from(admins).where(eq(admins.id, t.adminId)).limit(1);
  if (!a || a.sessionVersion !== t.version) return null;
  return a;
}

export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) redirect("/admin/connexion");
  return a;
}
