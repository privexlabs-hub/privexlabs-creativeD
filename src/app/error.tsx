"use client";

import { useEffect } from "react";

/**
 * The last line of defence for a page that fails to render. Saved edits are the most likely
 * cause a reader can act on, so besides retrying, they can clear this site's saved state.
 */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const clearSaved = () => {
    try { Object.keys(localStorage).filter((k) => k.startsWith("pxl-")).forEach((k) => localStorage.removeItem(k)); } catch { /* storage unavailable */ }
    window.location.reload();
  };
  return (
    <section className="ce-max ce-stack" style={{ gap: "var(--space-4)", maxWidth: "44rem" }} role="alert">
      <span className="px-label ce-label-accent">Something went wrong</span>
      <h1 className="ce-display-3">This page could not be shown.</h1>
      <p className="ce-body">Try again. If it keeps failing, text saved in this browser may be damaged; clearing it restores the defaults (your edits on this site are lost).</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <button type="button" className="ce-btn ce-btn--primary" onClick={reset}>Try again</button>
        <button type="button" className="ce-btn" onClick={clearSaved}>Clear saved edits and reload</button>
      </div>
    </section>
  );
}
