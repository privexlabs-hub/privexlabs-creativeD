/**
 * The brand film's scene list — `window.OM_SCENES` from PrivexLabs Brand Story.dc.html,
 * verbatim — and the engine's timeline maths from animations-v3.jsx (`ccDerive`, `ccWarp`).
 *
 * The piece is choreographed in authored time T. A cut is the same scene list with shorter
 * playback lengths: the engine replays each scene's authored slice over its new length
 * ("your choreography retimes, never cuts off"), which is what "trim on the timeline" means
 * in the design project. The full film is the identity warp.
 */
export type SceneName = "Noise" | "Order" | "Signal" | "System" | "Capability" | "Mark";
export interface Scene { name: SceneName; dur: number; desc: string; nat?: number }

export const SCENES: readonly Scene[] = [
  { name: "Noise", dur: 5, desc: "Scattered fragments of business data drift. Your business is full of data." },
  { name: "Order", dur: 5, desc: "Fragments settle into an ordered grid and sit still. Most of it just sits there." },
  { name: "Signal", dur: 6, desc: "Orthogonal routes connect the grid and brass signals travel. Connected, it starts to mean something." },
  { name: "System", dur: 6, desc: "The grid regroups into four system layers inside a private boundary." },
  { name: "Capability", dur: 5, desc: "Output routes leave the system into operations, customers and decisions." },
  { name: "Mark", dur: 7, desc: "The boundary closes into the PrivexLabs mark. Your data. Your AI. Your infrastructure." },
];

/** The playback mode the page declared (`window.OM_PLAYBACK = '{"mode":"loop"}'`). */
export const PLAYBACK = { mode: "loop" } as const;

export interface Section { name: SceneName; playStart: number; dur: number; authStart: number; nat: number; desc: string }
export interface Derived { sections: Section[]; cues: Record<SceneName, number>; total: number; authoredTotal: number }

/** `ccDerive`: running sums of playback and authored lengths, rounded to the millisecond. */
export function derive(scenes: readonly Scene[]): Derived {
  let playStart = 0, authStart = 0;
  const cues = {} as Record<SceneName, number>;
  const sections: Section[] = [];
  for (const s of scenes) {
    const nat = typeof s.nat === "number" && Number.isFinite(s.nat) && s.nat > 0 ? s.nat : s.dur;
    sections.push({ name: s.name, playStart, dur: s.dur, authStart, nat, desc: s.desc });
    if (!Object.prototype.hasOwnProperty.call(cues, s.name)) cues[s.name] = Math.round(authStart * 1000) / 1000;
    playStart += s.dur; authStart += nat;
  }
  return { sections, cues, total: Math.round(playStart * 1000) / 1000, authoredTotal: Math.round(authStart * 1000) / 1000 };
}

/** `ccWarp`: playback seconds → authored T. */
export function warp(d: Derived, t: number): number {
  const ss = d.sections;
  if (ss.length === 0) return 0;
  let idx = ss.length - 1;
  for (let i = 0; i < ss.length; i++) { const s = ss[i]!; if (t < s.playStart + s.dur) { idx = i; break; } }
  const s = ss[idx]!;
  const local = Math.min(Math.max(t - s.playStart, 0), s.dur);
  const T = s.authStart + (s.dur > 0 ? local * (s.nat / s.dur) : 0);
  return Math.min(T, d.authoredTotal);
}

/** Playback lengths for the 15 s cut (manifest: "Brand film 01, 15s cut — trim Order + Signal"). */
const CUT_15: Record<SceneName, number> = { Noise: 2.5, Order: 1.5, Signal: 1.5, System: 2.5, Capability: 2, Mark: 5 };

export type CutId = "full" | "15s";
export const CUTS: Record<CutId, { label: string; derived: Derived }> = {
  full: { label: "Full · 34s", derived: derive(SCENES) },
  "15s": { label: "15s cut", derived: derive(SCENES.map((s) => ({ ...s, nat: s.dur, dur: CUT_15[s.name] }))) },
};

/** Authored cue table — identical for every cut, because retiming keeps each scene's authored length. */
export const CUES = CUTS.full.derived.cues;
export const AUTHORED_TOTAL = CUTS.full.derived.authoredTotal;
