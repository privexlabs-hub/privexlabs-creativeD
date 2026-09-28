import type { ReactNode } from "react";
import type { ManifestRow } from "@/content/manifest.generated";

/** One asset-manifest row as a card (Creative Engine §10). `children` adds live links below the facts. */
export function ManifestCard({ a, children }: { a: ManifestRow; children?: ReactNode }) {
  return (
    <div className="ce-card" style={{ gap: "var(--space-3)" }}>
      <span style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)" }}>
        <span className="px-label ce-label-accent">{a.group} / {a.campaign}</span>
        <span className="px-label" style={{ color: /Finished/.test(a.editable) ? undefined : "var(--color-brand-primary)" }}>{a.editable}</span>
      </span>
      <span style={{ fontSize: "1.1875rem", fontWeight: 700, letterSpacing: "-.01em" }}>{a.name}</span>
      <span className="ce-card__text">{a.purpose}</span>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 6rem) 1fr", gap: "var(--space-1) var(--space-3)", fontSize: ".8125rem", lineHeight: 1.45, paddingTop: "var(--space-3)", borderTop: "1px solid var(--color-divider)" }}>
        <span className="px-label">Platform</span><span>{a.platform}</span>
        <span className="px-label">Format</span><span>{a.format}</span>
        <span className="px-label">Size</span><span className="ce-mono" style={{ fontSize: ".75rem" }}>{a.dims}</span>
        <span className="px-label">Duration</span><span>{a.duration}</span>
        <span className="px-label">Use</span><span>{a.use}</span>
        <span className="px-label">CTA</span><span>{a.cta}</span>
        <span className="px-label">Source</span><span className="ce-mono" style={{ fontSize: ".71875rem", wordBreak: "break-word" }}>{a.source}</span>
        <span className="px-label">Exports</span><span className="ce-mono" style={{ fontSize: ".71875rem", wordBreak: "break-word" }}>{a.exports}</span>
      </div>
      {children}
    </div>
  );
}
