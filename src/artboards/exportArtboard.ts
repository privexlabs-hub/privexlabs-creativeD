"use client";

import { toCanvas } from "html-to-image";
import { fontFaceCss, usedFamilies } from "@/export/fontCss";

const cssByFamilies = new Map<string, Promise<string>>();
/**
 * The @font-face CSS for the families this artboard renders with, inlined once per family set.
 * Families come from computed styles (see fontCss.ts): html-to-image's own detection missed
 * `var(--font-serif)` and exported the quote templates in Georgia. A failure is not cached.
 */
function artboardFontCss(node: HTMLElement): Promise<string> {
  const fams = usedFamilies(node);
  const key = [...fams].sort().join("|");
  let p = cssByFamilies.get(key);
  if (!p) {
    p = fontFaceCss((f) => fams.has(f.family));
    p.catch(() => cssByFamilies.delete(key));
    cssByFamilies.set(key, p);
  }
  return p;
}

/**
 * Rasterise a DOM artboard at its true pixel size. Live canvases are copied via toDataURL,
 * so callers freeze motion (MotionLayer live=false) before capturing for a deterministic frame.
 */
export async function exportArtboardPng(node: HTMLElement, o: { scale?: number } = {}): Promise<Blob> {
  await (document.fonts?.ready ?? Promise.resolve());
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  const css = await artboardFontCss(node);
  const canvas = await toCanvas(node, {
    width: node.offsetWidth, height: node.offsetHeight, pixelRatio: o.scale ?? 1, cacheBust: true, fontEmbedCSS: css,
    // Guides such as TPL-05's safe zones are for the editor only and never ship.
    filter: (n) => !(n instanceof HTMLElement && n.dataset.exportExclude === "1"),
    style: { transform: "none", transformOrigin: "top left", margin: "0" },
  });
  return new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/png"));
}
