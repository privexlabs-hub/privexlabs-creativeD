"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PXMotion, type Theme } from "@/motion";
import { MODULE_SIZES } from "@/content/engine";
import { downloadBlob } from "@/export/download";
import { exportModuleMp4, exportModulePng, exportModuleWebm, moduleFileBase } from "@/export/module-export";
import { recorderSupported, webmSupported } from "@/export/capability";
import { Seg } from "./Seg";

/**
 * Shared download state for the hub's behaviour cards and metaphor rows: one size picker,
 * one status line, one export at a time — the source canvas's `exportMod(id, fmt)`.
 */
interface Ctx { size: number; setSize: (i: number) => void; busy: string | null; error: string | null; go: (id: string, fmt: "PNG" | "WEBM" | "MP4") => void; can: { WEBM: boolean | null; MP4: boolean | null } }
const DownloadsCtx = createContext<Ctx | null>(null);

export function ModuleDownloadsProvider({ theme, children }: { theme: Theme; children: ReactNode }) {
  const [size, setSize] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // What this browser can make at the chosen size — probed, so an unsupported button is disabled
  // up front instead of failing after the click.
  const [can, setCan] = useState<{ WEBM: boolean | null; MP4: boolean | null }>({ WEBM: null, MP4: null });
  useEffect(() => {
    let on = true; const sz = MODULE_SIZES[size]!;
    webmSupported(sz.w, sz.h).then((ok) => { if (on) setCan({ WEBM: ok, MP4: recorderSupported() }); });
    return () => { on = false; };
  }, [size]);
  // Leaving the page abandons a running export: it stops, and nothing downloads later.
  const live = useRef({ mounted: true, ac: null as AbortController | null });
  useEffect(() => { const l = live.current; l.mounted = true; return () => { l.mounted = false; l.ac?.abort(); }; }, []);
  const go = useCallback(async (id: string, fmt: "PNG" | "WEBM" | "MP4") => {
    if (busy) return;
    const m = PXMotion.modules[id]; if (!m) return;
    const sz = MODULE_SIZES[size]!; const a = { id, W: sz.w, H: sz.h, theme };
    const base = moduleFileBase(a);
    setError(null); setBusy(`${id} · ${fmt} · 0%`);
    // Progress in 5% steps: one re-render per step, not per frame (MP4 records in real time).
    let lastQ = -1;
    const prog = (p: number) => { const q = Math.floor(p * 20) * 5; if (q !== lastQ && live.current.mounted) { lastQ = q; setBusy(`${id} · ${fmt} · ${q}%`); } };
    const ac = new AbortController(); live.current.ac = ac;
    const save = (blob: Blob, name: string) => { if (live.current.mounted && !ac.signal.aborted) downloadBlob(blob, name); };
    try {
      if (fmt === "PNG") save(await exportModulePng(a), `${base}.png`);
      else if (fmt === "WEBM") { const r = await exportModuleWebm(a, { onProgress: prog, signal: ac.signal }); if (r.frames > 0) save(r.blob, `${base}${r.partial ? "_partial" : ""}.webm`); if (r.partial && live.current.mounted) setError(r.error ?? "Partial file"); }
      else { const r = await exportModuleMp4(a, prog, ac.signal); if (r) save(r.blob, `${base}.${r.ext}`); }
    } catch (e) { if (live.current.mounted) setError(e instanceof Error ? e.message : String(e)); }
    live.current.ac = null;
    if (live.current.mounted) setBusy(null);
  }, [busy, size, theme]);
  const value = useMemo(() => ({ size, setSize, busy, error, go, can }), [size, busy, error, go, can]);
  return <DownloadsCtx.Provider value={value}>{children}</DownloadsCtx.Provider>;
}

export function useModuleDownloads() {
  const c = useContext(DownloadsCtx); if (!c) throw new Error("ModuleDownloadsProvider missing");
  return c;
}

export function DownloadSizePicker({ themeLabel }: { themeLabel: string }) {
  const { size, setSize, busy, error } = useModuleDownloads();
  return (
    <div className="ce-stack" style={{ gap: "var(--space-2)", alignItems: "flex-end" }}>
      <span className="px-label">Download size · {themeLabel} theme</span>
      <Seg value={size} options={MODULE_SIZES.map((s, i) => ({ value: i, label: s.label }))} onChange={setSize} label="Download size" />
      <span className="ce-hint" role="status">{busy ? `Exporting ${busy} — keep this tab open` : "PNG still · WebM loop · MP4 (real-time)"}</span>
      {error ? <span className="ce-hint ce-danger" role="alert">{error}</span> : null}
    </div>
  );
}

export function ModuleDownloadButtons({ id, stretch = false }: { id: string; stretch?: boolean }) {
  const { go, busy, can } = useModuleDownloads();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-1)", marginTop: "var(--space-2)" }}>
      {(["PNG", "WEBM", "MP4"] as const).map((f) => (
        <button key={f} type="button" className="ce-btn ce-btn--sm" style={stretch ? { flex: 1 } : undefined}
          disabled={!!busy || (f !== "PNG" && can[f] === false)} title={f !== "PNG" && can[f] === false ? (f === "WEBM" ? "WebM needs a browser with WebCodecs (Chrome, Edge)" : "This browser cannot record a canvas") : undefined}
          onClick={() => go(id, f)} aria-label={`Download ${id} as ${f}`}>↓ {f}</button>
      ))}
    </div>
  );
}
