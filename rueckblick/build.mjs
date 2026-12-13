// Builds dist/ for Jahresrückblick (Lebensrad, Rückblick-Fragen, Ziele). Login and storage come from the portal (../config.js).
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(root, "src/index.html"), join(dist, "index.html"));
cpSync(join(root, "src/logik.js"), join(dist, "logik.js"));
cpSync(join(root, "public"), dist, { recursive: true });
console.log("Built dist/");
