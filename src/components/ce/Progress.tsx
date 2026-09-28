"use client";

/**
 * A hairline progress bar with a mono status line. `p` in 0–1; hidden when idle.
 * The visible line can change every frame (frame counts, time left); what a screen reader
 * hears is a separate live region that only changes in 10% steps.
 */
export function Progress({ p, label, onCancel }: { p: number | null; label?: string; onCancel?: () => void }) {
  if (p == null) return null;
  const pct = Math.round(p * 100);
  return (
    <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
      <div className="ce-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(pct / 10) * 10}><span style={{ width: `${pct}%` }} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-3)", alignItems: "center" }}>
        <span className="px-label" aria-hidden="true">{label ?? `${pct}%`}</span>
        <span className="ce-visually-hidden" role="status" aria-live="polite" data-progress-live="">{`${Math.floor(pct / 10) * 10}%`}</span>
        {onCancel ? <button type="button" className="ce-btn ce-btn--sm ce-btn--quiet" onClick={onCancel}>Cancel</button> : null}
      </div>
    </div>
  );
}
