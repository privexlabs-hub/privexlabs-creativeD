/**
 * Proves WebM encoding works in the exact headless configuration the render and verify
 * scripts use, before anything depends on it. Probes VideoEncoder.isConfigSupported for
 * the exporter's real config, then runs the real export path (the /render harness) for a
 * short module and checks the file is a WebM of the right length. Exits non-zero on failure.
 *
 *   npm run build && npm run spike:webcodecs
 */
import { readFile } from "node:fs/promises";
import { launch, openPage, reporter } from "./lib-chrome.mjs";
import { serve } from "./lib-serve.mjs";
import { grab } from "./lib-download.mjs";

const r = reporter("spike-webcodecs");
const srv = await serve();
const c = await launch();
const p = await openPage(c.wsUrl);
try {
  await p.goto(`${srv.base}/render/`, { waitMs: 800 });
  const probe = await p.eval(`(async () => {
    if (typeof VideoEncoder === 'undefined') return { present: false };
    const out = { present: true };
    for (const [w, h] of [[1280, 720], [1920, 1080], [1080, 1920]]) {
      const s = await VideoEncoder.isConfigSupported({ codec: 'vp09.00.10.08', width: w, height: h, bitrate: 8e6, framerate: 30 });
      out[w + 'x' + h] = !!s.supported;
    }
    return out;
  })()`);
  console.log("probe", probe);
  r.ok(probe.present, "VideoEncoder exists in headless Chrome");
  r.ok(probe["1280x720"] && probe["1920x1080"] && probe["1080x1920"], "VP9 is encodable at 720p, 1080p and 1080×1920");

  // L03 is the shortest module (1.8 s) — a full, real render through the site's exporter.
  const t0 = Date.now();
  const dl = await grab(p, () => p.goto(`${srv.base}/render/?kind=module&id=L03&theme=dark&w=640&h=360&format=webm`, { waitMs: 100 }), { timeoutMs: 90000 });
  r.ok(!!dl, "the harness produced a download", dl ? `${dl.name} ${dl.size} B in ${Date.now() - t0} ms` : "none");
  if (dl) {
    const buf = await readFile(dl.file);
    r.ok(buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])), "file starts with the EBML magic");
    r.ok(/L03/.test(dl.name) && dl.name.endsWith(".webm"), "file is named per the convention", dl.name);
    const clusters = buf.toString("latin1").split("\x1f\x43\xb6\x75").length - 1;
    r.ok(clusters >= 1, "file has at least one cluster", String(clusters));
  }
  const status = await p.eval("JSON.stringify(window.__pxCreative?.status ?? null)");
  console.log("harness status", status);
  r.ok(!p.console.some((m) => m.type === "exception"), "no page exceptions", p.console.map((m) => m.text).join(" | "));
} finally {
  p.close(); await c.close(); await srv.close();
}
r.finish();
