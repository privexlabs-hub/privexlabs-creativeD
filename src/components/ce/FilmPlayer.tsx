"use client";

import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { ArtboardStage } from "@/artboards/ArtboardStage";
import { COPY_FIELDS, DEFAULT_COPY, FILM_FORMATS, FILM_SIZE, FilmFrame, isFilmFormat, resolveCopy, type FilmCopy, type FilmCopyKey, type FilmFormat } from "@/film/BrandStory";
import { CUTS, PLAYBACK, warp, type CutId } from "@/film/scenes";
import { ensureFilmFonts, filmFileBase, filmVideoSize, renderFilmStill, renderFilmWebM } from "@/film/exportFilm";
import { webmSupported } from "@/export/capability";
import { downloadBlob } from "@/export/download";
import { useExport } from "@/export/use-export";
import { registerAutomation } from "@/automation";
import { Progress } from "./Progress";
import { Seg } from "./Seg";
import { Toggle } from "./Toggle";

const KEY = "pxl-film-v1";
interface Saved { format?: FilmFormat; cut?: CutId; copy?: Partial<FilmCopy>; t?: number }
const readSaved = (): Saved => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return v && typeof v === "object" ? (v as Saved) : {}; } catch { return {}; } };
const writeSaved = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: edits last for the session */ } };
const isCut = (v: unknown): v is CutId => v === "full" || v === "15s";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const secs = (t: number) => `${t.toFixed(1)}s`;
const eta = (s: number) => (s < 60 ? `${Math.max(1, Math.round(s))}s` : `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s`);

const FORMAT_OPTIONS = FILM_FORMATS.map((f) => ({ value: f, label: f }));
const CUT_OPTIONS = (Object.keys(CUTS) as CutId[]).map((c) => ({ value: c, label: CUTS[c].label }));

/**
 * The Brand Story page: the engine's stage (scaled svg/foreignObject frame + play bar) and the
 * page's Tweaks panel (format, seven copy fields), plus what the host provided around it —
 * a PNG still and a frame-by-frame WebM render, in this browser.
 */
