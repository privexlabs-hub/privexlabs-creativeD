/**
 * `window.__pxCreative` — the same export functions the buttons call, exposed for the
 * headless render script (scripts/render-library.mjs) and the verifiers. Registered by the
 * /render harness and by the pages that own each exporter, never at import time.
 */
import type { Theme } from "@/motion";

export interface PxCreativeAutomation {
  exportModule?: (a: { id: string; W: number; H: number; theme: Theme; format: "png" | "webm" }) => Promise<void>;
  exportTemplate?: (a: { tpl: string; theme: Theme; vis?: string; fields?: Record<string, string>; format: "png" | "jpg" | "pdf" | "webm"; scale?: number }) => Promise<void>;
  exportArtboard?: (a: { key: string; format: "png" }) => Promise<void>;
  /** WebM of the film (or its first `seconds`), or a PNG still at authored time `T`. */
  exportFilm?: (a: { format: "16:9" | "9:16" | "1:1" | "4:5"; seconds?: number; kind: "png" | "webm"; cut?: "full" | "15s"; scale?: number; T?: number }) => Promise<void>;
  /** Set by the harness when the requested job finished (or failed) so a driver can poll. */
  status?: { state: "idle" | "running" | "done" | "error"; message?: string; file?: string };
}

declare global { interface Window { __pxCreative?: PxCreativeAutomation } }

export function registerAutomation(partial: Partial<PxCreativeAutomation>) {
  if (typeof window === "undefined") return;
  window.__pxCreative = { ...(window.__pxCreative ?? {}), ...partial };
}

export function setAutomationStatus(status: PxCreativeAutomation["status"]) {
  if (typeof window === "undefined") return;
  window.__pxCreative = { ...(window.__pxCreative ?? {}), status };
}
