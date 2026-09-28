"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArtboardStage } from "@/artboards/ArtboardStage";
import { CAMPAIGN_ARTBOARDS } from "@/artboards/campaigns";
import { CAMPAIGN_BY_ID, CAMPAIGN_FIELD_LABELS, CAMPAIGN_FORMATS, CAMPAIGN_THEMES, CAMPAIGNS, campaignFileName, copyOf, pascal, type CampaignCopy, type FormatKey } from "@/artboards/campaigns/data";
import { useArtboardFields } from "@/artboards/store";
import { FieldsPanel } from "@/artboards/FieldsPanel";
import { captureOne, captureZip } from "@/artboards/capture";
import { registerAutomation } from "@/automation";
import { CampaignConcept } from "./CampaignConcept";
import { Toggle } from "./Toggle";
import { Progress } from "./Progress";

export function CampaignDetail({ id }: { id: string }) {
  const c = CAMPAIGN_BY_ID[id]!;
  const palette = CAMPAIGN_THEMES[c.t];
  const { fields, setField, reset, edited } = useArtboardFields<CampaignCopy>(c.id, copyOf(c));
  const [motion, setMotion] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const [prog, setProg] = useState<{ p: number; label: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const nodes = useRef<Partial<Record<FormatKey, HTMLDivElement | null>>>({});
  const nodeOf = (k: FormatKey) => nodes.current[k]?.firstElementChild as HTMLElement | null;

  const run = useCallback(async (job: () => Promise<void>) => {
    setErr(null); setCapturing(true);
    try { await job(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    setCapturing(false); setProg(null);
  }, []);
  const one = (k: FormatKey) => run(async () => { const f = CAMPAIGN_FORMATS.find((x) => x.key === k)!; const n = nodeOf(k); if (!n) throw new Error("Artboard not mounted"); setProg({ p: 0.5, label: `Rendering ${f.name}` }); await captureOne(n, campaignFileName(c, f)); });
  const all = () => run(async () => {
    const items = CAMPAIGN_FORMATS.map((f) => ({ node: nodeOf(f.key) as HTMLElement, name: campaignFileName(c, f) })).filter((x) => x.node);
    await captureZip(items, `PrivexLabs_Campaign_${c.code}_${pascal(c.name)}_6-formats.zip`, (d, t) => setProg({ p: d / t, label: `Rendering ${d}/${t}` }));
  });

  useEffect(() => {
    registerAutomation({ exportArtboard: async ({ key }) => {
      const k = key.replace(`${c.code}-`, "") as FormatKey; const f = CAMPAIGN_FORMATS.find((x) => x.key === k);
      if (!f || !key.startsWith(c.code)) throw new Error(`This page renders ${c.code}, not ${key}`);
      setCapturing(true);
      try { const n = nodes.current[k]?.firstElementChild as HTMLElement | null; if (!n) throw new Error("Artboard not mounted"); await captureOne(n, campaignFileName(c, f)); }
      finally { setCapturing(false); }
    } });
  }, [c]);

  const others = CAMPAIGNS.filter((x) => x.id !== c.id);
  return (
    <>
      <section className="ce-max ce-stack" style={{ gap: "var(--space-6)" }}>
        <Link href="/campaigns/" className="px-label ce-textlink">← All campaigns</Link>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3) var(--space-6)", alignItems: "baseline" }}>
          <span className="ce-mono ce-label-accent" style={{ fontSize: "1rem", padding: "var(--space-1) var(--space-3)", border: "1px solid var(--color-brand-accent)", borderRadius: "var(--radius-1)" }}>{c.code}</span>
          <h1 className="ce-display-2">{c.name}</h1>
          <span className="ce-mono ce-secondary" style={{ fontSize: ".875rem" }}>{c.pillar}</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7)", alignItems: "flex-start" }}>
          <div style={{ flex: "1.4 1 480px", minWidth: 0 }}><CampaignConcept c={c} /></div>
          <div className="ce-stack" style={{ flex: "1 1 300px", minWidth: 0, gap: "var(--space-5)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              <Toggle on={motion} onChange={setMotion} label="Motion" />
              <button type="button" className="ce-btn ce-btn--primary" onClick={all} disabled={capturing}>↓ All 6 formats (zip)</button>
            </div>
            <Progress p={prog?.p ?? null} label={prog?.label} />
            {err ? <p className="ce-hint ce-danger" role="alert">{err}</p> : null}
            <FieldsPanel fields={fields} labels={CAMPAIGN_FIELD_LABELS} onChange={(k, v) => setField(k as keyof CampaignCopy, v)} onReset={reset} edited={edited} />
          </div>
        </div>
      </section>
      {CAMPAIGN_FORMATS.map((f) => {
        const Art = CAMPAIGN_ARTBOARDS[f.key];
        return (
          <section key={f.key} className="ce-section">
            <div className="ce-max ce-stack" style={{ gap: "var(--space-3)" }}>
              <div className="ce-row" style={{ alignItems: "center" }}>
                <h2 className="px-label" style={{ margin: 0 }}>{f.name} · {f.w}×{f.h} · {f.platform}</h2>
                <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                  <button type="button" className="ce-btn" onClick={() => one(f.key)} disabled={capturing}>↓ PNG</button>
                  <a className="ce-btn ce-btn--quiet" href={`/PrivexLabs/Campaigns/${c.code}/${campaignFileName(c, f)}`} download>↓ As published</a>
                </div>
              </div>
              <div style={{ background: "var(--color-surface-muted)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-1)", padding: "var(--space-3)" }}>
                <ArtboardStage w={f.w} h={f.h} maxHeightVh={f.h > f.w ? 80 : 70} nodeRef={{ get current() { return nodes.current[f.key] ?? null; }, set current(n) { nodes.current[f.key] = n; } }}>
                  <Art c={fields} palette={palette} module={c.m} live={motion && !capturing} code={c.code} />
                </ArtboardStage>
              </div>
            </div>
          </section>
        );
      })}
      <section className="ce-section">
        <div className="ce-max" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
          {others.map((o) => <Link key={o.id} href={`/campaigns/${o.id}/`} className="ce-btn">{o.code} {o.name} →</Link>)}
        </div>
      </section>
    </>
  );
}
