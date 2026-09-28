import type { Campaign } from "@/artboards/campaigns/data";

/** The canvas's concept card: the idea, the four brief answers, the metaphor, sound and the 15 s cut script. */
export function CampaignConcept({ c, compact = false }: { c: Campaign; compact?: boolean }) {
  const cells: [string, string, boolean?][] = [["What is it about", c.about], ["Why care", c.care], ["Remember", c.remember, true], ["Do next", `${c.cta} → ${c.url}`], ["Metaphor / module", c.metaphor], ["Sound", c.sound]];
  return (
    <div className="ce-card" style={{ gap: "var(--space-6)", padding: "clamp(1.25rem, 3vw, 2.5rem)" }}>
      <span className="px-label ce-label-accent">Concept</span>
      <p className="ce-serif" style={{ margin: 0, fontSize: "clamp(1.375rem, 2.6vw, 2.25rem)", lineHeight: 1.18 }}>{c.idea}</p>
      <div className="ce-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 15rem), 1fr))", gap: "var(--space-5) var(--space-7)", borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-5)" }}>
        {cells.map(([k, v, hi]) => (
          <div key={k} className="ce-stack" style={{ gap: "var(--space-2)" }}>
            <span className="px-label">{k}</span>
            <span style={{ fontSize: "1rem", lineHeight: 1.4, fontWeight: hi ? 600 : undefined, color: hi ? "var(--color-brand-primary)" : undefined }}>{v}</span>
          </div>
        ))}
      </div>
      {compact ? null : (
        <div className="ce-stack" style={{ gap: "var(--space-2)", borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-5)" }}>
          <span className="px-label">Cut script — 15s (short) / 30s (long = 15s + brand film scenes 03–04)</span>
          {c.cut.map((s) => (
            <div key={s.t} style={{ display: "grid", gridTemplateColumns: "minmax(4rem, 7.5rem) 1fr", gap: "var(--space-5)", fontSize: "1rem", lineHeight: 1.4, padding: "var(--space-2) 0", borderBottom: "1px solid var(--color-border)" }}>
              <span className="ce-mono ce-label-accent">{s.t}</span><span>{s.d}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
