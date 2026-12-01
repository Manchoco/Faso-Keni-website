// Usage : npm run hash-password -- "MotDePasseTrèsLong"
import bcrypt from "bcryptjs";
const pwd = process.argv[2];
if (!pwd || pwd.length < 12) {
  console.error("Mot de passe requis (12 caractères minimum).");
  process.exit(1);
}
console.log(await bcrypt.hash(pwd, 12));
