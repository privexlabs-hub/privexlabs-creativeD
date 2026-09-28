"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PXMotion, PXTemplates, ensureCanvasFonts, type TemplateFields, type Theme } from "@/motion";
import { DEFAULT_STUDIO, decodeShare, encodeShare, hasOwn, isTheme, loadStudio, saveStudio, shareState, type StudioState } from "@/lib/studioState";
import { FIELD_LABELS, FIELD_ROWS, FORMAT_HINTS } from "@/content/engine";
import { downloadBlob } from "@/export/download";
import { useExport } from "@/export/use-export";
import { mp4Type, recorderSupported, webmSupported } from "@/export/capability";
import { exportTemplateMp4, exportTemplateStill, exportTemplateWebm, templateFileName, visDuration, type TemplateExportArgs } from "@/export/template-export";
import { registerAutomation } from "@/automation";
import { Seg } from "./Seg";
import { Progress } from "./Progress";

type Format = "PNG" | "JPG" | "PDF" | "WEBM" | "MP4";
const FORMATS: Format[] = ["PNG", "JPG", "PDF", "WEBM", "MP4"];
const SCALES = [1, 2, 0.5];
const THEMES: { value: Theme; label: string }[] = [{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }, { value: "viridian", label: "Viridian" }];
/** Campaign swatches as design-system primitives (foundation, paper, viridian). */
const SWATCH: Record<Theme, string> = { dark: "var(--neutral-900)", light: "var(--neutral-100)", viridian: "var(--viridian-600)" };

const labelFor = (k: string) => FIELD_LABELS[k] ?? k.charAt(0).toUpperCase() + k.slice(1);

/**
 * The Template Studio — the source canvas's §00: pick one of 31 canvas templates, fill it from
 * a campaign, change theme, visual and every line of text, preview it live and download it.
 */
