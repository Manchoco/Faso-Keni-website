// Applique db/*.sql dans l'ordre. Usage : node --env-file=.env.local scripts/migrate.mjs
import { Pool } from "@neondatabase/serverless";
import { readdirSync, readFileSync } from "node:fs";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
for (const f of readdirSync("db").filter((f) => f.endsWith(".sql")).sort()) {
  await pool.query(readFileSync(`db/${f}`, "utf8"));
  console.log("appliqué :", f);
}
await pool.end();
