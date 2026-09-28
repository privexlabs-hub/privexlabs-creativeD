/** PNG / JPG / PDF stills of any canvas draw function — the design project's px-export.js `still()`, typed. */
import { PXExport, type DrawFn, type StillFormat } from "@/motion";

export interface StillOptions { format?: StillFormat; scale?: number; t?: number }

export function renderStill(draw: DrawFn, W: number, H: number, o: StillOptions = {}): Promise<Blob> {
  return PXExport.still(draw, W, H, o);
}

export const STILL_MIME: Record<StillFormat, string> = { png: "image/png", jpg: "image/jpeg", pdf: "application/pdf" };
