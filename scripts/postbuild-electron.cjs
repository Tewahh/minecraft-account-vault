// Post-processing after `tsc -p tsconfig.electron.json`:
//  1. Root package.json declares "type": "module" for Vite's sake, but the
//     Electron main/preload build is compiled to CommonJS. Drop a
//     package.json into dist-electron so Node/Electron loads those files
//     as CommonJS regardless of the root setting.
//  2. Copy non-TS assets (schema.sql) that tsc doesn't touch but the
//     compiled db.ts reads from disk at runtime.
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "dist-electron");
const dbOutDir = path.join(outDir, "main", "db");

fs.mkdirSync(dbOutDir, { recursive: true });

fs.writeFileSync(
  path.join(outDir, "package.json"),
  JSON.stringify({ type: "commonjs" }, null, 2) + "\n"
);

fs.copyFileSync(
  path.join(root, "src", "main", "db", "schema.sql"),
  path.join(dbOutDir, "schema.sql")
);
