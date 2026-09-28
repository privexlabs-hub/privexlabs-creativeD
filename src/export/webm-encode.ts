/**
 * Frame-by-frame WebM encoding (deterministic, not real-time) — the design project's
 * webm-export.js, extended so the frame source may be a synchronous canvas draw function
 * (motion modules, templates) or an asynchronous provider (the brand film, which serialises
 * the DOM per frame). Adds: an exact-config probe, cancellation, per-frame retry, and a
 * partial file when a frame cannot be produced, so a long render never ends in nothing.
 */
import { muxWebM, type EncodedChunk } from "./webm-muxer";
import { WEBM_CODEC } from "./capability";

export type SyncFrameDraw = (ctx: CanvasRenderingContext2D, t: number, W: number, H: number) => void;
export type AsyncFrameProvider = (frameIndex: number, t: number) => Promise<CanvasImageSource>;
/** Either paint each frame onto the encoder's canvas, or hand back a finished image per frame. */
export type FrameSource = { draw: SyncFrameDraw } | { frame: AsyncFrameProvider };

export interface EncodeOptions {
  fps?: number; seconds: number; bitrate?: number;
  signal?: AbortSignal;
  onProgress?: (p: number, frame: number, total: number) => void;
  /** How many times a failing frame is retried before the render is finalised as partial. */
  retries?: number;
}

export interface EncodeResult { blob: Blob; frames: number; total: number; partial: boolean; error?: string }

const yieldTask = () => new Promise<void>((r) => { const m = new MessageChannel(); m.port1.onmessage = () => r(); m.port2.postMessage(0); });

export async function encodeWebM(source: FrameSource, W: number, H: number, o: EncodeOptions): Promise<EncodeResult> {
  const fps = o.fps ?? 30, total = Math.round(o.seconds * fps), kfEvery = fps * 2, retries = o.retries ?? 3;
  if (typeof VideoEncoder === "undefined") throw new Error("This browser has no WebCodecs VideoEncoder; WebM export is unavailable.");
  const cfg: VideoEncoderConfig = { codec: WEBM_CODEC, width: W, height: H, bitrate: o.bitrate ?? 8e6, framerate: fps, latencyMode: "realtime" };
  const sup = await VideoEncoder.isConfigSupported(cfg);
  if (!sup.supported) throw new Error(`VP9 at ${W}×${H} is not supported by this browser's encoder.`);

  const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(W, H) : Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = cv.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  const chunks: EncodedChunk[] = [];
  let encErr: Error | null = null;
  const enc = new VideoEncoder({
    output: (c) => { const d = new Uint8Array(c.byteLength); c.copyTo(d); chunks.push({ t: Math.round(c.timestamp / 1000), key: c.type === "key", d }); },
    error: (e) => { encErr = e; },
  });
  enc.configure(cfg);

  let frames = 0, partial = false, error: string | undefined;
  try {
    for (let f = 0; f < total; f++) {
      if (o.signal?.aborted) { partial = true; error = "Cancelled"; break; }
      if (encErr) throw encErr;
      const t = f / fps;
      let ok = false, lastErr: unknown;
      for (let attempt = 0; attempt <= retries && !ok; attempt++) {
        try {
          if ("draw" in source) source.draw(ctx as CanvasRenderingContext2D, t, W, H);
          else { const img = await source.frame(f, t); ctx.clearRect(0, 0, W, H); ctx.drawImage(img, 0, 0, W, H); }
          ok = true;
        } catch (e) { lastErr = e; await yieldTask(); }
      }
      if (!ok) { partial = true; error = `Frame ${f} failed: ${lastErr instanceof Error ? lastErr.message : String(lastErr)}`; break; }
      // Timestamps are exact frame boundaries in microseconds, so playback speed is fps-accurate.
      const fr = new VideoFrame(cv as CanvasImageSource, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) });
      enc.encode(fr, { keyFrame: f % kfEvery === 0 }); fr.close(); frames = f + 1;
      o.onProgress?.(frames / total, frames, total);
      // Back-pressure: let the encoder drain and the page breathe.
      while (enc.encodeQueueSize > 4) await yieldTask();
      if (f % 4 === 0) await yieldTask();
    }
    await enc.flush();
  } finally {
    try { enc.close(); } catch { /* already closed */ }
  }
  if (encErr) throw encErr;
  const seconds = frames / fps;
  return { blob: muxWebM(chunks, W, H, seconds), frames, total, partial, error };
}
