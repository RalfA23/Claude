// Builds dist/ for Wimmelbild: engine.js and szenen.js are inlined into the page, plus manifest, icon and scene pictures. No dependencies, no login.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const engine = readFileSync(join(root, "src/engine.js"), "utf8").replace(/^export /gm, "");
const szenen = readFileSync(join(root, "src/szenen.js"), "utf8").replace(/^export /gm, "");
const story = readFileSync(join(root, "src/story.js"), "utf8").replace(/^export /gm, "");
const html = readFileSync(join(root, "src/index.html"), "utf8").replace("/*ENGINE*/", () => szenen + story + engine);
writeFileSync(join(dist, "index.html"), html);
cpSync(join(root, "public"), dist, { recursive: true });
console.log("Built dist/");
