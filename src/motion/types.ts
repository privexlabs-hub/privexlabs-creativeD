/** The motion engine's public shapes. The implementation is the design project's px-motion.js, vendored verbatim. */
export type Theme = "dark" | "light" | "viridian";

/** One of the three palettes in px-motion.js (plus the studio's derived keys in px-templates.js). */
export interface Palette {
  bg: string; deep: string; el: string; fg: string; sec: string; mut: string;
  p: string; pd: string; a: string; ai: string; bd: string; bs: string; onp: string;
  /** Present on the template studio palette (pal()) only. */
  btn?: string; btnFg?: string; lab?: string; deep2?: string;
}

export interface ModuleOpts {
  transparent?: boolean; bg?: string; grid?: boolean;
  text?: string; size?: number; value?: number; decimals?: number; suffix?: string; label?: string;
  steps?: string[]; wordmark?: boolean; hold?: boolean; tagline?: string; url?: string | false;
}

export interface MotionModule {
  id: string; name: string; cat: string; dur: number;
  idea?: string; use?: string;
  draw(ctx: CanvasRenderingContext2D, t: number, W: number, H: number, P: Palette, opts: ModuleOpts): void;
}

export interface ModuleSummary { id: string; name: string; cat: string; dur: number; idea?: string; use?: string }

export interface MountOptions {
  theme?: Theme; opts?: ModuleOpts; speed?: number; paused?: boolean; t?: number; respectReducedMotion?: boolean;
}

export interface MountHandle {
  set(key: "id", value: string): void;
  set(key: "theme", value: Theme): void;
  set(key: "opts", value: ModuleOpts): void;
  set(key: "speed", value: number): void;
  set(key: "paused", value: boolean): void;
  seek(t: number): void;
  restart(): void;
  readonly t: number;
  destroy(): void;
}

export interface MotionEngine {
  PAL: Record<Theme, Palette>;
  FONTS: { sans: string; mono: string; serif: string };
  ease: { std(x: number): number; inOut(x: number): number; in(x: number): number; lin(x: number): number };
  modules: Record<string, MotionModule>;
  list(): ModuleSummary[];
  render(ctx: CanvasRenderingContext2D, id: string, t: number, W: number, H: number, theme: Theme | Palette, opts?: ModuleOpts): void;
  mount(canvas: HTMLCanvasElement, id: string, o?: MountOptions): MountHandle;
  util: Record<string, (...args: never[]) => unknown>;
}

export type TemplateFields = Record<string, string>;

export interface TemplateDef {
  name: string; code: string; w: number; h: number; group: string; platform: string;
  /** Default visual module id, or '' when the template has no visual slot. */
  vis: string;
  theme?: Theme;
  fields: TemplateFields;
  draw(ctx: CanvasRenderingContext2D, f: TemplateFields, P: Palette, t: number, vis: string): void;
}

export interface CampaignDef { theme: Theme; vis: string; f: TemplateFields & { remember: string } }

export interface TemplateEngine {
  T: Record<string, TemplateDef>;
  CAMPAIGNS: Record<string, CampaignDef>;
  draw(ctx: CanvasRenderingContext2D, id: string, fields: TemplateFields, theme: Theme, t: number, visId?: string | null): void;
  applyCampaign(id: string, name: string): { fields: TemplateFields; theme: Theme; vis: string } | null;
  pal(theme: Theme): Palette;
}

export type StillFormat = "png" | "jpg" | "pdf";
export type DrawFn = (ctx: CanvasRenderingContext2D, t: number, W: number, H: number) => void;

export interface ExportHelpers {
  still(draw: DrawFn, W: number, H: number, o?: { format?: StillFormat; scale?: number; t?: number }): Promise<Blob>;
  mp4(draw: DrawFn, W: number, H: number, seconds: number, onProgress?: (p: number) => void): Promise<Blob>;
  mp4Supported(): string | undefined;
}
