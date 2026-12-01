import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Première barrière (rapide, sans base de données) devant /admin.
 * Ce n'est PAS la seule : chaque page et action admin revérifie via requireAdmin().
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/connexion") return NextResponse.next();

  const name = process.env.NODE_ENV === "production" ? "__Host-fk_session" : "fk_session";
  const token = req.cookies.get(name)?.value;
  const secret = process.env.SESSION_SECRET;
  if (token && secret) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
      return NextResponse.next();
    } catch { /* jeton invalide ou expiré */ }
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/connexion";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*"] };
