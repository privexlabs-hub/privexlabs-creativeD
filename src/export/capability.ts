/**
 * Export capability probes. A probe checks the exact configuration the exporter will use,
 * not just whether a class exists: `VideoEncoder` can be present and still refuse VP9 at 1080p.
 */
export const WEBM_CODEC = "vp09.00.10.08";

const cache = new Map<string, Promise<boolean>>();

export function webmSupported(width = 1920, height = 1080): Promise<boolean> {
  if (typeof window === "undefined" || typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return Promise.resolve(false);
  const key = `${width}x${height}`;
  let p = cache.get(key);
  if (!p) {
    p = VideoEncoder.isConfigSupported({ codec: WEBM_CODEC, width, height, bitrate: 8e6, framerate: 30 })
      .then((r) => !!r.supported).catch(() => false);
    cache.set(key, p);
  }
  return p;
}

export const MP4_TYPES = ["video/mp4;codecs=avc1.42E01F", "video/mp4;codecs=avc1", "video/mp4"];

/** The MP4 mime the browser will record, or undefined. WebM is the recorder's own fallback. */
export function mp4Type(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MP4_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
}

export function recorderSupported(): boolean {
  return typeof MediaRecorder !== "undefined" && typeof HTMLCanvasElement !== "undefined" && "captureStream" in HTMLCanvasElement.prototype;
}
