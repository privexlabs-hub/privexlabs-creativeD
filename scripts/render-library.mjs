#!/usr/bin/env node
/**
 * Render the library files that only a browser can make, through the site's own exporters.
 *
 * The design project shipped three motion loops in Animation-Library/ (M12, M13, M15 at
 * 1280×720), but its read API truncates files over 256 KiB, so they are rendered here from
 * px-motion.js instead: headless Chrome loads the built site's /render harness, which calls
 * the Animation Library's own WebM exporter, and the download is captured and filed under the
 * project's names. Every other library file is either copied from the project or generated
 * by scripts/build-kit.mjs.
 *
 * Needs a build in out/ first; `npm run build:all` runs kit → build → this → build, so the
 * served site lists the rendered files. Exits non-zero if any file is missing or not a WebM.
 * `--list` prints the jobs without rendering.
 */
import { realpathSync } from "node:fs";
import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, openPage, reporter } from "./lib-chrome.mjs";
import { serve } from "./lib-serve.mjs";
import { grab } from "./lib-download.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "PrivexLabs", "Animation-Library");

/** The project's Animation-Library/ contents: module, theme, size, file name. */
export const LIBRARY_LOOPS = [
  { id: "M12", theme: "dark", w: 1280, h: 720, file: "PrivexLabs_Anim_M12_ManualToAutomated_1280x720.webm" },
  { id: "M13", theme: "dark", w: 1280, h: 720, file: "PrivexLabs_Anim_M13_InsideTheBoundary_1280x720.webm" },
  { id: "M15", theme: "dark", w: 1280, h: 720, file: "PrivexLabs_Anim_M15_ConnectedSystems_1280x720.webm" },
];

async function main() {
  if (!(await stat(path.join(ROOT, "out", "render", "index.html")).catch(() => null))) {
    console.error("render-library: out/ has no build. Run `npm run build` first (or `npm run build:all`).");
    process.exit(1);
  }
  await mkdir(OUT_DIR, { recursive: true });
  const r = reporter("render-library");
  const s = await serve();
  const chrome = await launch();
  const page = await openPage(chrome.wsUrl);
  try {
    for (const j of LIBRARY_LOOPS) {
      const t0 = Date.now();
      const url = `${s.base}/render/?kind=module&id=${j.id}&theme=${j.theme}&w=${j.w}&h=${j.h}&format=webm`;
      const d = await grab(page, () => page.goto(url, { waitMs: 50 }), { timeoutMs: 180000 });
      const status = await page.eval("JSON.stringify(window.__pxCreative?.status ?? null)").catch(() => "null");
      if (!r.ok(!!d, `${j.id} downloaded`, `status ${status}; console: ${page.console.map((m) => m.text).join(" | ").slice(0, 300)}`)) continue;
      const head = (await readFile(d.file)).subarray(0, 4).toString("hex");
      if (!r.ok(head === "1a45dfa3", `${j.id} is a WebM (EBML header)`, `starts ${head}`)) continue;
      r.ok(d.size > 10_000, `${j.id} has content`, `${d.size} bytes`);
      await copyFile(d.file, path.join(OUT_DIR, j.file));
      console.log(`  ${j.file}  ${(d.size / 1024).toFixed(0)} KB  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  } finally {
    page.close(); await chrome.close(); await s.close();
  }
  if (!r.finish()) process.exit(1);
}

// Run when executed directly, whatever the path looks like (spaces, symlinks): compare real paths,
// not a hand-built file:// string, or the script can exit 0 having rendered nothing.
const isMain = (() => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (isMain) {
  if (process.argv.includes("--list")) { for (const j of LIBRARY_LOOPS) console.log(`${j.id}  ${j.theme}  ${j.w}×${j.h}  Animation-Library/${j.file}`); }
  else main().catch((e) => { console.error(e); process.exit(1); });
}
