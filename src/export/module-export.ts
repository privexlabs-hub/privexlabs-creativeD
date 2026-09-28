/** Export a motion module at any size: PNG still, deterministic WebM loop, or real-time MP4. */
import { PXMotion, ensureCanvasFonts, type ModuleOpts, type Theme } from "@/motion";
import { renderStill } from "./still";
import { encodeWebM, type EncodeResult } from "./webm-encode";
import { recordMp4 } from "./mp4-recorder";
import { assetName } from "./download";

export interface ModuleExportArgs { id: string; W: number; H: number; theme: Theme; opts?: ModuleOpts; t?: number }

export function moduleFileBase(a: ModuleExportArgs): string {
  const m = PXMotion.modules[a.id];
  return assetName(["Anim", a.id, m?.name ?? a.id, a.theme, `${a.W}x${a.H}`], "x").replace(/\.x$/, "");
}

const drawOf = (a: ModuleExportArgs) => (ctx: CanvasRenderingContext2D, t: number, W: number, H: number) => PXMotion.render(ctx, a.id, t, W, H, a.theme, a.opts ?? {});

export async function exportModulePng(a: ModuleExportArgs): Promise<Blob> {
  await ensureCanvasFonts();
  const m = PXMotion.modules[a.id]; if (!m) throw new Error(`Unknown module ${a.id}`);
  return renderStill(drawOf(a), a.W, a.H, { format: "png", t: a.t ?? m.dur * 0.55 });
}

export async function exportModuleWebm(a: ModuleExportArgs, o: { signal?: AbortSignal; onProgress?: (p: number) => void } = {}): Promise<EncodeResult> {
  await ensureCanvasFonts();
  const m = PXMotion.modules[a.id]; if (!m) throw new Error(`Unknown module ${a.id}`);
  return encodeWebM({ draw: drawOf(a) }, a.W, a.H, { seconds: m.dur, fps: 30, signal: o.signal, onProgress: o.onProgress });
}

export async function exportModuleMp4(a: ModuleExportArgs, onProgress?: (p: number) => void, signal?: AbortSignal) {
  await ensureCanvasFonts();
  const m = PXMotion.modules[a.id]; if (!m) throw new Error(`Unknown module ${a.id}`);
  return recordMp4(drawOf(a), a.W, a.H, m.dur, onProgress, signal);
}
