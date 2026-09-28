"use client";

/** Data components, transcribed from _ds_bundle.js (components/data/*.jsx). */

import type { ReactNode } from "react";

export type DeltaTone = "positive" | "negative" | "neutral";

export type StatProps = {
  label: string; value: string; unit?: string;
  delta?: string; deltaTone?: DeltaTone; note?: string;
};

export function Stat({ label, value, unit, delta, deltaTone = "neutral", note }: StatProps) {
  const deltaColor = {
    positive: "var(--color-success)",
    negative: "var(--color-danger)",
    neutral: "var(--color-text-muted)",
  }[deltaTone];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontFamily: "var(--font-sans)", minWidth: 0 }}>
      <span className="px-label">{label}</span>
      <span style={{
        fontFamily: "var(--font-mono)", fontSize: "var(--text-data-size)", lineHeight: "var(--text-data-line)",
        fontVariantNumeric: "tabular-nums", color: "var(--color-text-primary)", overflowWrap: "anywhere",
      }}>
        {value}
        {unit ? <span style={{ fontSize: 13, color: "var(--color-text-muted)", marginLeft: 6 }}>{unit}</span> : null}
      </span>
      {delta || note ? (
        <span style={{ fontSize: 12.5, fontFamily: "var(--font-mono)" }}>
          {delta ? <span style={{ color: deltaColor }}>{delta}</span> : null}
          {note ? <span style={{ color: "var(--color-text-muted)" }}> {note}</span> : null}
        </span>
      ) : null}
    </div>
  );
}

/**
 * A hairline grid of stats. `columns` is the desktop count; below the tablet
 * breakpoint the grid falls to two and then one, because a four-up metric row
 * at 320px is four unreadable columns rather than four metrics.
 */
export function MetricGrid({ metrics = [], columns = 4 }: { metrics?: StatProps[]; columns?: number }) {
  return (
    <div
      className="os-metricgrid"
      style={{ ["--os-metric-cols" as string]: String(columns) }}
    >
      {metrics.map((m, i) => <div key={`${m.label}-${i}`} className="os-metricgrid__cell"><Stat {...m} /></div>)}
    </div>
  );
}

export function CodeBlock({ title, lang, code, children }: {
  title?: string; lang?: string; code?: string; children?: ReactNode;
}) {
  return (
    <div style={{ background: "var(--color-foundation)", borderRadius: "var(--radius-2)", overflow: "hidden", fontFamily: "var(--font-mono)" }}>
      {title || lang ? (
        <div style={{
          display: "flex", justifyContent: "space-between", padding: "8px 14px",
          borderBottom: "1px solid rgba(255,255,255,.08)", fontSize: 10.5, letterSpacing: ".07em",
          textTransform: "uppercase", color: "#77837C",
        }}>
          <span>{title}</span><span style={{ color: "#D8A945" }}>{lang}</span>
        </div>
      ) : null}
      <pre style={{ margin: 0, padding: "14px 16px", fontSize: "var(--text-code-size)", lineHeight: 1.65, color: "#C8D2CB", overflowX: "auto" }}>
        {code ?? children}
      </pre>
    </div>
  );
}

export type Column<Row> = { key: string; label: string; numeric?: boolean; render?: (row: Row) => ReactNode };

/**
 * Wrapped in its own horizontal scroller: the design system's responsive rule
 * is that dashboard tables scroll rather than reflow, so the page never gains
 * a sideways scrollbar because of one wide table.
 */
export function DataTable<Row extends Record<string, unknown>>({ columns = [], rows = [], hover = true, minWidth = 640 }: {
  columns?: Column<Row>[]; rows?: Row[]; hover?: boolean; minWidth?: number;
}) {
  return (
    <div className="os-scroller">
      <table className={`px-table${hover ? " px-table--hover" : ""}`} style={{ minWidth }}>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={c.numeric ? "px-num" : ""}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c.key} className={c.numeric ? "px-num" : ""}>
                  {c.render ? c.render(r) : (r[c.key] as ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