export function Studio() {
  const params = useSearchParams();
  const [st, setSt] = useState<StudioState>(DEFAULT_STUDIO);
  const [ready, setReady] = useState(false);
  const [fmt, setFmt] = useState<Format>("PNG");
  const [scale, setScale] = useState(1);
  const [copied, setCopied] = useState(false);
  const [webmOk, setWebmOk] = useState<boolean | null>(null);
  const [recOk, setRecOk] = useState<{ ok: boolean; mp4: boolean } | null>(null);
  const { state, run, cancel } = useExport();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Hydrate from storage, then let the URL override the selection (and a share link the edits).
  useEffect(() => {
    let s = loadStudio();
    const share = params.get("s"); const shared = share ? decodeShare(share) : null;
    // A share link carries one template. It opens that template with the sender's text and visual
    // and leaves every other template you edited alone; if you had your own text for this one,
    // you are asked before it is replaced.
    if (shared && hasOwn(PXTemplates.T, shared.tpl)) {
      const t = shared.tpl;
      const theirs = shared.fields && hasOwn(shared.fields, t) ? shared.fields[t] : undefined;
      const mine = hasOwn(s.fields, t) ? s.fields[t] : undefined;
      const conflict = !!theirs && !!mine && Object.keys(mine).length > 0 && JSON.stringify(mine) !== JSON.stringify(theirs);
      const take = !!theirs && (!conflict || window.confirm(`This link replaces your saved text for ${PXTemplates.T[t]!.code}. Replace it?`));
      s = { ...s, tpl: t, theme: shared.theme ?? s.theme, motion: shared.motion ?? s.motion,
        vis: shared.vis && hasOwn(shared.vis, t) ? { ...s.vis, [t]: shared.vis[t]! } : s.vis,
        fields: take ? { ...s.fields, [t]: theirs! } : s.fields };
    }
    const tpl = params.get("tpl"); if (hasOwn(PXTemplates.T, tpl)) s = { ...s, tpl };
    const th = params.get("theme"); if (isTheme(th)) s = { ...s, theme: th };
    const vis = params.get("vis"); if (vis !== null && (vis === "" || hasOwn(PXMotion.modules, vis))) s = { ...s, vis: { ...s.vis, [s.tpl]: vis } };
    const cmp = params.get("campaign");
    if (cmp) { const name = Object.keys(PXTemplates.CAMPAIGNS).find((n) => n.startsWith(cmp)); const r = name ? PXTemplates.applyCampaign(s.tpl, name) : null; if (r) s = { ...s, theme: r.theme, vis: { ...s.vis, [s.tpl]: r.vis }, fields: { ...s.fields, [s.tpl]: r.fields } }; }
    if (!hasOwn(PXTemplates.T, s.tpl)) s = { ...s, tpl: DEFAULT_STUDIO.tpl };
    setSt(s); setReady(true);
    // Read once on mount; later selection changes write the URL rather than read it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback((next: StudioState | ((s: StudioState) => StudioState)) => {
    setSt((prev) => { const s = typeof next === "function" ? next(prev) : next; saveStudio(s); return s; });
  }, []);

  const T = hasOwn(PXTemplates.T, st.tpl) ? PXTemplates.T[st.tpl]! : PXTemplates.T[DEFAULT_STUDIO.tpl]!;
  const fields: TemplateFields = useMemo(() => ({ ...T.fields, ...(hasOwn(st.fields, st.tpl) ? st.fields[st.tpl] : {}) }), [T, st.fields, st.tpl]);
  const storedVis = hasOwn(st.vis, st.tpl) ? st.vis[st.tpl]! : T.vis;
  const vis = storedVis === "" || hasOwn(PXMotion.modules, storedVis) ? storedVis : T.vis;
  const args: TemplateExportArgs = { tpl: st.tpl, fields, theme: st.theme, vis, scale };

  // Selection lives in the URL (never per keystroke), so a template can be linked directly.
  useEffect(() => {
    if (!ready) return;
    const u = new URL(window.location.href);
    u.searchParams.set("tpl", st.tpl); u.searchParams.set("theme", st.theme); u.searchParams.set("vis", vis);
    u.searchParams.delete("campaign"); u.searchParams.delete("s");
    window.history.replaceState(null, "", u.toString());
  }, [ready, st.tpl, st.theme, vis]);

  // Capability probes for the exact output size.
  useEffect(() => {
    const W = Math.round((T.w * scale) / 2) * 2, H = Math.round((T.h * scale) / 2) * 2;
    webmSupported(W, H).then(setWebmOk);
    setRecOk({ ok: recorderSupported(), mp4: !!mp4Type() });
  }, [T.w, T.h, scale]);

  // The live preview: one rAF loop after the six faces load. On screen it animates; off screen
  // it repaints only when what it shows changes, so it is never blank when scrolled to.
  const live = useRef({ tpl: st.tpl, fields, theme: st.theme, vis, motion: st.motion });
  const recording = useRef(false);
  live.current = { tpl: st.tpl, fields, theme: st.theme, vis, motion: st.motion };
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    let raf = 0, t = 0, last = performance.now(), on = true, alive = true, shown = "";
    // Reduced motion: the preview shows the loop's middle frame and holds it, as the engine does.
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver((es) => { on = !!es[0]?.isIntersecting; });
    io.observe(cv);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = (now - last) / 1000; last = now;
      const L = live.current, D = PXTemplates.T[L.tpl]; if (!D || recording.current) return;
      if (cv.width !== D.w || cv.height !== D.h) return;
      const moving = L.motion && !still.matches;
      const key = `${L.tpl}|${L.theme}|${L.vis}|${moving}|${cv.width}x${cv.height}|${JSON.stringify(L.fields)}`;
      if ((!on || !moving) && key === shown) return;
      shown = key;
      if (on && moving) t += dt;
      const ctx = cv.getContext("2d"); if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      PXTemplates.draw(ctx, L.tpl, L.fields, L.theme, moving ? t : visDuration(L.vis) * 0.5, L.vis);
    };
    ensureCanvasFonts().then(() => { if (alive) raf = requestAnimationFrame(loop); });
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const groups = useMemo(() => {
    const g: Record<string, [string, typeof T][]> = {};
    for (const [id, t] of Object.entries(PXTemplates.T)) (g[t.group] ??= []).push([id, t]);
    return Object.entries(g);
  }, []);
  const visOpts = useMemo(() => [{ id: "", label: "None" }, ...PXMotion.list().filter((m) => /^[MS]/.test(m.id)).map((m) => ({ id: m.id, label: `${m.id} — ${m.name}` }))], []);

  const setField = (k: string, v: string) => update((s) => ({ ...s, fields: { ...s.fields, [s.tpl]: { ...(s.fields[s.tpl] ?? {}), [k]: v } } }));
  const applyCampaign = (name: string) => update((s) => { const r = PXTemplates.applyCampaign(s.tpl, name); return r ? { ...s, theme: r.theme, vis: { ...s.vis, [s.tpl]: r.vis }, fields: { ...s.fields, [s.tpl]: r.fields } } : s; });
  const resetText = () => update((s) => { const f = { ...s.fields }, v = { ...s.vis }; delete f[s.tpl]; delete v[s.tpl]; return { ...s, fields: f, vis: v }; });

  const isVideo = fmt === "WEBM" || fmt === "MP4";
  const videoBlocked = isVideo && !vis ? "Pick a visual first to animate." : fmt === "WEBM" && webmOk === false ? "This browser cannot encode VP9 WebM (needs WebCodecs — Chrome or Edge)." : fmt === "MP4" && recOk && !recOk.ok ? "This browser cannot record a canvas." : null;
  const hint = FORMAT_HINTS[fmt] + (fmt === "MP4" && recOk && recOk.ok && !recOk.mp4 ? " This browser records WebM, not MP4." : "");

  const doExport = () => {
    const a = { ...args };
    if (fmt === "PNG" || fmt === "JPG" || fmt === "PDF") {
      const ext = fmt.toLowerCase() as "png" | "jpg" | "pdf";
      return run(fmt, async () => ({ blob: await exportTemplateStill(a, ext), name: templateFileName(a, ext) }));
    }
    if (fmt === "WEBM") return run("WebM", async (signal, onProgress) => {
      const r = await exportTemplateWebm(a, { signal, onProgress: (p) => onProgress(p, `Encoding WebM · ${Math.round(p * 100)}%`) });
      // Cancel means no file. A partial file is kept only when a frame genuinely failed, and says so.
      if (signal.aborted || r.frames === 0) return null;
      return { blob: r.blob, name: templateFileName(a, "webm").replace(/\.webm$/, r.partial ? "_partial.webm" : ".webm"), note: r.partial ? `Partial file: ${r.frames}/${r.total} frames (${r.error})` : undefined };
    });
    return run("MP4", async (signal, onProgress) => {
      let lastQ = -1;
      // The preview pauses while recording, so the real-time capture gets the main thread.
      recording.current = true;
      try {
        const r = await exportTemplateMp4(a, (p) => { const q = Math.floor(p * 20) * 5; if (q !== lastQ) { lastQ = q; onProgress(p, `Recording in real time · ${q}% — keep this tab open`); } }, signal);
        return r ? { blob: r.blob, name: templateFileName(a, r.ext) } : null;
      } finally { recording.current = false; }
    });
  };

  const copyLink = async () => {
    const u = new URL(window.location.href); u.searchParams.set("s", encodeShare(shareState(st)));
    try { await navigator.clipboard.writeText(u.toString()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt("Copy this link", u.toString()); }
  };

  // Automation: the render script calls the same exporter the Download button calls.
  useEffect(() => {
    registerAutomation({ exportTemplate: async (q) => {
      const D = PXTemplates.T[q.tpl]; if (!D) throw new Error(`Unknown template ${q.tpl}`);
      const a: TemplateExportArgs = { tpl: q.tpl, fields: { ...D.fields, ...(q.fields ?? {}) }, theme: q.theme, vis: q.vis ?? D.vis, scale: q.scale ?? 1 };
      if (q.format === "webm") { const r = await exportTemplateWebm(a); if (r.partial) throw new Error(r.error ?? "partial"); downloadBlob(r.blob, templateFileName(a, "webm")); }
      else downloadBlob(await exportTemplateStill(a, q.format), templateFileName(a, q.format));
    } });
  }, []);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7)", alignItems: "flex-start" }} data-studio-root>
      <div className="ce-stack" style={{ flex: "1 1 340px", maxWidth: "34rem", minWidth: 0, gap: "var(--space-6)" }}>
        {groups.map(([name, items]) => (
          <div key={name} className="ce-stack" style={{ gap: "var(--space-2)" }}>
            <span className="px-label">{name}</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              {items.map(([id, t]) => (
                <button key={id} type="button" className="ce-chip" aria-pressed={id === st.tpl} onClick={() => update((s) => ({ ...s, tpl: id }))}>
                  <span className="ce-chip__code">{t.code}</span>{t.name}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
          <span className="px-label">Fill with a campaign</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
            {Object.entries(PXTemplates.CAMPAIGNS).map(([n, c]) => (
              <button key={n} type="button" className="ce-chip" style={{ fontWeight: 400 }} onClick={() => applyCampaign(n)}>
                <span className="ce-swatch" style={{ background: SWATCH[c.theme] }} />{n}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-5)" }}>
          <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
            <span className="px-label">Theme</span>
            <Seg value={st.theme} options={THEMES} onChange={(v) => update((s) => ({ ...s, theme: v }))} label="Template theme" />
          </div>
          <label className="ce-field" style={{ flex: "1 1 200px" }}>
            <span className="px-label">Visual (motion module)</span>
            <select className="ce-select" value={vis} onChange={(e) => update((s) => ({ ...s, vis: { ...s.vis, [s.tpl]: e.target.value } }))}>
              {visOpts.map((o) => <option key={o.id || "none"} value={o.id}>{o.label}</option>)}
            </select>
          </label>
        </div>
        <div className="ce-stack" style={{ gap: "var(--space-4)", paddingTop: "var(--space-5)", borderTop: "1px solid var(--color-divider)" }}>
          <span style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <span className="px-label">Text</span>
            <span className="px-label ce-muted">*word* = highlight · new line = break</span>
          </span>
          {Object.keys(T.fields).map((k) => (
            <label key={`${st.tpl}-${k}`} className="ce-field">
              <span className="ce-field__name">{labelFor(k)}</span>
              <textarea className="ce-textarea" rows={FIELD_ROWS[k] ?? 1} value={fields[k] ?? ""} onChange={(e) => setField(k, e.target.value)} />
            </label>
          ))}
        </div>
      </div>

      <div className="ce-stack ce-sticky" style={{ flex: "1.6 1 480px", minWidth: 0, gap: "var(--space-3)" }}>
        <div style={{ background: "var(--color-surface-muted)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-2)", padding: "clamp(0.75rem, 2vw, 1.5rem)", display: "flex", justifyContent: "center", alignItems: "center", minHeight: "20rem" }}>
          <canvas ref={canvasRef} data-studio="1" width={T.w} height={T.h} role="img" aria-label={`${T.code} ${T.name} preview`}
            style={{ display: "block", maxWidth: "100%", maxHeight: "68vh", width: "auto", height: "auto", boxShadow: "0 0 0 1px var(--color-border-strong)" }} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--space-2)" }}>
          <span className="px-label ce-primary">{T.code} · {T.name}</span>
          <span className="px-label">{T.w}×{T.h} · {T.platform}</span>
        </div>
        <div className="ce-card" style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", gap: "var(--space-4)", padding: "var(--space-4)" }}>
          <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
            <span className="px-label">File format</span>
            <Seg value={fmt} options={FORMATS.map((f) => ({ value: f, label: f }))} onChange={setFmt} label="File format" />
          </div>
          <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
            <span className="px-label">Resolution</span>
            <Seg value={scale} options={SCALES.map((k) => ({ value: k, label: `${k === 0.5 ? "½" : k}× · ${Math.round(T.w * k)}×${Math.round(T.h * k)}` }))} onChange={setScale} label="Resolution" />
          </div>
          <button type="button" className="ce-btn ce-btn--primary" style={{ marginLeft: "auto" }} onClick={doExport} disabled={state.busy || !!videoBlocked}>
            {state.busy ? "Exporting…" : `↓ Download ${fmt}`}
          </button>
          <p className="ce-hint" style={{ flexBasis: "100%" }}>{videoBlocked ?? hint}</p>
          <div style={{ flexBasis: "100%" }}><Progress p={state.p} label={state.label} onCancel={fmt === "WEBM" || fmt === "MP4" ? cancel : undefined} /></div>
          {state.error ? <p className="ce-hint ce-danger" role="alert" style={{ flexBasis: "100%" }}>{state.error}</p> : null}
          {state.note ? <p className="ce-hint" style={{ flexBasis: "100%" }}>{state.note}</p> : null}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
          <button type="button" className="ce-btn ce-btn--quiet" onClick={() => update((s) => ({ ...s, motion: !s.motion }))}>{st.motion ? "❚❚ Pause motion" : "▶ Play motion"}</button>
          <button type="button" className="ce-btn ce-btn--quiet" onClick={resetText}>↺ Reset text</button>
          <button type="button" className="ce-btn ce-btn--quiet" onClick={copyLink}>{copied ? "Link copied" : "Copy link with edits"}</button>
        </div>
        <p className="ce-hint">Your edits save automatically in this browser. Every template and campaign format here works the same way, and so does the brand film: open the brand film page and edit its headlines.</p>
      </div>
    </div>
  );
}
