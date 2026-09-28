#!/usr/bin/env node
/**
 * The asset library as served (out/PrivexLabs) is complete and well-formed: the design
 * project's folder counts, every manifest row mapped to files that exist, every file's
 * format and stated size true, and the verbatim sources identical to the imported project.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { reporter } from "./lib-chrome.mjs";
import { listLibrary, pngSize, ROOT, videoMeta, wavInfo, webmFramesOk, withSite } from "./lib-verify.mjs";

const r = reporter("verify-assets");
const LIB = path.join(ROOT, "out", "PrivexLabs");
const SRC = path.join(ROOT, "design-source", "PrivexLabs");
const files = await listLibrary();
const read = (p) => readFile(path.join(LIB, p));

/* ---------------------------------------------------------------- counts */
const EXPECTED = { Brand: 8, Graphics: 11, Templates: 4, Social: 8, Campaigns: 18, Presentations: 1, Sound: 6, "Animation-Library": 3, Source: 6, Documentation: 5 };
for (const [folder, n] of Object.entries(EXPECTED)) {
  const got = files.filter((f) => f.startsWith(`${folder}/`)).length;
  r.ok(got === n, `${folder}/ has ${n} files`, `${got}`);
}
const stray = files.filter((f) => !Object.keys(EXPECTED).includes(f.split("/")[0]));
r.ok(stray.length === 0, "no files outside the project's folders", stray.join(", "));

/* ------------------------------------------------ manifest → files and pages */
const { MANIFEST } = await import("../src/content/manifest.generated.ts");
const { ASSET_LINKS, resolveFiles } = await import("../src/content/assetLinks.ts");
r.ok(MANIFEST.length === 29, "the manifest has 29 rows", `${MANIFEST.length}`);
const unmapped = MANIFEST.filter((m) => !ASSET_LINKS[m.name]).map((m) => m.name);
r.ok(unmapped.length === 0, "every manifest row is mapped to this site", unmapped.join(" | "));
const orphans = Object.keys(ASSET_LINKS).filter((k) => !MANIFEST.some((m) => m.name === k));
r.ok(orphans.length === 0, "no mapping points at a row the manifest no longer has", orphans.join(" | "));
for (const [name, link] of Object.entries(ASSET_LINKS)) {
  for (const g of link.files ?? []) r.ok(resolveFiles([g], files).length > 0, `${name}: ${g} resolves`);
  if (link.page) {
    const route = link.page.href.split(/[?#]/)[0];
    const html = route === "/" ? "index.html" : `${route.replace(/^\/|\/$/g, "")}/index.html`;
    r.ok(!!(await readFile(path.join(ROOT, "out", html)).catch(() => null)), `${name}: ${link.page.href} is a built page`);
  }
}
const published = JSON.parse(await read("Documentation/asset-manifest.json"));
r.ok(Array.isArray(published) ? published.length === 29 : (published.assets?.length ?? published.rows?.length) === 29, "Documentation/asset-manifest.json lists the same 29 rows");

/* ---------------------------------------------------------- file formats */
for (const f of files.filter((x) => x.endsWith(".png"))) {
  const s = pngSize(await read(f));
  const m = /_(\d+)x(\d+)\.png$/.exec(f);
  r.ok(!!s && !!m && s.w === +m[1] && s.h === +m[2], `${path.basename(f)} is the size its name states`, JSON.stringify(s));
}
for (const f of files.filter((x) => x.endsWith(".svg"))) {
  const t = (await read(f)).toString("utf8");
  r.ok(/<svg[\s>]/.test(t) && /<\/svg>\s*$/.test(t), `${path.basename(f)} is a complete SVG`);
}
for (const f of files.filter((x) => x.endsWith(".wav"))) {
  const w = wavInfo(await read(f));
  const want = /_(\d+)s\.wav$/.exec(f);
  r.ok(!!w && w.seconds > 0.05, `${path.basename(f)} is a WAV with audio`, JSON.stringify(w));
  if (want && w) r.ok(Math.abs(w.seconds - +want[1]) < 0.05, `${path.basename(f)} lasts ${want[1]}s`, `${w.seconds.toFixed(3)}s`);
}

/* --------------------------------------- verbatim copies of the imported project */
const VERBATIM = [
  ...files.filter((f) => f.startsWith("Source/") || f.startsWith("Social/") || f.startsWith("Campaigns/") || f.startsWith("Presentations/")),
  "Documentation/README.md", "Documentation/manifest-data.js", "Documentation/PrivexLabs_Brief_and_Storyboard_Template.md",
];
for (const f of VERBATIM) {
  const [a, b] = [await read(f), await readFile(path.join(SRC, f)).catch(() => null)];
  r.ok(!!b && a.equals(b), `${f} is byte-identical to the imported project`);
}

/* ------------------------------ the render script runs from any project path */
// Run through a symlinked path with a space in it: an entry guard that compares raw strings
// would skip main() there and exit 0 with nothing rendered.
{
  const { execFileSync } = await import("node:child_process");
  const { mkdtemp, symlink, rm } = await import("node:fs/promises");
  const os = await import("node:os");
  const dir = await mkdtemp(path.join(os.tmpdir(), "pxce path "));
  const link = path.join(dir, "Creative Engine");
  await symlink(ROOT, link);
  let out = "";
  try { out = execFileSync(process.execPath, [path.join(link, "scripts", "render-library.mjs"), "--list"], { encoding: "utf8" }); }
  catch (e) { out = String(e.stdout ?? e.message); }
  await rm(dir, { recursive: true, force: true });
  r.ok(["M12", "M13", "M15"].every((id) => out.includes(`PrivexLabs_Anim_${id}_`)), "render-library runs from a path with a space in it", out.trim().slice(0, 120) || "(no output)");
}

/* --------------------------------------------------------- the motion loops */
const loops = files.filter((f) => f.endsWith(".webm"));
// Loop lengths come from the motion spec itself: def('M12', name, category, dur, …).
const motionSrc = await readFile(path.join(SRC, "Source", "px-motion.js"), "utf8");
const DUR = Object.fromEntries([...motionSrc.matchAll(/def\('([A-Z]\d+)', '[^']*', '[^']*', ([0-9.]+)/g)].map((m) => [m[1], Number(m[2])]));
await withSite(async ({ base, page }) => {
  for (const f of loops) {
    const buf = await read(f);
    r.ok(buf.subarray(0, 4).toString("hex") === "1a45dfa3", `${path.basename(f)} is a WebM`);
    const m = await videoMeta(page, base, path.join(LIB, f));
    const id = /_(M\d+)_/.exec(f)?.[1];
    r.ok(!m.error && m.w === 1280 && m.h === 720, `${path.basename(f)} decodes at 1280×720`, JSON.stringify(m));
    r.ok(!m.error && !!id && Math.abs(m.duration - DUR[id]) < 0.15, `${path.basename(f)} lasts one ${id} loop (${DUR[id]}s)`, String(m.duration ?? m.error));
    const fr = id ? webmFramesOk(buf, DUR[id]) : { ok: false, detail: "no module id" };
    r.ok(fr.ok, `${path.basename(f)} holds every frame of the loop`, fr.detail);
  }
});

r.finish();