export function FilmPlayer() {
  const [format, setFormat] = useState<FilmFormat>("16:9");
  const [cut, setCut] = useState<CutId>("full");
  const [copy, setCopy] = useState<Partial<FilmCopy>>({});
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState<boolean>(PLAYBACK.mode === "loop");
  const [res, setRes] = useState<1 | 0.5>(1);
  const [webmOk, setWebmOk] = useState<boolean | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [hasEncoder, setHasEncoder] = useState(true);
  const [job, setJob] = useState<"PNG" | "WebM" | null>(null);
  const ex = useExport();

  const d = CUTS[cut].derived;
  const total = d.total;
  const T = warp(d, time);
  const resolved = useMemo(() => resolveCopy(copy), [copy]);
  const [W, H] = FILM_SIZE[format];
  const [vw, vh] = filmVideoSize(format, res);
  const active = Math.max(0, d.sections.findIndex((s) => time >= s.playStart && time < s.playStart + s.dur));
  const edited = Object.values(copy).some((v) => typeof v === "string" && v.length > 0);

  // Restore after mount (the page is prerendered, so the first paint uses the defaults).
  useEffect(() => {
    const s = readSaved();
    if (isFilmFormat(s.format)) setFormat(s.format);
    if (isCut(s.cut)) setCut(s.cut);
    if (s.copy && typeof s.copy === "object") setCopy(s.copy);
    if (typeof s.t === "number" && Number.isFinite(s.t)) setTime(clamp(s.t, 0, CUTS[isCut(s.cut) ? s.cut : "full"].derived.total));
    // `?cut=15s&format=9:16` (links from the asset library) wins over the saved choice.
    const q = new URLSearchParams(window.location.search), qc = q.get("cut"), qf = q.get("format");
    if (isCut(qc)) { setCut(qc); setTime(0); }
    if (isFilmFormat(qf)) setFormat(qf);
    // The engine autoplays; a reader who asked for reduced motion starts on a still frame.
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    setLoaded(true);
    setHasEncoder(typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined");
    ensureFilmFonts();
  }, []);

  // Persist edits and the playhead. While playing, the playhead is not saved sixty times a
  // second; while paused, every move (scrub, arrows, chapter jumps) is.
  const pausedAt = playing ? null : time;
  useEffect(() => { if (loaded) writeSaved({ format, cut, copy, t: pausedAt ?? readSaved().t }); }, [format, cut, copy, pausedAt, loaded]);

  // The engine's clock: one rAF loop advancing playback time; loop or hold at the end.
  useEffect(() => {
    if (!playing) return;
    let last: number | null = null, raf = 0;
    const step = (ts: number) => {
      if (last == null) last = ts;
      const dt = (ts - last) / 1000; last = ts;
      setTime((t) => { const n = t + dt; return n < total ? n : loop ? n % total : total; });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, total, loop]);

  // Without loop the clock holds the last frame, as OM_PLAYBACK {mode:"times"} did.
  useEffect(() => { if (playing && !loop && time >= total) setPlaying(false); }, [playing, loop, time, total]);

  useEffect(() => { let on = true; webmSupported(vw, vh).then((ok) => { if (on) setWebmOk(ok); }); return () => { on = false; }; }, [vw, vh]);

  const changeCut = (c: CutId) => { setCut(c); setTime(0); };
  const togglePlay = useCallback(() => { setTime((t) => (t >= total ? 0 : t)); setPlaying((p) => !p); }, [total]);

  // Keyboard, as the engine's stage: space play/pause, ←/→ 0.1s (shift 1s), Home or 0 to start.
  // Scoped to the player so Space still scrolls the rest of the page.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    // The scrub bar takes the player's keys (its native step would be 0.01s); other fields keep theirs.
    const scrub = el instanceof HTMLInputElement && el.type === "range";
    if ((el.tagName === "INPUT" && !scrub) || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === "Space") { if (el.tagName === "BUTTON" || el.tagName === "A") return; e.preventDefault(); togglePlay(); }
    else if (e.code === "ArrowLeft") { e.preventDefault(); setTime((t) => clamp(t - (e.shiftKey ? 1 : 0.1), 0, total)); }
    else if (e.code === "ArrowRight") { e.preventDefault(); setTime((t) => clamp(t + (e.shiftKey ? 1 : 0.1), 0, total)); }
    else if (e.key === "0" || e.code === "Home") { e.preventDefault(); setTime(0); }
  };

  const setField = (k: FilmCopyKey, v: string) => setCopy((c) => ({ ...c, [k]: v }));

  const png = () => {
    const at = T, fmt = format, cp = resolved, c = cut;
    setJob("PNG");
    ex.run("PNG", async () => ({ blob: await renderFilmStill(fmt, cp, at), name: `${filmFileBase(fmt, c, W, H)}_t${at.toFixed(1)}s.png` }));
  };
  const webm = () => {
    const fmt = format, cp = resolved, c = cut, scale = res;
    setJob("WebM");
    ex.run("WebM", async (signal, onP) => {
      onP(0, "Preparing fonts…");
      const r = await renderFilmWebM({ format: fmt, copy: cp, cut: c, scale, signal,
        onProgress: (p, f, n, left) => onP(p, `Frame ${f} / ${n}${left != null ? ` · about ${eta(left)} left` : ""}`) });
      if (signal.aborted) return null;
      if (r.frames === 0) throw new Error(r.error ?? "No frames were rendered.");
      const name = `${filmFileBase(fmt, c, r.W, r.H)}${r.partial ? "_partial" : ""}.webm`;
      return { blob: r.blob, name, note: r.partial ? `Partial file: ${r.frames} of ${r.total} frames. ${r.error ?? ""}` : `Saved ${name} · ${r.frames} frames at 30 fps.` };
    });
  };

  // The same exporters, for the /render harness and the verifiers.
  useEffect(() => {
    registerAutomation({
      exportFilm: async ({ format: fmt, seconds, kind, cut: c = "full", scale = 1, T: at = 12 }) => {
        const cp = resolveCopy({});
        if (kind === "png") { const [pw, ph] = FILM_SIZE[fmt]; downloadBlob(await renderFilmStill(fmt, cp, at), `${filmFileBase(fmt, c, pw, ph)}_t${at.toFixed(1)}s.png`); return; }
        const r = await renderFilmWebM({ format: fmt, copy: cp, cut: c, scale, seconds });
        if (r.partial) throw new Error(`Partial render: ${r.frames}/${r.total} frames. ${r.error ?? ""}`);
        downloadBlob(r.blob, `${filmFileBase(fmt, c, r.W, r.H)}${seconds ? `_${seconds}s-preview` : ""}.webm`);
      },
    });
  }, []);

  return (
    <section className="ce-max ce-stack" style={{ gap: "var(--space-7)" }}>
      <header className="ce-stack" style={{ gap: "var(--space-3)", maxWidth: "52rem" }}>
        <span className="px-label ce-label-accent">Video · Brand film 01</span>
        <h1 className="ce-display-2">Inside</h1>
        <p className="ce-body" style={{ fontSize: "var(--ce-lead)" }}>Problem → data → intelligence → system → capability → mark. {CUTS.full.derived.total} seconds in four formats. Every headline is editable, and the film renders to video frame by frame in this browser.</p>
      </header>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7)", alignItems: "flex-start" }}>
        <div className="ce-stack" style={{ flex: "2 1 560px", minWidth: 0, gap: "var(--space-3)" }} onKeyDown={onKey}>
          <div className="ce-film-stage" tabIndex={0} role="group" aria-label="Brand film player. Space plays or pauses; arrow keys step through time.">
            <ArtboardStage w={W} h={H} maxHeightVh={format === "16:9" ? 66 : 72}>
              <FilmFrame T={T} format={format} copy={resolved} />
            </ArtboardStage>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "center" }}>
            <button type="button" className="ce-btn ce-btn--primary" onClick={togglePlay} data-film-play="" style={{ minWidth: "7.5rem" }}><span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>{playing ? "Pause" : "Play"}</button>
            <button type="button" className="ce-btn ce-btn--quiet" onClick={() => setTime(0)} aria-label="Back to start">⏮ Start</button>
            <Toggle on={loop} onChange={setLoop} label="Loop" />
            <span className="ce-mono" style={{ marginLeft: "auto", fontSize: ".8125rem", fontVariantNumeric: "tabular-nums" }} aria-live="off">
              {secs(time)} <span className="ce-muted">/ {secs(total)}</span>
            </span>
          </div>
          <input className="ce-range" type="range" min={0} max={total} step={0.01} value={Math.min(time, total)}
            onChange={(e) => setTime(Number(e.target.value))} aria-label="Playhead" aria-valuetext={`${Math.floor(time)} seconds of ${total}, ${d.sections[active]?.name ?? ""}`} />
          <div className="ce-film-chapters" role="group" aria-label="Chapters">
            {d.sections.map((s, i) => (
              <button key={s.name} type="button" className="ce-film-chapter" style={{ flex: `${s.dur} 1 0` }} aria-current={i === active} onClick={() => setTime(s.playStart)}>
                <span>{String(i + 1).padStart(2, "0")} {s.name}</span>
                <span className="ce-film-chapter__time">{secs(s.playStart)}</span>
              </button>
            ))}
          </div>
          <p className="ce-hint">{d.sections[active]?.desc}</p>
        </div>

        <aside className="ce-stack" style={{ flex: "1 1 300px", maxWidth: "28rem", minWidth: 0, gap: "var(--space-6)" }} aria-label="Film settings">
          <div className="ce-stack" style={{ gap: "var(--space-3)" }}>
            <span className="px-label">Format</span>
            <Seg value={format} options={FORMAT_OPTIONS} onChange={setFormat} label="Format" />
            <span className="ce-hint">{W}×{H}</span>
          </div>
          <div className="ce-stack" style={{ gap: "var(--space-3)" }}>
            <span className="px-label">Cut</span>
            <Seg value={cut} options={CUT_OPTIONS} onChange={changeCut} label="Cut" />
            {cut === "15s" ? <span className="ce-hint">The manifest&rsquo;s paid-social cut: every chapter is retimed, not cut off, with most of the trim on Order and Signal.</span> : null}
          </div>
          <div className="ce-stack" style={{ gap: "var(--space-4)" }}>
            <span style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)", flexWrap: "wrap" }}>
              <span className="px-label">Copy</span>
              <span className="px-label ce-muted">*word* = highlight</span>
            </span>
            {COPY_FIELDS.map((f) => (
              <label key={f.key} className="ce-field">
                <span className="ce-field__name">{f.label}</span>
                <input className="ce-input" value={copy[f.key] ?? ""} placeholder={DEFAULT_COPY[f.key]} onChange={(e) => setField(f.key, e.target.value)} />
              </label>
            ))}
            <button type="button" className="ce-btn ce-btn--quiet" style={{ alignSelf: "flex-start" }} onClick={() => setCopy({})} disabled={!edited}>↺ Reset copy</button>
          </div>
          <div className="ce-stack" style={{ gap: "var(--space-3)" }}>
            <span className="px-label">Export</span>
            <button type="button" className="ce-btn" onClick={png} disabled={ex.state.busy}>↓ PNG still at {secs(T)} · {W}×{H}</button>
            <Seg value={res} options={[{ value: 1 as const, label: `${W}×${H}` }, { value: 0.5 as const, label: `${Math.round(W / 2)}×${Math.round(H / 2)}` }]} onChange={setRes} label="Video size" />
            <button type="button" className="ce-btn ce-btn--primary" onClick={webm} disabled={ex.state.busy || webmOk === false || !hasEncoder}>↓ WebM · {cut === "15s" ? "15s cut" : `${total}s`} · {vw}×{vh}</button>
            {/* A still renders in about a second and cannot be interrupted, so only a video render offers Cancel. */}
            <Progress p={ex.state.busy ? ex.state.p : null} label={ex.state.label} onCancel={job === "WebM" ? ex.cancel : undefined} />
            {ex.state.error ? <p className="ce-hint ce-danger" role="alert">{ex.state.error}</p> : null}
            {ex.state.note ? <p className="ce-hint" role="status">{ex.state.note}</p> : null}
            {!hasEncoder ? <p className="ce-hint ce-danger">This browser has no video encoder (WebCodecs), so it cannot render the film. Use a current Chrome or Edge. PNG stills work here.</p>
              : webmOk === false ? <p className="ce-hint ce-danger">This browser cannot encode VP9 at {vw}×{vh}. Pick the smaller size, or use a current Chrome or Edge.</p> : null}
            <p className="ce-hint">Renders every frame at 30 fps (VP9 WebM). The full film takes about a minute at full size on a recent computer; keep this tab in front. For MP4, convert the file: <span className="ce-mono">ffmpeg -i film.webm -c:v libx264 -pix_fmt yuv420p film.mp4</span></p>
          </div>
        </aside>
      </div>

      <section className="ce-stack" aria-labelledby="film-chapters" style={{ gap: "var(--space-3)" }}>
        <h2 id="film-chapters" className="px-label">Chapters</h2>
        <div className="ce-rows">
          {d.sections.map((s, i) => (
            <div key={s.name} className="ce-rows__row" style={{ gridTemplateColumns: "minmax(6rem, 10rem) minmax(0, 1fr)" }}>
              <button type="button" className="ce-btn ce-btn--quiet" style={{ justifyContent: "flex-start" }} onClick={() => setTime(s.playStart)}>
                {String(i + 1).padStart(2, "0")} {s.name}
              </button>
              <span className="ce-secondary">
                <span className="ce-mono ce-muted">{secs(s.playStart)}–{secs(s.playStart + s.dur)} · </span>{s.desc}
              </span>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
