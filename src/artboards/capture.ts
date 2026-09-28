"use client";

import { exportArtboardPng } from "./exportArtboard";
import { downloadBlob } from "@/export/download";

const frames = (n = 2) => new Promise<void>((r) => { const step = (k: number) => (k <= 0 ? r() : requestAnimationFrame(() => step(k - 1))); step(n); });

/**
 * Capture one or many artboard nodes as PNGs. The caller freezes motion first (so every
 * MotionLayer draws its midpoint frame at full resolution); this waits for that paint.
 */
export async function captureOne(node: HTMLElement, name: string) {
  await frames(3);
  downloadBlob(await exportArtboardPng(node), name);
}

export async function captureZip(items: { node: HTMLElement; name: string }[], zipName: string, onProgress?: (done: number, total: number) => void) {
  await frames(3);
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  let i = 0;
  for (const it of items) {
    onProgress?.(i, items.length);
    zip.file(it.name, await exportArtboardPng(it.node));
    i++;
  }
  onProgress?.(items.length, items.length);
  downloadBlob(await zip.generateAsync({ type: "blob", compression: "STORE" }), zipName);
}
