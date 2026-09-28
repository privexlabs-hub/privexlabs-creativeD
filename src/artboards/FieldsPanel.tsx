"use client";

/** One textarea per artboard text — the replacement for the canvas's click-to-edit. */
export function FieldsPanel({ fields, labels, rows = {}, onChange, onReset, edited }: {
  fields: Record<string, string>; labels: Record<string, string>; rows?: Record<string, number>;
  onChange: (k: string, v: string) => void; onReset?: () => void; edited?: boolean;
}) {
  return (
    <div className="ce-stack" style={{ gap: "var(--space-4)" }}>
      <span style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)", flexWrap: "wrap" }}>
        <span className="px-label">Text</span>
        <span className="px-label ce-muted">*word* = highlight · new line = break</span>
      </span>
      {Object.keys(fields).map((k) => (
        <label key={k} className="ce-field">
          <span className="ce-field__name">{labels[k] ?? k}</span>
          <textarea className="ce-textarea" rows={rows[k] ?? Math.min(6, Math.max(1, Math.ceil((fields[k]?.length ?? 0) / 48)))} value={fields[k] ?? ""} onChange={(e) => onChange(k, e.target.value)} />
        </label>
      ))}
      {onReset ? <button type="button" className="ce-btn ce-btn--quiet" style={{ alignSelf: "flex-start" }} onClick={onReset} disabled={!edited}>↺ Reset text</button> : null}
    </div>
  );
}
