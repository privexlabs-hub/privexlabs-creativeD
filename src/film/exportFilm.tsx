"use client";

import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { encodeWebM, type EncodeResult } from "@/export/webm-encode";
import { fontFaceCss } from "@/export/fontCss";
import { FILM_SIZE, FilmFrame, type FilmCopy, type FilmFormat } from "./BrandStory";
import { CUTS, warp, type CutId } from "./scenes";

/**
 * The film's exporter: the engine's "video export fast path" rebuilt in the browser.
 *
 * Once per render the used @font-face rules are inlined as data URLs. Then, per frame, a
 * hidden React root renders <FilmFrame T> synchronously (flushSync), the svg is serialised
 * with that <style> prepended inside the foreignObject, decoded as an image and handed to the
 * VP9 encoder. The visible player is never touched, so playback and editing carry on.
 */

/** The faces the piece draws with: Archivo 700/800 (headlines, tagline, wordmark), Plex Mono 500 (labels). */
const USED_FACES: Record<string, string[]> = { Archivo: ["700", "800"], "IBM Plex Mono": ["500"] };

let fontCss: Promise<string> | null = null;
/** Built once per session; a failure resets the cache so the next render retries. */
export function filmFontCss(): Promise<string> {
  if (!fontCss) fontCss = fontFaceCss((f) => !!USED_FACES[f.family]?.includes(f.weight)).catch((e) => { fontCss = null; throw e; });
  return fontCss;
}

/** The film's fonts, loaded in the page before the first frame is measured or serialised. */
export async function ensureFilmFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all(["800 32px Archivo", "700 32px Archivo", '500 16px "IBM Plex Mono"'].map((f) => document.fonts.load(f).catch(() => [])));
}

const xmlText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Serialise a rendered <FilmFrame> svg into a standalone SVG document with its fonts inside. */
export function serializeFrame(svg: SVGSVGElement, css: string): string {
  const s = new XMLSerializer().serializeToString(svg);
  const fo = s.indexOf("<foreignObject");
  const div = s.indexOf("<div", fo);
  const end = s.indexOf(">", div);
  if (fo < 0 || div < 0 || end < 0) throw new Error("Film frame markup is not in the exportable wrapper.");
  return `${s.slice(0, end + 1)}<style>${xmlText(css)}</style>${s.slice(end + 1)}`;
}

export async function svgImage(markup: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = "sync";
  // A data: URL, not a blob: URL — some engines taint a canvas drawn from a blob: SVG with foreignObject.
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await img.decode();
  return img;
}

/** A hidden, synchronous renderer for film frames. */
export class FilmRenderer {
  private host: HTMLDivElement;
  private root: Root;
  constructor(private format: FilmFormat, private copy: FilmCopy) {
    const host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    host.setAttribute("data-export-exclude", "1");
    Object.assign(host.style, { position: "fixed", left: "-200000px", top: "0", pointerEvents: "none", opacity: "0", contain: "strict", width: "1px", height: "1px", overflow: "hidden" });
    document.body.appendChild(host);
    this.host = host;
    this.root = createRoot(host);
  }
  /** Render frame T and return the svg element (committed synchronously). */
  render(T: number): SVGSVGElement {
    flushSync(() => this.root.render(<FilmFrame T={T} format={this.format} copy={this.copy} />));
    const svg = this.host.querySelector("svg");
    if (!svg) throw new Error("Film frame did not render.");
    return svg;
  }
  markup(T: number, css: string): string { return serializeFrame(this.render(T), css); }
  dispose() { this.root.unmount(); this.host.remove(); }
}

export function filmFileBase(format: FilmFormat, cut: CutId, W: number, H: number) {
  return `PrivexLabs_Film01_Inside${cut === "15s" ? "_15s" : ""}_${format.replace(":", "x")}_${W}x${H}`;
}

/** Even pixel dimensions for the encoder at a given scale. */
export function filmVideoSize(format: FilmFormat, scale: number): [number, number] {
  const [W, H] = FILM_SIZE[format];
  return [Math.max(2, Math.round((W * scale) / 2) * 2), Math.max(2, Math.round((H * scale) / 2) * 2)];
}

/** One frame at authored time T as a PNG at the format's full size. */
export async function renderFilmStill(format: FilmFormat, copy: FilmCopy, T: number): Promise<Blob> {
  await ensureFilmFonts();
  const css = await filmFontCss();
  const r = new FilmRenderer(format, copy);
  try {
    const img = await svgImage(r.markup(T, css));
    const [W, H] = FILM_SIZE[format];
    const cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const ctx = cv.getContext("2d");
    if (!ctx) throw new Error("No 2D canvas context.");
    ctx.drawImage(img, 0, 0, W, H);
    return await new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("PNG encoding failed"))), "image/png"));
  } finally { r.dispose(); }
}

export interface FilmRenderOptions {
  format: FilmFormat; copy: FilmCopy; cut: CutId; scale: number; fps?: number;
  /** Render only the first N seconds (the verifier's short render). */
  seconds?: number;
  signal?: AbortSignal;
  onProgress?: (p: number, frame: number, total: number, etaSeconds: number | null) => void;
}

/** Render the film (or its first `seconds`) to a VP9 WebM, frame by frame. */
export async function renderFilmWebM(o: FilmRenderOptions): Promise<EncodeResult & { W: number; H: number }> {
  await ensureFilmFonts();
  const css = await filmFontCss();
  const d = CUTS[o.cut].derived;
  const seconds = Math.min(d.total, o.seconds ?? d.total);
  const [W, H] = filmVideoSize(o.format, o.scale);
  const r = new FilmRenderer(o.format, o.copy);
  const started = performance.now();
  try {
    const res = await encodeWebM({ frame: async (_i, t) => svgImage(r.markup(warp(d, t), css)) }, W, H, {
      fps: o.fps ?? 30, seconds, bitrate: o.scale >= 1 ? 8e6 : 3e6, signal: o.signal,
      onProgress: (p, f, total) => {
        const el = (performance.now() - started) / 1000;
        o.onProgress?.(p, f, total, f >= 8 ? (el / f) * (total - f) : null);
      },
    });
    return { ...res, W, H };
  } finally { r.dispose(); }
}
