/** Export a Template Studio template: PNG/JPG/PDF at 1×/2×/½×, a WebM loop of its visual, or an MP4 recording. */
import { PXMotion, PXTemplates, ensureCanvasFonts, type StillFormat, type TemplateFields, type Theme } from "@/motion";
import { renderStill } from "./still";
import { encodeWebM, type EncodeResult } from "./webm-encode";
import { recordMp4 } from "./mp4-recorder";

export interface TemplateExportArgs { tpl: string; fields: TemplateFields; theme: Theme; vis: string; scale: number }

export function templateDef(tpl: string) {
  const T = PXTemplates.T[tpl]; if (!T) throw new Error(`Unknown template ${tpl}`); return T;
}

/** The source's file name: PrivexLabs_<code>_<name>_<theme>_<WxH>.<ext>, sized to the export scale. */
export function templateFileName(a: TemplateExportArgs, ext: string): string {
  const T = templateDef(a.tpl);
  const code = T.code.replace(/[^A-Za-z0-9-]+/g, ""), name = T.name.replace(/[^A-Za-z0-9]+/g, "");
  return `PrivexLabs_${code}_${name}_${a.theme}_${Math.round(T.w * a.scale)}x${Math.round(T.h * a.scale)}.${ext}`;
}

export const visDuration = (vis: string) => PXMotion.modules[vis]?.dur ?? 6;

const drawOf = (a: TemplateExportArgs) => (ctx: CanvasRenderingContext2D, t: number) => PXTemplates.draw(ctx, a.tpl, a.fields, a.theme, t, a.vis);

export async function exportTemplateStill(a: TemplateExportArgs, format: StillFormat): Promise<Blob> {
  await ensureCanvasFonts();
  const T = templateDef(a.tpl);
  return renderStill(drawOf(a), T.w, T.h, { format, scale: a.scale, t: visDuration(a.vis) * 0.55 });
}

/** Video sizes are rounded to even pixels — the encoders reject odd dimensions. */
function videoSize(a: TemplateExportArgs) {
  const T = templateDef(a.tpl);
  const W = Math.round((T.w * a.scale) / 2) * 2, H = Math.round((T.h * a.scale) / 2) * 2;
  const draw = drawOf(a);
  const drawS = (ctx: CanvasRenderingContext2D, t: number) => { ctx.setTransform(W / T.w, 0, 0, H / T.h, 0, 0); draw(ctx, t); };
  return { W, H, drawS };
}

export async function exportTemplateWebm(a: TemplateExportArgs, o: { signal?: AbortSignal; onProgress?: (p: number) => void } = {}): Promise<EncodeResult> {
  if (!a.vis) throw new Error("Pick a visual first — WebM animates the template's motion visual.");
  await ensureCanvasFonts();
  const { W, H, drawS } = videoSize(a);
  return encodeWebM({ draw: (ctx, t) => drawS(ctx, t) }, W, H, { seconds: visDuration(a.vis), fps: 30, signal: o.signal, onProgress: o.onProgress });
}

export async function exportTemplateMp4(a: TemplateExportArgs, onProgress?: (p: number) => void, signal?: AbortSignal) {
  if (!a.vis) throw new Error("Pick a visual first — MP4 records the template's motion visual.");
  await ensureCanvasFonts();
  const { W, H, drawS } = videoSize(a);
  return recordMp4((ctx, t) => drawS(ctx, t), W, H, visDuration(a.vis), onProgress, signal);
}
