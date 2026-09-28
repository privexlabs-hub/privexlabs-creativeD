"use client";

import type { Ref } from "react";
import { C, FMT, CHAPTERS as RAW_CHAPTERS, Piece } from "./piece";
import { AUTHORED_TOTAL, CUES, type SceneName } from "./scenes";

export type FilmFormat = "16:9" | "9:16" | "1:1" | "4:5";
export const FILM_FORMATS: readonly FilmFormat[] = ["16:9", "9:16", "1:1", "4:5"];
export const FILM_SIZE = FMT as Record<FilmFormat, [number, number]>;
export const FILM_BG: string = C.bg;
/** [scene, on-screen chapter label] — drives the film's own chapter indicator. */
export const CHAPTERS = RAW_CHAPTERS as [SceneName, string][];

export interface FilmCopy { h1: string; h2: string; h3: string; h4: string; h5: string; tagline: string; url: string }
export type FilmCopyKey = keyof FilmCopy;

/** `window.PXBrandStory`'s defaults (identical to the page's Tweaks defaults). */
export const DEFAULT_COPY: FilmCopy = {
  h1: "Your business is full of *data.*",
  h2: "Most of it just sits there.",
  h3: "Connected, it starts to *mean* something.",
  h4: "Built into a system you *control.*",
  h5: "Working inside your *business.*",
  tagline: "Your data. Your AI. *Your infrastructure.*",
  url: "privexlabs.com",
};

/** The Tweaks panel's copy section: one field per line, labelled by the chapter it plays in. */
export const COPY_FIELDS: { key: FilmCopyKey; label: string }[] = [
  { key: "h1", label: "Headline 1 · Noise" },
  { key: "h2", label: "Headline 2 · Order" },
  { key: "h3", label: "Headline 3 · Signal" },
  { key: "h4", label: "Headline 4 · System" },
  { key: "h5", label: "Headline 5 · Capability" },
  { key: "tagline", label: "Tagline · Mark" },
  { key: "url", label: "URL · Mark" },
];

/** An empty field falls back to its default, as `props.h1 || '…'` did in the source. */
export function resolveCopy(c: Partial<FilmCopy>): FilmCopy {
  const out = { ...DEFAULT_COPY };
  for (const k of Object.keys(DEFAULT_COPY) as FilmCopyKey[]) { const v = c[k]; if (typeof v === "string" && v.trim()) out[k] = v; }
  return out;
}

export function isFilmFormat(v: unknown): v is FilmFormat { return typeof v === "string" && (FILM_FORMATS as readonly string[]).includes(v); }

/**
 * One frame of the film at authored time T, in the engine's exportable wrapper:
 * `<svg width height><foreignObject><div xmlns=xhtml>` at the format's true pixel size.
 * The svg carries no transform or page styling, so serialising it yields a standalone image
 * of exactly this frame — the path the WebM and PNG exporters take. (The serialiser adds the
 * div's XHTML namespace itself; React children of <foreignObject> are already HTML elements.)
 */
export function FilmFrame({ T, format, copy, svgRef }: { T: number; format: FilmFormat; copy: FilmCopy; svgRef?: Ref<SVGSVGElement> }) {
  const [W, H] = FILM_SIZE[format];
  return (
    <svg ref={svgRef} width={W} height={H} data-film-frame={format} style={{ display: "block", maxWidth: "none" }}>
      <foreignObject x="0" y="0" width="100%" height="100%">
        <div data-film-root="" style={{ width: W, height: H, background: C.bg, position: "relative", overflow: "hidden" }}>
          <Piece format={format} copy={copy} T={T} CUES={CUES} authoredTotal={AUTHORED_TOTAL} />
        </div>
      </foreignObject>
    </svg>
  );
}
