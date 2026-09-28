"use client";

/** Privex-specific components, from _ds_bundle.js (components/privex/*.jsx). */

import type { ReactNode } from "react";
import { Badge, Card, Tag, type BadgeTone } from "./core";

/* -------------------------------------------------------- SystemDiagram */

export type DiagramNode = {
  id: string; label: string; sub?: string; x: number; y: number;
  w?: number; h?: number; tone?: "default" | "brand" | "muted" | "accent";
};
export type DiagramEdge = { from: string; to: string; label?: string; signal?: boolean };

const NODE_TONES = {
  default: { fill: "var(--color-surface-elevated)", stroke: "var(--color-border-strong)", text: "var(--color-text-primary)" },
  brand: { fill: "var(--color-brand-primary)", stroke: "var(--color-brand-primary)", text: "#F2F7F4" },
  muted: { fill: "var(--color-surface-muted)", stroke: "var(--color-border)", text: "var(--color-text-secondary)" },
  accent: { fill: "var(--color-surface-elevated)", stroke: "var(--brass-500)", text: "var(--color-brand-accent-ink)" },
} as const;

export function SystemDiagram({ nodes = [], edges = [], width = 640, height = 240, animated = false }: {
  nodes?: DiagramNode[]; edges?: DiagramEdge[]; width?: number; height?: number; animated?: boolean;
}) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", fontFamily: "var(--font-mono)" }} role="img" aria-label="System diagram">
      {edges.map((e, i) => {
        const a = byId[e.from];
        const b = byId[e.to];
        if (!a || !b) return null;
        const ax = a.x + (a.w ?? 110);
        const ay = a.y + (a.h ?? 36) / 2;
        const bx = b.x;
        const by = b.y + (b.h ?? 36) / 2;
        const mid = (ax + bx) / 2;
        const d = ay === by ? `M${ax} ${ay} H${bx}` : `M${ax} ${ay} H${mid} V${by} H${bx}`;
        const stroke = e.signal ? "var(--brass-500)" : "var(--viridian-500)";
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={stroke} strokeWidth="1.5"
                  strokeDasharray={e.signal || animated ? "6 6" : undefined}
                  style={animated ? { animation: "pxflow 1.2s linear infinite" } : undefined} />
            <path d={`M${bx - 6} ${by - 4} L${bx} ${by} L${bx - 6} ${by + 4}`} fill="none" stroke={stroke} strokeWidth="1.5" />
            {e.label ? <text x={mid} y={Math.min(ay, by) - 8} textAnchor="middle" fontSize="8.5" letterSpacing=".06em" fill="var(--color-text-muted)">{e.label.toUpperCase()}</text> : null}
          </g>
        );
      })}
      {nodes.map((n) => {
        const tone = NODE_TONES[n.tone ?? "default"];
        const w = n.w ?? 110;
        const h = n.h ?? 36;
        return (
          <g key={n.id}>
            <rect x={n.x} y={n.y} width={w} height={h} rx="4" fill={tone.fill} stroke={tone.stroke} strokeWidth="1.5" />
            <text x={n.x + w / 2} y={n.y + h / 2 + (n.sub ? -2 : 3)} textAnchor="middle" fontSize="9.5" letterSpacing=".06em" fill={tone.text}>{n.label.toUpperCase()}</text>
            {n.sub ? <text x={n.x + w / 2} y={n.y + h / 2 + 10} textAnchor="middle" fontSize="7.5" letterSpacing=".05em" fill={n.tone === "brand" ? "#AFD6C9" : "var(--color-text-muted)"}>{n.sub}</text> : null}
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------ ProductLifecycle */

const DEFAULT_STAGES = ["Idea", "Experiment", "Prototype", "Pilot", "Evaluate", "Iterate", "Scale"];

export function ProductLifecycle({ stages = DEFAULT_STAGES, current, stopped = false }: {
  stages?: string[]; current?: string; stopped?: boolean;
}) {
  const ci = current ? stages.indexOf(current) : -1;
  return (
    <div className="os-scroller">
      <div style={{ display: "flex", alignItems: "flex-start", fontFamily: "var(--font-mono)", minWidth: 460 }}>
        {stages.map((s, i) => {
          const state = i < ci ? "done" : i === ci ? "current" : "next";
          const last = i === stages.length - 1;
          const color = state === "current"
            ? (stopped && last ? "var(--color-danger)" : "var(--color-brand-primary)")
            : state === "done" ? "var(--viridian-400)" : "var(--color-border-strong)";
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", flex: last ? "none" : 1, minWidth: 0 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                <span style={{ width: 12, height: 12, borderRadius: 2, background: state === "next" ? "transparent" : color, border: `1.5px solid ${color}`, boxSizing: "border-box" }} />
                <span style={{
                  fontSize: 9.5, letterSpacing: ".07em", textTransform: "uppercase",
                  color: state === "next" ? "var(--color-text-muted)" : "var(--color-text-primary)",
                  fontWeight: state === "current" ? 600 : 400, whiteSpace: "nowrap",
                }}>{s}</span>
              </div>
              {!last ? <span style={{ flex: 1, height: 0, borderTop: `1.5px ${i < ci ? "solid var(--viridian-400)" : "dashed var(--color-border-strong)"}`, margin: "6px 8px 0", alignSelf: "flex-start" }} /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- ModelCard */

export function ModelCard({
  name, version, task, base, languages = [], status = "Deployed", statusTone = "success", metrics = [],
}: {
  name: string; version?: string; task?: string; base?: string; languages?: string[];
  status?: string; statusTone?: BadgeTone; metrics?: { label: string; value: string }[];
}) {
  return (
    <Card label="Model" index={version} interactive>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 600, color: "var(--color-text-primary)" }}>{name}</span>
        <Badge tone={statusTone} dot>{status}</Badge>
      </div>
      <p style={{ fontSize: 13.5, color: "var(--color-text-secondary)", margin: "6px 0 10px" }}>
        {task}{base ? <span style={{ color: "var(--color-text-muted)" }}> · base: {base}</span> : null}
      </p>
      {languages.length ? (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: metrics.length ? 12 : 0 }}>
          {languages.map((l) => <Tag key={l}>{l}</Tag>)}
        </div>
      ) : null}
      {metrics.length ? (
        <div style={{ display: "flex", borderTop: "1px solid var(--color-divider)", paddingTop: 10 }}>
          {metrics.map((m, i) => (
            <div key={m.label} style={{ flex: 1, borderLeft: i ? "1px solid var(--color-divider)" : "none", paddingLeft: i ? 12 : 0 }}>
              <div className="px-label" style={{ fontSize: 9.5 }}>{m.label}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 17, fontVariantNumeric: "tabular-nums", marginTop: 2 }}>{m.value}</div>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

/* ---------------------------------------------------------- ResearchCard */

export function ResearchCard({
  category = "Research", index, title, summary, date, readTime, authors = [], footer,
}: {
  category?: string; index?: string; title: string; summary?: string;
  date?: string; readTime?: string; authors?: string[]; footer?: ReactNode;
}) {
  return (
    <Card label={category} index={index} interactive>
      <div style={{ fontFamily: "var(--font-serif)", fontSize: 21, lineHeight: 1.25, fontWeight: 500, color: "var(--color-text-primary)" }}>{title}</div>
      {summary ? <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--color-text-secondary)", marginTop: 8 }}>{summary}</p> : null}
      {date || readTime || authors.length || footer ? (
        <div style={{ display: "flex", gap: 10, alignItems: "baseline", borderTop: "1px solid var(--color-divider)", marginTop: 14, paddingTop: 10, flexWrap: "wrap" }}>
          {date ? <span className="px-label" style={{ fontSize: 9.5 }}>{date}</span> : null}
          {readTime ? <span className="px-label" style={{ fontSize: 9.5 }}>· {readTime}</span> : null}
          {authors.length ? <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--color-text-muted)" }}>{authors.join(", ")}</span> : null}
          {footer}
        </div>
      ) : null}
    </Card>
  );
}
