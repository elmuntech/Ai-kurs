// Yangi kirish parollari: npm run parol
// Parollar faqat ekranga chiqadi, public/config.js ga xeshi yoziladi. Ularni repozitoriyga yozmang.
import { randomInt, randomBytes, pbkdf2Sync } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", four = () => Array.from({ length: 4 }, () => ABC[randomInt(ABC.length)]).join("");
const file = new URL("../public/config.js", import.meta.url);
let text = readFileSync(file, "utf8");
for (const [side, login] of [["teacher", "teacher"], ["student", "oquvchi"]]) {
  const pass = [four(), four(), four()].join("-"), salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(login + ":" + pass.replaceAll("-", ""), Buffer.from(salt, "hex"), 600000, 32, "sha256").toString("hex");
  text = text.replace(new RegExp(`(${side}: \\{ salt: ")[^"]*(", hash: ")[^"]*`), `$1${salt}$2${hash}`);
  console.log(side === "teacher" ? `O'qituvchi paroli: ${pass}` : `O'quvchi logini: ${login}, paroli: ${pass}`);
}
writeFileSync(file, text);
