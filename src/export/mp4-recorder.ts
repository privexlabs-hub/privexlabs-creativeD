/**
 * Real-time MP4 capture of a canvas draw function via MediaRecorder — the design project's
 * px-export.js `mp4()`, same steps (own canvas, captureStream(30), 10 Mbps, 250 ms chunks,
 * rAF-driven draw), plus a cancel. MP4 where the browser records it, otherwise the recorder's
 * own WebM. Real-time means the tab must stay in front, and callers pause their own previews
 * while it runs so the recorder gets the frames.
 */
import type { DrawFn } from "@/motion";
import { mp4Type } from "./capability";

/** Resolves null when `signal` aborts: a cancelled recording produces no file. */
export async function recordMp4(draw: DrawFn, W: number, H: number, seconds: number, onProgress?: (p: number) => void, signal?: AbortSignal): Promise<{ blob: Blob; ext: "mp4" | "webm" } | null> {
  const type = mp4Type() ?? "video/webm;codecs=vp9";
  const c = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("No 2D canvas context.");
  const stream = c.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 10e6 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  draw(ctx, 0, W, H); rec.start(250);
  const t0 = performance.now();
  await new Promise<void>((res) => {
    const step = () => {
      const t = (performance.now() - t0) / 1000;
      if (t >= seconds || signal?.aborted) return res();
      draw(ctx, t, W, H); onProgress?.(t / seconds); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await new Promise<void>((r) => { rec.onstop = () => r(); rec.stop(); });
  stream.getTracks().forEach((t) => t.stop());
  if (signal?.aborted) return null;
  const blob = new Blob(chunks, { type: type.split(";")[0] });
  return { blob, ext: blob.type.includes("mp4") ? "mp4" : "webm" };
}

export const mp4Available = () => !!mp4Type();
