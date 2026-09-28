/**
 * Regenerates the deterministic parts of the asset library with the project's
 * own generator, design-source/PrivexLabs/Source/export-kit.js:
 *   svg      → Graphics (4 patterns, 7 glyphs) + Templates (4 editable SVGs)
 *   sfx/bed  → Sound (5 SFX cues + the 20 s ambient bed)
 *   manifest → Documentation/asset-manifest.json + .csv from manifest-data.js
 * Then copies the verbatim files (Brand SVGs, Source/*.js, docs) and any
 * finished PNG that downloaded whole from the design project.
 *
 *   npm run kit
 */
import { readFile, writeFile, mkdir, copyFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "design-source");
const OUT = path.join(ROOT, "public");

const kitSource = await readFile(path.join(SRC, "PrivexLabs/Source/export-kit.js"), "utf8");
// export-kit.js declares `async function PXExportKit(mode, io)`; evaluate it as a script and return the function.
const PXExportKit = new Function(`${kitSource}; return PXExportKit;`)();

const io = {
  async saveFile(rel, data) {
    const p = path.join(OUT, rel);
    await mkdir(path.dirname(p), { recursive: true });
    const buf = data instanceof Blob ? Buffer.from(await data.arrayBuffer()) : Buffer.from(String(data), "utf8");
    await writeFile(p, buf);
  },
  readFile: (rel) => readFile(path.join(SRC, rel), "utf8"),
};

let n = 0;
for (const mode of ["svg", "sfx", "bed", "manifest"]) {
  const count = await PXExportKit(mode, io);
  console.log(`kit ${mode}: ${count} file(s)`);
  n += count;
}

async function copyTree(from, to, filter = () => true) {
  let c = 0;
  for (const e of await readdir(from, { withFileTypes: true })) {
    const f = path.join(from, e.name), t = path.join(to, e.name);
    if (e.isDirectory()) { c += await copyTree(f, t, filter); continue; }
    if (!filter(f)) continue;
    await mkdir(path.dirname(t), { recursive: true });
    await copyFile(f, t); c++;
  }
  return c;
}
const V = "PrivexLabs";
n += await copyTree(path.join(SRC, V, "Brand"), path.join(OUT, V, "Brand"));
n += await copyTree(path.join(SRC, V, "Source"), path.join(OUT, V, "Source"));
n += await copyTree(path.join(SRC, V, "Documentation"), path.join(OUT, V, "Documentation"), (f) => !f.endsWith("asset-manifest.json") && !f.endsWith("asset-manifest.csv"));
// Finished creative that downloaded whole from the design project wins over a regenerated copy.
for (const dir of ["Social", "Presentations", "Campaigns", "Sound", "Animation-Library"]) {
  try { await stat(path.join(SRC, V, dir)); } catch { continue; }
  n += await copyTree(path.join(SRC, V, dir), path.join(OUT, V, dir));
}
console.log(`build-kit: ${n} files under public/PrivexLabs`);
