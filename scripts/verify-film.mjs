#!/usr/bin/env node
/**
 * Opt-in (slow): render the whole brand film in headless Chrome, exactly as the page's
 * "↓ WebM" button does, and check the files — the full 34s film at 1920×1080 and the 15s
 * cut at 1080×1920. Prints how long each render took. `npm run verify:film`.
 */
import { readFile } from "node:fs/promises";
import { reporter } from "./lib-chrome.mjs";
import { grab } from "./lib-download.mjs";
import { videoMeta, webmFramesOk, withSite } from "./lib-verify.mjs";

const r = reporter("verify-film");
const JOBS = [
  { label: "full film 16:9 1920×1080", qs: "format=16:9&scale=1", w: 1920, h: 1080, seconds: 34 },
  { label: "15s cut 9:16 1080×1920", qs: "format=9:16&scale=1&cut=15s", w: 1080, h: 1920, seconds: 15 },
];

await withSite(async ({ base, page }) => {
  for (const j of JOBS) {
    const t0 = Date.now();
    const d = await grab(page, () => page.goto(`${base}/render/?kind=film&out=webm&${j.qs}`, { waitMs: 50 }), { timeoutMs: 15 * 60 * 1000 });
    const took = ((Date.now() - t0) / 1000).toFixed(0);
    const status = await page.eval("JSON.stringify(window.__pxCreative?.status ?? null)").catch(() => "null");
    if (!r.ok(!!d, `${j.label}: renders`, status)) continue;
    const buf = await readFile(d.file);
    r.ok(buf.subarray(0, 4).toString("hex") === "1a45dfa3", `${j.label}: is a WebM`);
    const m = await videoMeta(page, base, d.file);
    r.ok(!m.error && m.w === j.w && m.h === j.h, `${j.label}: decodes at ${j.w}×${j.h}`, JSON.stringify(m));
    r.ok(!m.error && Math.abs(m.duration - j.seconds) <= 0.1, `${j.label}: lasts ${j.seconds}s`, String(m.duration ?? m.error));
    const fr = webmFramesOk(buf, j.seconds); r.ok(fr.ok, `${j.label}: holds all ${j.seconds * 30} frames`, fr.detail);
    console.log(`  ${d.name}  ${(d.size / 1024 / 1024).toFixed(1)} MB  rendered in ${took}s`);
  }
});

r.finish();
