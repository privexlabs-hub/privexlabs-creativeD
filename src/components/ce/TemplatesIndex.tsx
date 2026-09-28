"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArtboardStage } from "@/artboards/ArtboardStage";
import { SOCIAL_ARTBOARDS } from "@/artboards/social";
import { SOCIAL_TEMPLATES, type SocialTemplate, type SocialTheme } from "@/artboards/social/data";
import { useArtboardFields } from "@/artboards/store";
import { captureOne, captureZip } from "@/artboards/capture";
import { Seg } from "./Seg";
import { useTheme } from "./Theme";
import { Toggle } from "./Toggle";
import { Progress } from "./Progress";

const THEMES: { value: SocialTheme; label: string }[] = [{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }];
const fileBase = (t: SocialTemplate) => t.file.split("/").pop()!;

function TemplateCard({ t, theme, live, safe, register, onPng, busy }: {
  t: SocialTemplate; theme: SocialTheme; live: boolean; safe: boolean; busy: boolean;
  register: (code: string, n: HTMLDivElement | null) => void; onPng: (code: string) => void;
}) {
  const { fields, edited } = useArtboardFields(t.code, t.fields);
  const Art = SOCIAL_ARTBOARDS[t.code]!;
  const nodeRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => { register(t.code, nodeRef.current); return () => register(t.code, null); }, [register, t.code]);
  return (
    <article className="ce-card" style={{ gap: "var(--space-4)" }} aria-labelledby={`h-${t.slug}`}>
      <header style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2) var(--space-4)", alignItems: "baseline" }}>
        <span className="ce-mono ce-label-accent" style={{ fontSize: ".875rem" }}>{t.code}</span>
        <h2 id={`h-${t.slug}`} style={{ margin: 0, fontSize: "1.25rem", fontWeight: 700 }}>{t.name}</h2>
        {edited ? <span className="px-label ce-primary">Edited</span> : null}
        <span className="px-label" style={{ flexBasis: "100%" }}>{t.platform}</span>
      </header>
      <div style={{ background: "var(--color-surface-muted)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-1)", padding: "var(--space-3)" }}>
        <ArtboardStage w={t.w} h={t.h} maxHeightPx={420} nodeRef={nodeRef}>
          <Art fields={fields} theme={t.themed ? theme : "dark"} live={live} safeZones={safe} />
        </ArtboardStage>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", marginTop: "auto" }}>
        <Link href={`/templates/${t.slug}/`} className="ce-btn ce-btn--primary">Edit text →</Link>
        <button type="button" className="ce-btn" disabled={busy} onClick={() => onPng(t.code)}>↓ PNG {t.w}×{t.h}</button>
      </div>
    </article>
  );
}

export function TemplatesIndex() {
  const [theme, setTheme] = useState<SocialTheme>("dark");
  const [motion, setMotion] = useState(true);
  const [safe, setSafe] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [prog, setProg] = useState<{ p: number; label: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const nodes = useRef<Record<string, HTMLDivElement | null>>({});
  const register = useCallback((code: string, n: HTMLDivElement | null) => { nodes.current[code] = n; }, []);

  // Follow the page theme (restored after mount, and whenever the toggle changes it).
  const { theme: page } = useTheme();
  useEffect(() => { setTheme(page); }, [page]);

  const withCapture = async (job: () => Promise<void>) => {
    setErr(null); setCapturing(true);
    try { await job(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    setCapturing(false); setProg(null);
  };
  const png = (code: string) => withCapture(async () => {
    const t = SOCIAL_TEMPLATES.find((x) => x.code === code)!; const n = nodes.current[code]?.firstElementChild as HTMLElement | null;
    if (!n) throw new Error("Artboard not mounted"); setProg({ p: 0.5, label: `Rendering ${code}` }); await captureOne(n, fileBase(t));
  });
  const zipAll = () => withCapture(async () => {
    const items = SOCIAL_TEMPLATES.map((t) => ({ node: nodes.current[t.code]?.firstElementChild as HTMLElement, name: fileBase(t) })).filter((x) => x.node);
    await captureZip(items, "PrivexLabs_Social_Templates_TPL-01-09.zip", (d, total) => setProg({ p: d / total, label: `Rendering ${d}/${total}` }));
  });

  const live = motion && !capturing;
  return (
    <>
      <section className="ce-max ce-stack" style={{ paddingBottom: "var(--space-6)", gap: "var(--space-5)" }}>
        <span className="px-label ce-label-accent">PRIVEXLABS / TEMPLATES v1.0 — REUSABLE, EDITABLE</span>
        <h1 className="ce-display-2">Social &amp; marketing templates</h1>
        <p className="ce-lead">Open any template to edit its text. Switch light and dark, freeze motion for a still, and show platform safe zones. Visuals are live motion modules; every template downloads as a PNG at its true size.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center" }}>
          <Seg value={theme} options={THEMES} onChange={setTheme} label="Template theme" />
          <Toggle on={motion} onChange={setMotion} label="Motion" />
          <Toggle on={safe} onChange={setSafe} label="Safe zones" />
          <button type="button" className="ce-btn ce-btn--primary" onClick={zipAll} disabled={capturing}>↓ All 9 as PNG (zip)</button>
        </div>
        <Progress p={prog?.p ?? null} label={prog?.label} />
        {err ? <p className="ce-hint ce-danger" role="alert">{err}</p> : null}
      </section>
      <section className="ce-max" style={{ paddingTop: 0 }}>
        <div className="ce-grid ce-grid--cards-xl" style={{ gap: "var(--space-5)" }}>
          {SOCIAL_TEMPLATES.map((t) => <TemplateCard key={t.code} t={t} theme={theme} live={live} safe={safe && !capturing} register={register} onPng={png} busy={capturing} />)}
        </div>
      </section>
    </>
  );
}
