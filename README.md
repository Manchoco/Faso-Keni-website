# Faso Keni — site vitrine

Site immersif de l'ONG Faso Keni (« Agir pour notre village, agir pour notre avenir »).
Concept : **Le Tissage**. Les quatre personnages du logo deviennent quatre fils (bleu, rose, jaune, anthracite) qui se tissent au fil du défilement et forment le cœur du logo à la fin.

## Pile technique
- Next.js 16 (App Router), React 19, TypeScript
- Three.js + React Three Fiber (shaders GLSL maison), Lenis pour le défilement doux
- Neon Postgres + Drizzle ORM, Vercel Blob pour les images d'actualités
- Hébergement Vercel

## Fonctions
- Page d'accueil immersive : mission, mot de la fondatrice, 3 chapitres d'actions, valeurs, actualités, appel à l'engagement
- Actualités (liste + article), formulaire « Devenir bénévole », mentions légales
- Administration `/admin` : connexion, publication d'actualités (Markdown, image, brouillon, programmation), suivi des bénévoles (statuts, export CSV), changement de mot de passe

## Sécurité
- Sessions JWT HS256 en cookie `__Host-` httpOnly / Secure / SameSite=Strict, 8 h ; version de session en base (changer le mot de passe déconnecte toutes les sessions)
- Double contrôle d'accès : `src/proxy.ts` + `requireAdmin()` dans chaque page et action
- Mots de passe bcrypt (coût 12), comparaison à temps constant même pour un e-mail inconnu
- Limitation de débit en base (connexion : 10/15 min par IP, 20/15 min par e-mail ; bénévoles : 5/h par IP) ; IP hachées HMAC, jamais stockées
- Anti-robots : champ piège + délai minimal de remplissage
- Validation Zod de toutes les entrées ; Markdown assaini (sanitize-html) ; images vérifiées par signature binaire (JPEG/PNG/WebP, 4 Mo)
- Export CSV protégé contre l'injection de formules
- En-têtes : CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, COOP

## Démarrer en local
```bash
cp .env.example .env.local   # remplir les variables
npm install
node --env-file=.env.local scripts/migrate.mjs
npm run dev
```
Créer un hachage de mot de passe admin : `npm run hash-password -- "MotDePasseLong"`.

## Accessibilité et performance
- Repli SVG sans WebGL, sur appareils modestes ou en mode économie de données ; version allégée sur mobile
- `prefers-reduced-motion` respecté (pas d'ondulation, pas de défilement doux, apparitions en fondu simple)
- Textes en HTML (référencement), lien d'évitement, focus visibles, champs de 16 px sur mobile

## Mise en production et retour arrière
- Production : https://faso-keni-website.vercel.app (projet Vercel `faso-keni-website`, région fra1 ; base Neon `faso-keni`, eu-central-1)
- Variables Vercel : `DATABASE_URL`, `SESSION_SECRET`, `IP_HASH_SECRET`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_SITE_URL`
- **Retour arrière du code** : Vercel → projet faso-keni-website → Deployments → déploiement précédent → « Instant Rollback » (immédiat, sans reconstruction).
- **Retour arrière des données** : les migrations sont uniquement additives (`CREATE … IF NOT EXISTS`) ; en cas de problème, Neon permet une restauration à un instant donné (6 h d'historique).
- **Secret compromis** : régénérer `SESSION_SECRET` dans Vercel puis redéployer déconnecte toutes les sessions admin.
- Le dépôt doit rester au format Git SHA-1 : Vercel ne sait pas cloner un dépôt SHA-256.
