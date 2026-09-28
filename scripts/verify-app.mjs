#!/usr/bin/env node
/**
 * The site works standalone: every route renders, draws, stays on this machine and keeps
 * what the reader edits. Runs against the static build in out/.
 */
import { reporter } from "./lib-chrome.mjs";
import { CANVAS_PROBE, externalRequests, listLibrary, withSite } from "./lib-verify.mjs";

const r = reporter("verify-app");
const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const SOCIAL_DIMS = { "TPL-01": [1080, 1080], "TPL-02": [1080, 1350], "TPL-03": [1080, 1350], "TPL-04": [1080, 1080], "TPL-05": [1080, 1920], "TPL-06": [1600, 900], "TPL-07": [1200, 627], "TPL-08": [1280, 720], "TPL-09": [1920, 1080] };
const CAMPAIGN_DIMS = { HERO: [1920, 1080], LI: [1200, 627], SQ: [1080, 1080], PT: [1080, 1350], ST: [1080, 1920], END: [1080, 1080] };

/** Route → minimum canvases it must draw. Every route must also render an h1 and log nothing. */
const ROUTES = {
  "/": 14, "/animation-library/": 25, "/brand-story/": 0, "/assets/": 0,
  // Six of the nine social templates and five of the six campaign formats carry a motion
  // visual (the source canvases have 6 and 5 data-pm elements respectively).
  "/templates/": 6, "/campaigns/": 3,
  "/campaigns/already-inside/": 5, "/campaigns/inside-the-boundary/": 5, "/campaigns/less-manual/": 5,
  ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`/templates/tpl-0${i + 1}/`, 0])),
};

