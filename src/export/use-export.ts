"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { downloadBlob } from "./download";

export interface ExportState { busy: boolean; p: number | null; label: string; error: string | null; note: string | null }
const IDLE: ExportState = { busy: false, p: null, label: "", error: null, note: null };

/**
 * One busy-state for any export button: runs a job that returns a blob, downloads it, reports
 * progress, and exposes a cancel. Errors are surfaced in the UI rather than the console — an
 * export that silently produces nothing is the failure mode the source canvas had.
 *
 * A job belongs to its page. Cancel, or leaving the page, aborts it, and nothing downloads
 * afterwards — not a partial render, not a zip that finished packing a moment later.
 */
export function useExport() {
  const [state, setState] = useState<ExportState>(IDLE);
  const abort = useRef<AbortController | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; abort.current?.abort(); };
  }, []);

  const run = useCallback(async (label: string, job: (signal: AbortSignal, onProgress: (p: number, text?: string) => void) => Promise<{ blob: Blob; name: string; note?: string } | null>) => {
    if (abort.current) return;
    const ac = new AbortController(); abort.current = ac;
    const set = (s: ExportState | ((s: ExportState) => ExportState)) => { if (mounted.current) setState(s); };
    set({ busy: true, p: 0, label, error: null, note: null });
    try {
      const r = await job(ac.signal, (p, text) => { if (!ac.signal.aborted) set((s) => ({ ...s, p, label: text ?? `${label} · ${Math.round(p * 100)}%` })); });
      if (ac.signal.aborted || !mounted.current) { set(IDLE); return; }
      if (r) { downloadBlob(r.blob, r.name); set({ ...IDLE, note: r.note ?? null }); }
      else set(IDLE);
    } catch (e) {
      // A cancelled job may reject on its way out (an aborted fetch); that is not an error.
      set(ac.signal.aborted ? IDLE : { ...IDLE, error: e instanceof Error ? e.message : String(e) });
    } finally { abort.current = null; }
  }, []);

  const cancel = useCallback(() => abort.current?.abort(), []);
  return { state, run, cancel };
}
