"use client";

import Link from "next/link";
import { ArtboardStage } from "@/artboards/ArtboardStage";
import { CampaignHero } from "@/artboards/campaigns";
import { CAMPAIGNS, CAMPAIGN_FORMATS, CAMPAIGN_THEMES, copyOf } from "@/artboards/campaigns/data";
import { useArtboardFields } from "@/artboards/store";
import { CampaignConcept } from "./CampaignConcept";
import type { Campaign } from "@/artboards/campaigns/data";

function CampaignBlock({ c }: { c: Campaign }) {
  const { fields } = useArtboardFields(c.id, copyOf(c));
  return (
    <section className="ce-section" aria-labelledby={`h-${c.id}`}>
      <div className="ce-max ce-stack" style={{ gap: "var(--space-6)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3) var(--space-6)", alignItems: "baseline" }}>
          <span className="ce-mono ce-label-accent" style={{ fontSize: "1rem", padding: "var(--space-1) var(--space-3)", border: "1px solid var(--color-brand-accent)", borderRadius: "var(--radius-1)" }}>{c.code}</span>
          <h2 id={`h-${c.id}`} className="ce-display-3">{c.name}</h2>
          <span className="ce-mono ce-secondary" style={{ fontSize: ".875rem" }}>{c.pillar}</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 360px", minWidth: 0 }}><CampaignConcept c={c} compact /></div>
          <div className="ce-stack" style={{ flex: "1.5 1 480px", minWidth: 0, gap: "var(--space-3)" }}>
            <span className="px-label">Hero · 1920×1080 · {CAMPAIGN_FORMATS[0]!.platform}</span>
            <div style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-1)", overflow: "hidden" }}>
              <ArtboardStage w={1920} h={1080} maxHeightPx={520}>
                <CampaignHero c={fields} palette={CAMPAIGN_THEMES[c.t]} module={c.m} live code={c.code} />
              </ArtboardStage>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              <Link href={`/campaigns/${c.id}/`} className="ce-btn ce-btn--primary">Open all six formats →</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CampaignsIndex() {
  return (
    <>
      <section className="ce-max ce-stack" style={{ gap: "var(--space-5)" }}>
        <span className="px-label ce-label-accent">PRIVEXLABS / CAMPAIGNS 2026 — FINISHED CREATIVE</span>
        <h1 className="ce-display-2">Three campaigns. One idea each.</h1>
        <p className="ce-lead">Every campaign ships as one system: concept, hero, square, portrait, story, LinkedIn and end card. Each format is composed for its platform, not cropped. Visuals are live loops, and the motion versions follow the cut scripts.</p>
      </section>
      {CAMPAIGNS.map((c) => <CampaignBlock key={c.id} c={c} />)}
    </>
  );
}
