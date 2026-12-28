// Bündelt src/r3d.js samt three.js zu src/r3d.bundle.js (wird eingecheckt, damit CI ohne npm install baut).
import { build } from "esbuild";
await build({ entryPoints: ["src/r3d.js"], bundle: true, minify: true, format: "iife", globalName: "Flipper3D", outfile: "src/r3d.bundle.js", target: "es2019", legalComments: "none" });
console.log("Gebündelt");
