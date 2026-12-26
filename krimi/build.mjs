// Builds dist/ for Krimi: engine.js and fall.js are inlined into the page, plus manifest and icon. No dependencies, no login.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const engine = readFileSync(join(root, "src/engine.js"), "utf8").replace(/^export /gm, "");
const fall2 = readFileSync(join(root, "src/fall2.js"), "utf8").replace(/^export /gm, "");
const fall = readFileSync(join(root, "src/fall.js"), "utf8").replace(/^import .*$/gm, "").replace(/^export /gm, "");
const html = readFileSync(join(root, "src/index.html"), "utf8").replace("/*ENGINE*/", () => fall2 + "\n" + fall + "\n" + engine);
writeFileSync(join(dist, "index.html"), html);
cpSync(join(root, "public"), dist, { recursive: true });
console.log("Built dist/");
