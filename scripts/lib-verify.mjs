/**
 * Shared pieces of the verification suite: one site + browser per script, file-format
 * readers (PNG size, WebM duration, ZIP entry count) and the canvas "has pixels" probe.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, openPage } from "./lib-chrome.mjs";
import { serve } from "./lib-serve.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Serve out/ and open one headless page; `fn` gets { base, page, chrome }. Always tears down. */
export async function withSite(fn, { width = 1440, height = 900 } = {}) {
  if (!(await stat(path.join(ROOT, "out", "index.html")).catch(() => null))) {
    console.error("No build in out/. Run `npm run build` (or `npm run build:all`) first.");
    process.exit(1);
  }
  const site = await serve();
  const chrome = await launch({ width, height });
  const page = await openPage(chrome.wsUrl);
  try { return await fn({ base: site.base, page, chrome }); }
  finally { page.close(); await chrome.close(); await site.close(); }
}

/** Width × height from a PNG's IHDR chunk. */
export function pngSize(buf) {
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

/** Entry names from a ZIP's central directory (folders end in "/"). */
export function zipNames(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return null;
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const names = [];
  for (let n = 0; n < count && buf.readUInt32LE(off) === 0x02014b50; n++) {
    const len = buf.readUInt16LE(off + 28), extra = buf.readUInt16LE(off + 30), comment = buf.readUInt16LE(off + 32);
    names.push(buf.toString("utf8", off + 46, off + 46 + len));
    off += 46 + len + extra + comment;
  }
  return names;
}

/** RIFF/WAVE header: channels, sample rate and duration in seconds. */
export function wavInfo(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") return null;
  let off = 12, fmt = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4), size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") fmt = { ch: buf.readUInt16LE(off + 10), rate: buf.readUInt32LE(off + 12), bytesPerSec: buf.readUInt32LE(off + 16) };
    if (id === "data" && fmt) return { ...fmt, seconds: size / fmt.bytesPerSec };
    off += 8 + size + (size % 2);
  }
  return null;
}

/**
 * A video file's duration and size as the browser decodes it. WebMs written without a
 * duration header report Infinity until the element seeks to the end, so this seeks.
 */
export async function videoMeta(page, base, file) {
  const buf = await readFile(file);
  await page.goto(`${base}/404.html`, { waitMs: 150 });
  return page.eval(`new Promise((res) => {
    const bin = atob(${JSON.stringify(buf.toString("base64"))}); const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const v = document.createElement('video'); v.muted = true; v.preload = 'metadata';
    const done = () => res({ duration: v.duration, w: v.videoWidth, h: v.videoHeight });
    v.onloadedmetadata = () => { if (v.duration === Infinity) { v.ontimeupdate = () => { v.ontimeupdate = null; done(); }; v.currentTime = 1e7; } else done(); };
    v.onerror = () => res({ error: v.error ? v.error.message || String(v.error.code) : 'decode error' });
    v.src = URL.createObjectURL(new Blob([u8], { type: 'video/webm' }));
    setTimeout(() => res({ error: 'timeout' }), 15000);
  })`, { timeoutMs: 20000 });
}

/** How many canvases on the page have no painted pixel at all. */
export const CANVAS_PROBE = `(() => {
  const cs = [...document.querySelectorAll('canvas')]; let blank = 0, checked = 0; const blanks = [];
  for (const c of cs) {
    if (!c.width || !c.height) continue;
    const ctx = c.getContext('2d'); if (!ctx) continue; checked++;
    const d = ctx.getImageData(0, 0, c.width, c.height).data; let any = false;
    for (let i = 3; i < d.length; i += 4 * 5) if (d[i] > 0) { any = true; break; }
    if (!any) { blank++; blanks.push(c.getAttribute('aria-label') || c.dataset.pm || c.className || 'canvas'); }
  }
  return { total: cs.length, checked, blank, blanks: blanks.slice(0, 5) };
})()`;

/** Requests that left the machine (the site must be fully self-hosted). */
export const externalRequests = (urls) => urls.filter((u) => !/^(https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/|data:|blob:|about:|chrome)/.test(u));

/** Every file under out/PrivexLabs (the library as served), as paths relative to it. */
export async function listLibrary(dir = path.join(ROOT, "out", "PrivexLabs")) {
  const out = [];
  const walk = async (d) => {
    for (const e of await readdir(d, { withFileTypes: true })) {
      if (e.name.startsWith(".")) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) await walk(p); else out.push(path.relative(dir, p).split(path.sep).join("/"));
    }
  };
  await walk(dir);
  return out.sort();
}

/**
 * Walk a WebM's EBML and list its video blocks — an independent count of what the file holds,
 * rather than the Duration header the same encoder wrote. Returns block times in ms.
 */
export function webmBlocks(buf) {
  let i = 0;
  const vint = (keepMarker) => {
    const b = buf[i]; let len = 1, mask = 0x80;
    while (len <= 8 && !(b & mask)) { len++; mask >>= 1; }
    let v = keepMarker ? b : b & (mask - 1), allOnes = (b & (mask - 1)) === mask - 1;
    for (let k = 1; k < len; k++) { v = v * 256 + buf[i + k]; if (buf[i + k] !== 255) allOnes = false; }
    i += len; return { v, len, unknown: !keepMarker && allOnes };
  };
  const out = { blocks: 0, keys: 0, times: [], durationMs: null };
  const CONTAINERS = new Set([0x18538067, 0x1f43b675, 0x1549a966]);
  let clusterTime = 0;
  const walk = (end) => {
    while (i < end && i < buf.length) {
      const id = vint(true).v, sz = vint(false), start = i;
      const stop = sz.unknown ? end : Math.min(end, start + sz.v);
      if (CONTAINERS.has(id)) { walk(stop); i = stop; continue; }
      if (id === 0xe7) { let t = 0; for (let k = 0; k < sz.v; k++) t = t * 256 + buf[start + k]; clusterTime = t; }
      else if (id === 0x4489) out.durationMs = sz.v === 8 ? buf.readDoubleBE(start) : buf.readFloatBE(start);
      else if (id === 0xa3) {
        i = start; vint(false);                     // track number
        const rel = buf.readInt16BE(i), flags = buf[i + 2];
        out.blocks++; if (flags & 0x80) out.keys++; out.times.push(clusterTime + rel);
      }
      i = stop;
    }
  };
  walk(buf.length);
  return out;
}

/** The file holds exactly seconds×fps frames, in time order, one frame apart. */
export function webmFramesOk(buf, seconds, fps = 30) {
  const b = webmBlocks(buf), want = Math.round(seconds * fps);
  const ordered = b.times.every((t, k) => k === 0 || t > b.times[k - 1]);
  const lastOk = b.times.length > 0 && Math.abs(b.times[b.times.length - 1] - Math.round(((want - 1) * 1000) / fps)) <= 1;
  return { ok: b.blocks === want && ordered && lastOk && b.keys >= 1, detail: `${b.blocks}/${want} frames, ${b.keys} keyframes, last at ${b.times.at(-1)} ms, ordered ${ordered}` };
}