await withSite(async ({ base, page }) => {
  const external = new Set();
  for (const [route, minCanvases] of Object.entries(ROUTES)) {
    page.requests.length = 0;
    await page.goto(base + route, { waitMs: 400 });
    const ready = await page.waitFor("document.readyState === 'complete' && !!document.querySelector('h1')", { timeoutMs: 15000 });
    await page.eval("document.fonts.ready.then(() => true)");
    await wait(700);
    r.ok(ready, `${route} renders an h1`);
    const errs = page.console.filter((m) => m.type !== "warning");
    r.ok(errs.length === 0, `${route} logs no errors`, errs.map((m) => m.text).join(" | ").slice(0, 300));
    r.ok(await page.eval(`document.fonts.check('16px Archivo') && document.fonts.check('500 16px "IBM Plex Mono"')`), `${route} has Archivo and IBM Plex Mono loaded`);
    if (minCanvases) {
      const c = await page.eval(CANVAS_PROBE);
      r.ok(c.checked >= minCanvases, `${route} draws at least ${minCanvases} canvases`, `${c.checked} of ${c.total}`);
      r.ok(c.blank === 0, `${route} has no blank canvas`, `${c.blank} blank: ${c.blanks.join(", ")}`);
    }
    externalRequests(page.requests).forEach((u) => external.add(`${route} → ${u}`));
  }
  r.ok(external.size === 0, "no request leaves localhost (fonts and scripts are self-hosted)", [...external].slice(0, 4).join(" | "));

  /* ---------------------------------------------------------------- hub */
  await page.goto(`${base}/`, { waitMs: 800 });
  const anchors = await page.eval(`['studio','standard','story','motion','visual','metaphors','sound','platforms','guide','production','manifest','files'].filter((id) => !document.getElementById(id))`);
  r.ok(anchors.length === 0, "the hub has all 12 section anchors", anchors.join(", "));
  const tocBroken = await page.eval(`[...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter((id) => id && !document.getElementById(id))`);
  r.ok(tocBroken.length === 0, "every in-page link on the hub resolves", tocBroken.join(", "));

  /* ------------------------------------------------------ internal links */
  const links = new Set();
  for (const route of ["/", "/assets/", "/campaigns/", "/templates/"]) {
    await page.goto(base + route, { waitMs: 600 });
    (await page.eval(`[...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))`))
      .filter((h) => h.startsWith("/")).forEach((h) => links.add(h.split("#")[0].split("?")[0] || "/"));
  }
  const bad = await page.eval(`Promise.all(${JSON.stringify([...links])}.map((h) => fetch(h, { method: 'HEAD' }).then((res) => res.ok ? null : h + ' ' + res.status)))`, { timeoutMs: 60000 });
  r.ok(bad.filter(Boolean).length === 0, `all ${links.size} internal links resolve`, bad.filter(Boolean).slice(0, 5).join(" | "));
  const nf = await page.eval(`fetch('/definitely-not-a-page/').then((res) => res.status)`);
  r.ok(nf === 404, "an unknown route answers 404", String(nf));

  /* -------------------------------------------------- artboards, true size */
  await page.goto(`${base}/templates/`, { waitMs: 1200 });
  const social = await page.eval(`Object.fromEntries([...document.querySelectorAll('[data-art^="TPL-"]')].map((n) => [n.dataset.art, [n.offsetWidth, n.offsetHeight]]))`);
  for (const [code, [w, h]] of Object.entries(SOCIAL_DIMS)) r.ok(social[code]?.[0] === w && social[code]?.[1] === h, `${code} artboard is ${w}×${h}`, JSON.stringify(social[code]));
  await page.goto(`${base}/campaigns/already-inside/`, { waitMs: 1200 });
  const camp = await page.eval(`Object.fromEntries([...document.querySelectorAll('[data-art^="CMP-01-"]')].map((n) => [n.dataset.art.slice(7), [n.offsetWidth, n.offsetHeight]]))`);
  for (const [k, [w, h]] of Object.entries(CAMPAIGN_DIMS)) r.ok(camp[k]?.[0] === w && camp[k]?.[1] === h, `CMP-01 ${k} artboard is ${w}×${h}`, JSON.stringify(camp[k]));

  /* ----------------------------------------- studio: URL selection + persistence */
  await page.goto(`${base}/?tpl=cover`, { waitMs: 1500 });
  const sel = await page.eval(`document.querySelector('[data-studio-root] .ce-chip[aria-pressed="true"] .ce-chip__code')?.textContent`);
  r.ok(sel === "TPL-09", "?tpl=cover selects TPL-09 in the Studio", String(sel));
  const typed = "Verify: kept after reload";
  await page.eval(`(() => { const ta = document.querySelector('[data-studio-root] textarea');
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, ${JSON.stringify(typed)});
    ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await wait(800);
  await page.goto(`${base}/?tpl=cover`, { waitMs: 1500 });
  const kept = await page.eval(`document.querySelector('[data-studio-root] textarea')?.value`);
  r.ok(kept === typed, "a Studio edit survives a reload", String(kept));
  await page.eval("localStorage.clear(), true");

  /* ------------------------------- crafted URLs and corrupt storage never crash */
  const survives = async (label, url, prep) => {
    await page.goto(`${base}/404.html`, { waitMs: 200 });
    await page.eval("localStorage.clear(), true");
    if (prep) await page.eval(prep);
    await page.goto(base + url, { waitMs: 1500 });
    const ok = await page.waitFor("!!document.querySelector('main h1')", { timeoutMs: 8000 });
    const ex = page.console.filter((m) => m.type === "exception" || /Uncaught|TypeError/.test(m.text));
    r.ok(ok && ex.length === 0, `${label} still renders the page`, ex.map((m) => m.text).join(" | ").slice(0, 200));
  };
  await survives("?tpl=constructor", "/?tpl=constructor");
  await survives("?tpl=__proto__", "/?tpl=__proto__");
  await survives("?vis=constructor", "/?tpl=statistic&vis=constructor");
  await survives("?m=constructor", "/animation-library/?m=constructor");
  await survives("stored artboard edits of null", "/templates/", `localStorage.setItem('pxl-artboards-v1', 'null'), true`);
  await survives("stored artboard edits of the wrong shape", "/templates/tpl-02/", `localStorage.setItem('pxl-artboards-v1', JSON.stringify({ 'TPL-02': 'x', 'TPL-01': [1] })), true`);
  await survives("a corrupt Studio state", "/", `localStorage.setItem('pxl-studio-v1', JSON.stringify({ tpl: 'constructor', theme: '../../x', vis: 5, fields: { statistic: 'x' }, motion: 'no' })), true`);
  r.ok(await page.eval(`document.querySelector('[data-studio-root] [aria-label="Template theme"] [aria-pressed="true"]')?.textContent?.toLowerCase() === 'dark'`), "an invalid stored theme falls back to dark");
  await page.eval("localStorage.clear(), true");

  /* ------------------------------------------- a share link keeps your other edits */
  {
    const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    await page.goto(`${base}/404.html`, { waitMs: 200 });
    await page.eval(`localStorage.setItem('pxl-studio-v1', JSON.stringify({ tpl: 'statistic', theme: 'dark', vis: {}, fields: { cover: { label: 'MY OWN COVER LABEL' } }, motion: true })), true`);
    const shared = enc({ tpl: "statistic", theme: "light", vis: { statistic: "M13" }, fields: { statistic: { label: "SHARED STAT LABEL" }, cover: { label: "SENDER COVER LABEL" } }, motion: true });
    await page.goto(`${base}/?s=${shared}`, { waitMs: 1800 });
    r.ok(await page.eval(`document.querySelector('[data-studio-root] textarea')?.value`) === "SHARED STAT LABEL", "a share link opens the shared template's text");
    await page.eval(`[...document.querySelectorAll('[data-studio-root] .ce-chip')].find((b) => /TPL-09/.test(b.textContent)).click(), true`);
    await wait(500);
    const mine = await page.eval(`document.querySelector('[data-studio-root] textarea')?.value`);
    r.ok(mine === "MY OWN COVER LABEL", "a share link leaves your edits to other templates alone", String(mine));
    await page.eval("localStorage.clear(), true");
  }

  /* -------------------------------------------------- themes and first paint */
  const lum = (rgb) => { const [r0, g0, b0] = (rgb.match(/\d+/g) ?? []).map(Number); return 0.2126 * r0 + 0.7152 * g0 + 0.0722 * b0; };
  await page.eval("localStorage.clear(), true");
  await page.goto(`${base}/templates/tpl-06/`, { waitMs: 1500 });
  await page.eval(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Light').click(), true`);
  await wait(400);
  const artBg = await page.eval(`getComputedStyle(document.querySelector('[data-art="TPL-06"]')).backgroundColor`);
  r.ok(lum(artBg) > 180, "a light artboard renders light inside the dark page", artBg);

  // With the app's scripts blocked, what shows is the static HTML: the saved theme must already apply.
  await page.goto(`${base}/404.html`, { waitMs: 200 });
  await page.eval("localStorage.setItem('pxl-ui-theme', 'light'), true");
  await page.send("Network.setBlockedURLs", { urls: ["*/_next/static/chunks/*.js"] });
  await page.goto(`${base}/templates/tpl-01/`, { waitMs: 1200 });
  const firstPaint = await page.eval(`getComputedStyle(document.querySelector('.ce-shell')).backgroundColor`);
  r.ok(lum(firstPaint) > 180, "a light-mode reader gets a light first paint (no dark flash)", firstPaint);
  r.ok(await page.eval(`getComputedStyle(document.querySelector('[data-artboard-node]')).visibility`) === "hidden", "an artboard stays hidden until it is measured (no size jump)");
  await page.send("Network.setBlockedURLs", { urls: [] });
  await page.goto(`${base}/templates/`, { waitMs: 1500 });
  r.ok(await page.eval(`document.querySelector('[data-art="TPL-01"]')?.dataset.theme`) === "light", "the templates index follows a light page");
  r.ok(await page.eval(`getComputedStyle(document.querySelector('[data-artboard-node]')).visibility`) === "visible", "a measured artboard is shown");
  await page.eval("localStorage.clear(), true");

  /* ------------------------------------------------------ reduced motion */
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await page.goto(`${base}/?tpl=statistic&vis=M13`, { waitMs: 1800 });
  const hash = `(() => { const c = document.querySelector('[data-studio-root] canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) >>> 0; return h; })()`;
  // On screen, or the preview is still for a different reason (it only animates while visible).
  await page.eval("document.querySelector('[data-studio-root] canvas').scrollIntoView({ block: 'center' }), true");
  await wait(600);
  const h1 = await page.eval(hash); await wait(700); const h2 = await page.eval(hash);
  r.ok(h1 === h2, "the Studio preview holds still under reduced motion");
  await page.send("Emulation.setEmulatedMedia", { features: [] });

  /* ------------------------------------------------------ no video encoder */
  const { identifier: noEnc } = await page.send("Page.addScriptToEvaluateOnNewDocument", { source: "delete window.VideoEncoder; delete window.VideoFrame;" });
  await page.goto(`${base}/`, { waitMs: 1500 });
  r.ok(await page.eval(`[...document.querySelectorAll('button[aria-label$=" as WEBM"]')].every((b) => b.disabled)`), "without a video encoder the hub's WebM buttons are disabled");
  await page.goto(`${base}/brand-story/`, { waitMs: 1500 });
  const msg = await page.eval(`[...document.querySelectorAll('.ce-danger')].map((e) => e.textContent).join(' ')`);
  r.ok(/no video encoder/i.test(msg) && !/smaller size/i.test(msg), "without a video encoder the film says so, not 'pick the smaller size'", msg);
  await page.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: noEnc });

  /* ----------------------------------------- the render harness needs a driver */
  const { identifier: human } = await page.send("Page.addScriptToEvaluateOnNewDocument", { source: "Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });" });
  await page.goto(`${base}/render/?kind=module&id=M13&format=png&w=320&h=180`, { waitMs: 2500 });
  r.ok(await page.eval(`(window.__pxCreative?.status?.state ?? 'idle') === 'idle' && !!document.querySelector('[data-render-run]')`), "opened by a person, /render/ waits for a click instead of exporting");
  await page.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: human });

  /* --------------------------------------------------------------- film */
  await page.goto(`${base}/brand-story/`, { waitMs: 800 });
  const t1 = Number(await page.eval(`document.querySelector('.ce-range').value`));
  await wait(1200);
  const t2 = Number(await page.eval(`document.querySelector('.ce-range').value`));
  r.ok(t2 > t1, "the brand film plays (the playhead advances)", `${t1} → ${t2}`);
  r.ok(await page.eval(`(() => { const s = document.querySelector('svg[data-film-frame]'); return s.getAttribute('width') === '1920' && s.getAttribute('height') === '1080'; })()`), "the film frame is 1920×1080 at 16:9");
  r.ok(await page.eval(`!document.querySelector('.ce-film-stage ~ * button.ce-btn--primary[aria-pressed], button[data-film-play][aria-pressed]')`) && await page.eval(`!!document.querySelector('button[data-film-play]')`), "the play button is a plain button (no aria-pressed on a changing label)");
  await page.eval(`(() => { const b = document.querySelector('button[data-film-play]') ?? [...document.querySelectorAll('button')].find((x) => /Pause/.test(x.textContent)); if (b && /Pause/.test(b.textContent)) b.click(); return true; })()`);
  await page.eval(`(() => { const r = document.querySelector('.ce-range'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, '7.3'); r.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await wait(400);
  const key = async (shift) => { for (const type of ["rawKeyDown", "keyUp"]) await page.send("Input.dispatchKeyEvent", { type, code: "ArrowRight", key: "ArrowRight", windowsVirtualKeyCode: 39, modifiers: shift ? 8 : 0 }); };
  await page.eval("document.querySelector('.ce-range').focus(), true");
  await key(false); await wait(100);
  const a1 = Number(await page.eval(`document.querySelector('.ce-range').value`));
  await key(true); await wait(100);
  const a2 = Number(await page.eval(`document.querySelector('.ce-range').value`));
  r.ok(Math.abs(a1 - 7.4) < 0.001 && Math.abs(a2 - 8.4) < 0.001, "on the scrub bar → steps 0.1s and shift+→ steps 1s", `${a1}, ${a2}`);
  r.ok(/^8 seconds of 34/.test(await page.eval(`document.querySelector('.ce-range').getAttribute('aria-valuetext')`)), "the scrub bar speaks whole seconds");
  // Reload under reduced motion, where the film opens paused, so the restored playhead holds still.
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await page.goto(`${base}/brand-story/`, { waitMs: 1200 });
  const kept2 = Number(await page.eval(`document.querySelector('.ce-range').value`));
  await page.send("Emulation.setEmulatedMedia", { features: [] });
  r.ok(Math.abs(kept2 - 8.4) < 0.05, "a playhead set while paused survives a reload", String(kept2));
  await page.goto(`${base}/brand-story/?format=9:16&cut=15s`, { waitMs: 1200 });
  r.ok(await page.eval(`document.querySelector('svg[data-film-frame]')?.dataset.filmFrame === '9:16'`), "?format=9:16 switches the film to vertical");
  r.ok(await page.eval(`document.querySelector('.ce-range').max === '15'`), "?cut=15s loads the 15-second cut");
  await page.eval("localStorage.clear(), true");

  /* ------------------------------------------------------------- assets */
  await page.goto(`${base}/assets/`, { waitMs: 1000 });
  r.ok(await page.eval(`document.querySelectorAll('#assets-manifest ~ * .ce-card, .ce-grid .ce-card').length`) === 29, "the asset page lists all 29 manifest rows");
  const files = await page.eval(`[...new Set([...document.querySelectorAll('a[href^="/PrivexLabs/"], audio[src], video[src], img[src^="/PrivexLabs/"]')].map((e) => e.getAttribute('href') || e.getAttribute('src')))]`);
  const missing = await page.eval(`Promise.all(${JSON.stringify(files)}.map((h) => fetch(h, { method: 'HEAD' }).then((res) => res.ok ? null : h)))`, { timeoutMs: 60000 });
  const onDisk = (await listLibrary()).length;
  r.ok(files.length === onDisk, "the asset page links every file in the library", `${files.length} linked, ${onDisk} in out/PrivexLabs`);
  r.ok(missing.filter(Boolean).length === 0, `every linked library file resolves (${files.length})`, missing.filter(Boolean).slice(0, 4).join(" | "));
});

r.finish();
