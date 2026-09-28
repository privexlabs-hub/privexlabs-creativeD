"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PXMotion, type Theme } from "@/motion";
import { useMotionCanvas } from "@/motion/hooks/useMotionCanvas";
import { ModuleCanvas } from "./ModuleCanvas";
import { Seg } from "./Seg";
import { Progress } from "./Progress";
import { useExport } from "@/export/use-export";
import { exportModulePng, exportModuleWebm, moduleFileBase, webmSupported } from "@/export";
import { ANIM_HERO, ANIM_TEXT_DEFAULTS, MODULE_SIZES, TIMING_TOKENS } from "@/content/engine";
import { registerAutomation } from "@/automation";

const THEMES: { value: Theme; label: string }[] = [{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }, { value: "viridian", label: "Viridian" }];
const SPEEDS = [{ value: 0.5, label: "0.5×" }, { value: 1, label: "1×" }, { value: 2, label: "2×" }];

export function AnimationLibrary() {
  const mods = useMemo(() => PXMotion.list(), []);
  const [theme, setTheme] = useState<Theme>("dark");
  const [speed, setSpeed] = useState(1);
  const [sel, setSel] = useState("M13");
  const [cat, setCat] = useState("All");
  const [text, setText] = useState<Record<string, string>>({});
  const [size, setSize] = useState(0);
  const [webmOk, setWebmOk] = useState<boolean | null>(null);
  const { state, run, cancel } = useExport();

  const selected = mods.find((m) => m.id === sel) ?? mods[0]!;
  const catOf = (c: string) => c.split(" / ")[0]!;
  const cats = useMemo(() => ["All", ...Array.from(new Set(mods.map((m) => catOf(m.cat))))], [mods]);
  const hasText = sel in ANIM_TEXT_DEFAULTS;
  const cur = text[sel] ?? ANIM_TEXT_DEFAULTS[sel] ?? "";
  const opts = useMemo(() => (hasText && cur ? { text: cur } : {}), [hasText, cur]);
  const sz = MODULE_SIZES[size]!;

  // `?m=L01` opens the library on a module (the asset library links to modules this way).
  useEffect(() => { const m = new URLSearchParams(window.location.search).get("m"); if (m && Object.prototype.hasOwnProperty.call(PXMotion.modules, m)) setSel(m); }, []);

  const feature = useMotionCanvas(sel, { theme, speed, opts });
  useEffect(() => { webmSupported(sz.w, sz.h).then(setWebmOk); }, [sz.w, sz.h]);

  const snippet = `<canvas id="px"></canvas>\n<script src="/PrivexLabs/Source/px-motion.js"></script>\n\nPXMotion.mount(px, '${sel}', {\n  theme: '${theme}'${hasText ? `,\n  opts: { text: ${JSON.stringify(cur)} }` : ""}\n});`;
  const importSnippet = `import { PXMotion } from "@/motion";\nPXMotion.mount(canvas, '${sel}', { theme: '${theme}'${hasText ? `, opts: { text: ${JSON.stringify(cur)} }` : ""} });`;

  const exportPng = () => run("PNG", async () => {
    const t = feature.handle.current?.t ?? selected.dur * 0.5;
    const blob = await exportModulePng({ id: sel, W: sz.w, H: sz.h, theme, opts, t });
    return { blob, name: `PrivexLabs_Still_${sel}_${theme}_${sz.w}x${sz.h}.png` };
  });
  const exportWebm = () => run("WebM", async (signal, onProgress) => {
    const r = await exportModuleWebm({ id: sel, W: sz.w, H: sz.h, theme, opts }, { signal, onProgress: (p) => onProgress(p, `Encoding ${sel} · ${Math.round(p * 100)}%`) });
    // Cancel means no file. A partial file is kept only when a frame genuinely failed, and says so.
    if (signal.aborted || r.frames === 0) return null;
    return { blob: r.blob, name: `${moduleFileBase({ id: sel, W: sz.w, H: sz.h, theme })}${r.partial ? "_partial" : ""}.webm`, note: r.partial ? `Partial file: ${r.frames}/${r.total} frames (${r.error})` : undefined };
  });

  // The headless render script and the verifier call the same functions the buttons do.
  useEffect(() => {
    registerAutomation({ exportModule: async (a) => {
      const m = Object.prototype.hasOwnProperty.call(PXMotion.modules, a.id) ? PXMotion.modules[a.id] : undefined; if (!m) throw new Error(`Unknown module ${a.id}`);
      if (a.theme !== "dark" && a.theme !== "light" && a.theme !== "viridian") throw new Error(`Unknown theme ${String(a.theme)}`);
      if (a.format === "png") { const blob = await exportModulePng({ id: a.id, W: a.W, H: a.H, theme: a.theme }); (await import("@/export/download")).downloadBlob(blob, `PrivexLabs_Still_${a.id}_${a.theme}_${a.W}x${a.H}.png`); }
      else { const r = await exportModuleWebm({ id: a.id, W: a.W, H: a.H, theme: a.theme }); if (r.partial) throw new Error(r.error ?? "partial"); (await import("@/export/download")).downloadBlob(r.blob, `${moduleFileBase({ id: a.id, W: a.W, H: a.H, theme: a.theme })}.webm`); }
    } });
  }, []);

  const uiTheme = theme === "light" ? "light" : "dark";
  const gridRef = useRef<HTMLDivElement>(null);

  return (
    <div data-theme={uiTheme} className="ce-shell" style={{ minHeight: 0 }}>
      <div className="ce-max ce-stack" style={{ paddingBottom: "var(--space-6)" }}>
        <div className="ce-row">
          <div className="ce-stack" style={{ maxWidth: "52rem" }}>
            <span className="px-label ce-label-accent">{ANIM_HERO.label}</span>
            <h1 className="ce-display-2">{ANIM_HERO.title}</h1>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center" }}>
            <Seg value={theme} options={THEMES} onChange={setTheme} label="Palette" />
            <Seg value={speed} options={SPEEDS} onChange={setSpeed} label="Speed" />
          </div>
        </div>
        <p className="ce-lead">{ANIM_HERO.lead}</p>
      </div>

      <section className="ce-max" style={{ paddingTop: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "stretch" }}>
          <div style={{ flex: "2.2 1 560px", minWidth: 0, border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-2)", overflow: "hidden", background: "var(--color-surface-elevated)" }}>
            <canvas ref={feature.ref} className="ce-canvas" role="img" aria-label={`${selected.name} — featured module`} data-feature="1" />
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--color-border)" }}>
              <span className="px-label ce-primary">{selected.id} / {selected.cat}</span>
              <span className="px-label">Loop {selected.dur}s · ease cubic-bezier(.2,0,0,1)</span>
            </div>
          </div>
          <div className="ce-stack" style={{ flex: "1 1 300px", minWidth: 0 }}>
            <h2 className="ce-display-3" style={{ fontSize: "clamp(1.625rem, 2.6vw, 2.375rem)" }}>{selected.name}</h2>
            {selected.idea ? <p className="ce-serif" style={{ margin: 0, fontSize: "1.25rem", lineHeight: 1.4 }}>{selected.idea}</p> : null}
            <p className="ce-body">{selected.use}</p>
            {hasText ? (
              <label className="ce-field">
                <span className="px-label">Text override — new line = line break</span>
                <textarea className="ce-textarea" rows={3} value={cur} onChange={(e) => setText((s) => ({ ...s, [sel]: e.target.value }))} />
              </label>
            ) : null}
            <div className="ce-stack" style={{ gap: "var(--space-2)", marginTop: "auto" }}>
              <span className="px-label">Embed</span>
              <pre className="ce-pre" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", padding: "var(--space-3)", fontSize: ".75rem" }}>{snippet}</pre>
              <pre className="ce-pre" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", padding: "var(--space-3)", fontSize: ".75rem" }}>{importSnippet}</pre>
            </div>
            <div className="ce-stack" style={{ gap: "var(--space-2)", paddingTop: "var(--space-4)", borderTop: "1px solid var(--color-border)" }}>
              <span className="px-label">Export — {theme} · loop {selected.dur}s</span>
              <Seg value={size} options={MODULE_SIZES.map((s, i) => ({ value: i, label: s.label }))} onChange={setSize} label="Export size" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <button type="button" className="ce-btn ce-btn--primary" onClick={exportWebm} disabled={state.busy || webmOk === false} title={webmOk === false ? "WebM export needs a browser with WebCodecs (Chrome, Edge)" : undefined}>↓ WebM loop</button>
                <button type="button" className="ce-btn" onClick={exportPng} disabled={state.busy}>↓ PNG still</button>
                <button type="button" className="ce-btn" onClick={() => feature.handle.current?.restart()}>↺ Replay from 0</button>
              </div>
              {webmOk === false ? <p className="ce-hint">WebM export needs WebCodecs (Chrome or Edge). PNG stills work everywhere.</p> : null}
              <Progress p={state.p} label={state.label} onCancel={cancel} />
              {state.error ? <p className="ce-hint ce-danger" role="alert">{state.error}</p> : null}
              {state.note ? <p className="ce-hint">{state.note}</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="ce-max" style={{ paddingTop: "var(--space-5)", paddingBottom: "var(--space-3)", borderTop: "1px solid var(--color-divider)", display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "center" }}>
        <span className="px-label" style={{ marginRight: "var(--space-2)" }}>Filter</span>
        {cats.map((c) => (
          <button key={c} type="button" className="ce-chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            <span className="ce-mono" style={{ fontSize: ".6875rem", letterSpacing: ".06em", textTransform: "uppercase", fontWeight: 500 }}>{c} · {c === "All" ? mods.length : mods.filter((m) => catOf(m.cat) === c).length}</span>
          </button>
        ))}
      </section>

      <section className="ce-max" style={{ paddingTop: "var(--space-2)" }} ref={gridRef}>
        <div className="ce-grid ce-grid--cards-lg" style={{ gap: "var(--space-5)" }}>
          {mods.map((m) => (
            <button key={m.id} type="button" className="ce-card ce-card--flush" style={{ display: cat === "All" || catOf(m.cat) === cat ? "flex" : "none", textAlign: "left", cursor: "pointer", borderColor: m.id === sel ? "var(--color-brand-primary)" : undefined, color: "inherit" }}
              onClick={() => { setSel(m.id); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }} aria-pressed={m.id === sel}>
              <ModuleCanvas id={m.id} theme={theme} speed={speed} t0="random" label={`${m.id} ${m.name}`} />
              <span className="ce-card__body">
                <span style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)" }}><span className="px-label ce-label-accent">{m.id} / {m.cat}</span><span className="px-label">{m.dur}s</span></span>
                <span style={{ fontSize: "1.0625rem", fontWeight: 600, letterSpacing: "-.01em" }}>{m.name}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="ce-max ce-split" style={{ borderTop: "1px solid var(--color-divider)" }}>
        <div className="ce-split__lead" style={{ flexBasis: "260px" }}>
          <span className="px-label ce-label-accent">Timing tokens</span>
          <h3 className="ce-display-3" style={{ fontSize: "1.75rem" }}>Three speeds for UI. Three for film.</h3>
        </div>
        <div className="ce-split__body ce-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 0, borderTop: "1px solid var(--color-border)" }}>
          {TIMING_TOKENS.map((t) => (
            <div key={t.v} className="ce-stack" style={{ gap: "var(--space-1)", padding: "var(--space-4) var(--space-1)", borderBottom: "1px solid var(--color-border)" }}>
              <span className="ce-mono ce-primary" style={{ fontSize: ".8125rem" }}>{t.v}</span>
              <span style={{ fontSize: ".9375rem", fontWeight: 600 }}>{t.n}</span>
              <span className="ce-card__text" style={{ fontSize: ".8125rem" }}>{t.d}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
