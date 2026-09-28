/**
 * Template Studio state. Edits persist in localStorage under the source canvas's own key and
 * shape (`pxl-studio-v1`), so anything made in the canvas carries over. The URL carries the
 * selection only (template, theme, visual, campaign); a "copy link" adds the full edits.
 */
import type { Theme } from "@/motion";

export interface StudioState {
  tpl: string;
  theme: Theme;
  /** Per-template visual module override ('' = none). */
  vis: Record<string, string>;
  /** Per-template field edits. */
  fields: Record<string, Record<string, string>>;
  motion: boolean;
}

export const STUDIO_KEY = "pxl-studio-v1";
export const DEFAULT_STUDIO: StudioState = { tpl: "statistic", theme: "dark", vis: {}, fields: {}, motion: true };

const THEMES: Theme[] = ["dark", "light", "viridian"];

/** `k` is an own key of `o` — never an inherited one such as "constructor" or "__proto__". */
export const hasOwn = (o: object, k: unknown): k is string => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const strings = (v: unknown): Record<string, string> => (isPlain(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string")) as Record<string, string> : {});

/**
 * Keep only well-formed parts of a stored or shared state. Storage can be corrupt and a share
 * link is untrusted input; the Studio still checks ids against the template and module tables.
 */
export function sanitizeStudio(raw: unknown): Partial<StudioState> {
  if (!isPlain(raw)) return {};
  const out: Partial<StudioState> = {};
  if (typeof raw.tpl === "string") out.tpl = raw.tpl;
  if (typeof raw.theme === "string" && isTheme(raw.theme)) out.theme = raw.theme;
  if (isPlain(raw.vis)) out.vis = strings(raw.vis);
  if (isPlain(raw.fields)) out.fields = Object.fromEntries(Object.entries(raw.fields).filter(([, v]) => isPlain(v)).map(([k, v]) => [k, strings(v)]));
  if (typeof raw.motion === "boolean") out.motion = raw.motion;
  return out;
}

export function loadStudio(): StudioState {
  try { return { ...DEFAULT_STUDIO, ...sanitizeStudio(JSON.parse(localStorage.getItem(STUDIO_KEY) ?? "null")) }; }
  catch { return DEFAULT_STUDIO; } /* private mode or corrupt */
}

/** What a share link carries: the current template's selection, visual and text — nothing else of yours. */
export function shareState(s: StudioState): Partial<StudioState> {
  return {
    tpl: s.tpl, theme: s.theme, motion: s.motion,
    vis: hasOwn(s.vis, s.tpl) ? { [s.tpl]: s.vis[s.tpl]! } : {},
    fields: hasOwn(s.fields, s.tpl) ? { [s.tpl]: s.fields[s.tpl]! } : {},
  };
}

export function saveStudio(s: StudioState) {
  try { localStorage.setItem(STUDIO_KEY, JSON.stringify(s)); } catch { /* quota or private mode */ }
}

/** Unicode-safe base64 of a (shared) state, for share links. */
export function encodeShare(s: Partial<StudioState>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(v: string): Partial<StudioState> | null {
  try {
    const b64 = v.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return sanitizeStudio(JSON.parse(new TextDecoder().decode(bytes)));
  } catch { return null; }
}

export const isTheme = (v: string | null): v is Theme => !!v && (THEMES as string[]).includes(v);
