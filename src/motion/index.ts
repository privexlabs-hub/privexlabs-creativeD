/**
 * The motion layer's typed surface. Everything below is the design project's engine
 * (px-motion.js, px-templates.js, px-export.js) vendored verbatim; this file only adds types.
 */
import { PXMotion as _motion } from "./vendor/motion";
import { PXTemplates as _templates } from "./vendor/templates";
import { PXExport as _export } from "./vendor/export";
import type { ExportHelpers, MotionEngine, TemplateEngine } from "./types";

export const PXMotion = _motion as MotionEngine;
export const PXTemplates = _templates as TemplateEngine;
export const PXExport = _export as ExportHelpers;

export type * from "./types";

/** Ids in the order the library lists them. */
export const MODULE_IDS: string[] = Object.keys(PXMotion.modules);
export const TEMPLATE_IDS: string[] = Object.keys(PXTemplates.T);
export const CAMPAIGN_NAMES: string[] = Object.keys(PXTemplates.CAMPAIGNS);

/** The six faces the canvas engines draw with. Load them before the first frame or the first export. */
export const CANVAS_FONTS = ['800 40px Archivo', '700 40px Archivo', '400 40px Archivo', '500 20px "IBM Plex Mono"', '600 40px "IBM Plex Mono"', '400 40px Newsreader'];

let fontsReady: Promise<void> | null = null;
/** Resolves once the six faces are loaded (or after the browser gives up). Safe to call repeatedly. */
export function ensureCanvasFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return Promise.resolve();
  if (!fontsReady) {
    fontsReady = document.fonts.ready
      .then(() => Promise.all(CANVAS_FONTS.map((f) => document.fonts.load(f).catch(() => undefined))))
      .then(() => undefined);
  }
  return fontsReady;
}
