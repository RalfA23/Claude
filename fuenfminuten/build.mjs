// Builds dist/ for Fünf Minuten (tägliche Micro-Learning-Einheit): page with the lessons inlined, logic, manifest and icon. Login and storage come from the portal (../config.js).
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const page = readFileSync(join(root, "src/index.html"), "utf8");
const data = JSON.parse(readFileSync(join(root, "src/daten.json"), "utf8"));
if (!page.includes("/*DATEN*/")) throw new Error("Platzhalter /*DATEN*/ fehlt");
writeFileSync(join(dist, "index.html"), page.replace("/*DATEN*/", () => "const DATA = " + JSON.stringify(data).replace(/</g, "\\u003c") + ";"));
// „Kurz gelesen“: Katalog der Buchmodul-Kurzfassungen wird übernommen (Vertonung kommt aus ../buecher/kurz-audio/).
const kat = JSON.parse(readFileSync(join(root, "../buecher/public/kurz-katalog.json"), "utf8")).books;
if (!Array.isArray(kat) || !kat.length) throw new Error("Kurz-Katalog leer");
writeFileSync(join(dist, "kurz.json"), JSON.stringify(kat));
cpSync(join(root, "src/logik.js"), join(dist, "logik.js"));
cpSync(join(root, "public"), dist, { recursive: true });
console.log("Built dist/");
