#!/usr/bin/env node
/**
 * Every exporter produces a real, correct file through the browser's own download path:
 * the /render harness calls the same functions the buttons do, and the file is captured
 * with Page.setDownloadBehavior and checked byte by byte (magic, size, duration).
 */
import { readFile } from "node:fs/promises";
import { reporter } from "./lib-chrome.mjs";
import { grab } from "./lib-download.mjs";
import { listLibrary, pngSize, videoMeta, webmFramesOk, withSite, zipNames } from "./lib-verify.mjs";

const r = reporter("verify-export");
const near = (a, b, tol) => Math.abs(a - b) <= tol;
/** L03's loop length, read from the vendored motion spec rather than restated here. */
const L03_DUR = Number(/def\('L03', '[^']*', '[^']*', ([0-9.]+)/.exec(await readFile(new URL("../design-source/PrivexLabs/Source/px-motion.js", import.meta.url), "utf8"))?.[1]);

await withSite(async ({ base, page }) => {
  /** Run one harness job; returns { file, name, size, buf } or null, and records failures. */
  const job = async (label, qs, timeoutMs = 120000) => {
    const d = await grab(page, () => page.goto(`${base}/render/?${qs}`, { waitMs: 50 }), { timeoutMs });
    const status = await page.eval("JSON.stringify(window.__pxCreative?.status ?? null)").catch(() => "null");
    if (!r.ok(!!d, `${label}: a file downloads`, `status ${status}; ${page.console.map((m) => m.text).join(" | ").slice(0, 300)}`)) return null;
    r.ok(/"done"/.test(status), `${label}: the job reports done`, status);
    return { ...d, buf: await readFile(d.file) };
  };
  const isWebm = (b) => b.subarray(0, 4).toString("hex") === "1a45dfa3";

  /* --------------------------------------------------------- motion modules */
  let f = await job("M13 PNG 1280×720", "kind=module&id=M13&theme=dark&w=1280&h=720&format=png");
  if (f) { const s = pngSize(f.buf); r.ok(s?.w === 1280 && s?.h === 720, "M13 PNG is 1280×720", JSON.stringify(s)); }
  f = await job("L03 WebM 640×360", "kind=module&id=L03&theme=light&w=640&h=360&format=webm");
  if (f) {
    r.ok(isWebm(f.buf), "L03 WebM starts with the EBML header");
    r.ok(/^PrivexLabs_/.test(f.name) && f.name.endsWith(".webm"), "L03 WebM follows the naming convention", f.name);
    const m = await videoMeta(page, base, f.file);
    r.ok(!m.error && m.w === 640 && m.h === 360, "L03 WebM decodes at 640×360", JSON.stringify(m));
    r.ok(!m.error && near(m.duration, L03_DUR, 0.1), `L03 WebM lasts one loop (${L03_DUR}s)`, String(m.duration ?? m.error));
    const fr = webmFramesOk(f.buf, L03_DUR); r.ok(fr.ok, "L03 WebM holds every frame of the loop", fr.detail);
  }

  /* ----------------------------------------------------------- Template Studio */
  f = await job("Studio PNG ×2", "kind=template&tpl=statistic&theme=dark&format=png&scale=2");
  if (f) { const s = pngSize(f.buf); r.ok(s?.w === 2160 && s?.h === 2160, "TPL-01 at 2× is 2160×2160", JSON.stringify(s)); }
  f = await job("Studio JPG", "kind=template&tpl=cover&theme=light&format=jpg&scale=1");
  if (f) r.ok(f.buf[0] === 0xff && f.buf[1] === 0xd8, "the Studio JPG is a JPEG", f.buf.subarray(0, 2).toString("hex"));
  f = await job("Studio PDF", "kind=template&tpl=cover&theme=dark&format=pdf&scale=1");
  if (f) r.ok(f.buf.subarray(0, 5).toString() === "%PDF-", "the Studio PDF starts %PDF-", f.buf.subarray(0, 8).toString());
  f = await job("Studio WebM with a visual", "kind=template&tpl=statistic&theme=viridian&vis=M13&format=webm&scale=0.5");
  if (f) {
    r.ok(isWebm(f.buf), "the Studio WebM starts with the EBML header");
    const m = await videoMeta(page, base, f.file);
    r.ok(!m.error && near(m.duration, 8, 0.15), "the Studio WebM lasts one M13 loop (8s)", JSON.stringify(m));
    const fr = webmFramesOk(f.buf, 8); r.ok(fr.ok, "the Studio WebM holds all 240 frames", fr.detail);
  }

  /* ------------------------------------------------------------- artboards */
  for (const [key, w, h] of [["TPL-05", 1080, 1920], ["TPL-07", 1200, 627], ["CMP-02-HERO", 1920, 1080], ["CMP-03-ST", 1080, 1920]]) {
    f = await job(`${key} PNG`, `kind=artboard&key=${key}`);
    if (f) { const s = pngSize(f.buf); r.ok(s?.w === w && s?.h === h, `${key} exports at ${w}×${h}`, `${JSON.stringify(s)} ${f.name}`); }
  }

  // Safe-zone guides are editor-only: switch them on and export through the page's own button path.
  await page.goto(`${base}/templates/tpl-05/`, { waitMs: 1500 });
  await page.eval(`[...document.querySelectorAll('button')].find((b) => /Safe zones/.test(b.textContent))?.click(), true`);
  await new Promise((res) => setTimeout(res, 400));
  r.ok(await page.eval(`!!document.querySelector('[data-export-exclude="1"]')`), "TPL-05 shows its safe zones in the editor");
  const safe = await grab(page, () => page.eval("window.__pxCreative.exportArtboard({ key: 'TPL-05', format: 'png' }).then(() => true)"));
  if (r.ok(!!safe, "TPL-05 exports with safe zones on")) {
    const sharp = (await import("sharp")).default;
    const { data, info } = await sharp(await readFile(safe.file)).raw().toBuffer({ resolveWithObject: true });
    const px = (x, y) => { const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
    const [rr, gg, bb] = px(1000, 120);
    r.ok(Math.abs(rr - 0x0e) < 12 && Math.abs(gg - 0x5a) < 12 && Math.abs(bb - 0x4a) < 12, "the safe-zone overlay never ships (top band is plain viridian)", `rgb(${rr},${gg},${bb})`);
  }

  /* ------------------------------------------------------------------ film */
  const a = await job("film PNG t=12", "kind=film&out=png&format=16:9&t=12");
  const b = await job("film PNG t=12 again", "kind=film&out=png&format=16:9&t=12");
  if (a && b) {
    const s = pngSize(a.buf);
    r.ok(s?.w === 1920 && s?.h === 1080, "the film still is 1920×1080", JSON.stringify(s));
    r.ok(a.buf.equals(b.buf), "the film is deterministic: the same T renders the same frame");
  }
  f = await job("film WebM 2s half size", "kind=film&out=webm&format=9:16&seconds=2&scale=0.5", 180000);
  if (f) {
    r.ok(isWebm(f.buf), "the film WebM starts with the EBML header");
    const m = await videoMeta(page, base, f.file);
    r.ok(!m.error && m.w === 540 && m.h === 960, "the vertical film renders at 540×960", JSON.stringify(m));
    r.ok(!m.error && near(m.duration, 2, 0.1), "the 2s film render lasts 2s", String(m.duration ?? m.error));
    const fr = webmFramesOk(f.buf, 2); r.ok(fr.ok, "the 2s film render holds 60 frames", fr.detail);
  }
  f = await job("film 15s cut, first second", "kind=film&out=webm&format=1:1&cut=15s&seconds=1&scale=0.5", 120000);
  if (f) {
    r.ok(isWebm(f.buf) && /_15s_1x1_540x540/.test(f.name), "the 15s cut renders and is named as the cut", f.name);
    const fr = webmFramesOk(f.buf, 1); r.ok(fr.ok, "the 15s cut's first second holds 30 frames", fr.detail);
  }

  /* ------------------------------------------- serif fonts reach the export */
  // TPL-02 and TPL-07 have no motion layer, so a correct export matches the published PNG almost
  // pixel for pixel. Their quotes are Newsreader; a missing face falls back to Georgia.
  {
    const sharp = (await import("sharp")).default;
    for (const [key, file] of [["TPL-02", "Social/PrivexLabs_Social_TPL-02_Quote_1080x1350.png"], ["TPL-07", "Social/PrivexLabs_Social_TPL-07_CaseStudy_1200x627.png"]]) {
      const ours = await job(`${key} PNG (fonts)`, `kind=artboard&key=${key}`);
      if (!ours) continue;
      const raw = async (buf) => (await sharp(buf).removeAlpha().raw().toBuffer());
      const [x, y] = [await raw(ours.buf), await raw(await readFile(new URL(`../design-source/PrivexLabs/${file}`, import.meta.url)))];
      let diff = 0; for (let i = 0; i < x.length; i++) diff += Math.abs(x[i] - y[i]);
      const mean = diff / x.length;
      r.ok(x.length === y.length && mean < 1.5, `${key} matches the published PNG, serif quote included`, `mean channel difference ${mean.toFixed(2)}`);
    }
  }

  /* -------------------------------------- cancel and leaving never download */
  const clickText = (re) => page.eval(`(() => { const b = [...document.querySelectorAll('button, a')].find((e) => ${re}.test(e.textContent)); if (!b) return false; b.click(); return true; })()`);
  await page.goto(`${base}/animation-library/`, { waitMs: 1500 });
  const libCancel = await grab(page, async () => {
    await clickText(/WebM loop/); await new Promise((res) => setTimeout(res, 500)); await clickText(/^Cancel$/);
  }, { timeoutMs: 6000 });
  r.ok(!libCancel, "cancelling an Animation Library WebM downloads nothing", libCancel?.name ?? "");
  await page.goto(`${base}/?tpl=statistic&vis=M13`, { waitMs: 2000 });
  await clickText(/^WEBM$/);
  const studioCancel = await grab(page, async () => {
    await clickText(/Download WEBM/); await new Promise((res) => setTimeout(res, 500)); await clickText(/^Cancel$/);
  }, { timeoutMs: 6000 });
  r.ok(!studioCancel, "cancelling a Studio WebM downloads nothing", studioCancel?.name ?? "");
  await clickText(/^MP4$/);
  let live = "";
  const mp4Cancel = await grab(page, async () => {
    await clickText(/Download MP4/); await new Promise((res) => setTimeout(res, 700));
    live = await page.eval(`document.querySelector('[data-progress-live]')?.textContent ?? ''`);
    await clickText(/^Cancel$/);
  }, { timeoutMs: 12000 });
  r.ok(!mp4Cancel, "cancelling a Studio MP4 recording downloads nothing", mp4Cancel?.name ?? "");
  r.ok(/^(Recording|Encoding|Rendering)?[^%]*\b\d*0%$/.test(live.trim()), "screen readers hear progress in 10% steps, not every frame", JSON.stringify(live));
  await page.goto(`${base}/brand-story/`, { waitMs: 1500 });
  await page.eval("localStorage.clear(), true");
  const left = await grab(page, async () => {
    await clickText(/^960×540$/); await clickText(/↓ WebM/); await new Promise((res) => setTimeout(res, 2000));
    await page.eval(`[...document.querySelectorAll('.ce-header__nav a')].find((a) => /Templates/i.test(a.textContent)).click(), true`);
    await new Promise((res) => setTimeout(res, 1500));
    r.ok(await page.eval(`location.pathname === '/templates/' && !document.querySelector('body > [aria-hidden="true"] svg[data-film-frame]')`), "leaving the film page stops its render (the hidden frame is gone)");
  }, { timeoutMs: 30000 });
  r.ok(!left, "a render abandoned by navigating away downloads nothing", left?.name ?? "");

  /* --------------------------------------------------------- library zip */
  await page.goto(`${base}/assets/`, { waitMs: 1200 });
  const z = await grab(page, () => page.eval(`[...document.querySelectorAll('button')].find((b) => /Download everything/.test(b.textContent)).click(), true`), { timeoutMs: 120000 });
  if (r.ok(!!z, "the asset library zip downloads")) {
    const buf = await readFile(z.file);
    const onDisk = (await listLibrary()).length;
    r.ok(buf.subarray(0, 2).toString() === "PK", "the library zip is a ZIP");
    const inZip = (zipNames(buf) ?? []).filter((n) => !n.endsWith("/")).map((n) => n.replace(/^PrivexLabs\//, "")).sort();
    const lib = await listLibrary();
    r.ok(inZip.length === onDisk && inZip.every((n, i) => n === lib[i]), "the zip holds exactly the library's files under PrivexLabs/", `${inZip.length} files in the zip, ${onDisk} in the library`);
  }
});

r.finish();
