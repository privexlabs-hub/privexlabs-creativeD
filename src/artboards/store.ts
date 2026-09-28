"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Artboard copy edits, persisted per artboard in this browser. The canvas edited text in
 * place; here every text is a field, and an edit on a detail page shows on the index too.
 */
const KEY = "pxl-artboards-v1";
type Store = Record<string, Record<string, string>>;
const EVENT = "pxl-artboards-change";

const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
/** Stored edits, keeping only { artboard: { field: text } } — anything else in storage is ignored. */
function read(): Store {
  let raw: unknown;
  try { raw = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
  if (!isPlain(raw)) return {};
  const out: Store = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!isPlain(v)) continue;
    out[k] = Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string")) as Record<string, string>;
  }
  return out;
}
const own = (s: Store, k: string) => (Object.prototype.hasOwnProperty.call(s, k) ? s[k] : undefined);
function write(s: Store) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota / private */ } window.dispatchEvent(new Event(EVENT)); }

export function useArtboardFields<T extends Record<string, string>>(key: string, defaults: T) {
  const [edits, setEdits] = useState<Partial<T>>({});
  useEffect(() => {
    const load = () => setEdits((own(read(), key) ?? {}) as Partial<T>);
    load();
    window.addEventListener(EVENT, load); window.addEventListener("storage", load);
    return () => { window.removeEventListener(EVENT, load); window.removeEventListener("storage", load); };
  }, [key]);
  const fields = { ...defaults, ...edits } as T;
  const setField = useCallback((k: keyof T & string, v: string) => { const s = read(); s[key] = { ...(own(s, key) ?? {}), [k]: v }; write(s); }, [key]);
  const reset = useCallback(() => { const s = read(); delete s[key]; write(s); }, [key]);
  const edited = Object.keys(edits).length > 0;
  return { fields, setField, reset, edited };
}

/** Read every stored edit for a set of keys at once (index pages that export many artboards). */
export function readArtboardEdits(key: string): Record<string, string> { return own(read(), key) ?? {}; }
