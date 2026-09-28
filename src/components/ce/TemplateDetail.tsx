"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArtboardStage } from "@/artboards/ArtboardStage";
import { SOCIAL_ARTBOARDS } from "@/artboards/social";
import { SOCIAL_FIELD_LABELS, SOCIAL_FIELD_ROWS, SOCIAL_TEMPLATES, type SocialTheme } from "@/artboards/social/data";
import { useArtboardFields } from "@/artboards/store";
import { FieldsPanel } from "@/artboards/FieldsPanel";
import { captureOne } from "@/artboards/capture";
import { registerAutomation } from "@/automation";
import { Seg } from "./Seg";
import { Toggle } from "./Toggle";

const THEMES: { value: SocialTheme; label: string }[] = [{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }];

export function TemplateDetail({ slug }: { slug: string }) {
  const i = SOCIAL_TEMPLATES.findIndex((t) => t.slug === slug);
  const t = SOCIAL_TEMPLATES[i]!;
  const prev = SOCIAL_TEMPLATES[(i + SOCIAL_TEMPLATES.length - 1) % SOCIAL_TEMPLATES.length]!;
  const next = SOCIAL_TEMPLATES[(i + 1) % SOCIAL_TEMPLATES.length]!;
  const Art = SOCIAL_ARTBOARDS[t.code]!;
  const { fields, setField, reset, edited } = useArtboardFields(t.code, t.fields);
  const [theme, setTheme] = useState<SocialTheme>("dark");
  const [motion, setMotion] = useState(true);
  const [safe, setSafe] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const nodeRef = useRef<HTMLDivElement | null>(null);

  const png = async () => {
    setErr(null); setCapturing(true);
    try { const n = nodeRef.current?.firstElementChild as HTMLElement | null; if (!n) throw new Error("Artboard not mounted"); await captureOne(n, t.file.split("/").pop()!); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    setCapturing(false);
  };

  useEffect(() => {
    registerAutomation({ exportArtboard: async ({ key }) => {
      if (key !== t.code) throw new Error(`This page renders ${t.code}, not ${key}`);
      setCapturing(true);
      try { const n = nodeRef.current?.firstElementChild as HTMLElement | null; if (!n) throw new Error("Artboard not mounted"); await captureOne(n, t.file.split("/").pop()!); }
      finally { setCapturing(false); }
    } });
  }, [t]);

  return (
    <section className="ce-max ce-stack" style={{ gap: "var(--space-6)" }}>
      <div className="ce-row">
        <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
          <Link href="/templates/" className="px-label ce-textlink">← All templates</Link>
          <span className="ce-mono ce-label-accent" style={{ fontSize: ".875rem" }}>{t.code}</span>
          <h1 className="ce-display-3">{t.name}</h1>
          <span className="px-label">{t.platform}</span>
        </div>
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
          <Link href={`/templates/${prev.slug}/`} className="ce-btn ce-btn--quiet">← {prev.code}</Link>
          <Link href={`/templates/${next.slug}/`} className="ce-btn ce-btn--quiet">{next.code} →</Link>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7)", alignItems: "flex-start" }}>
        <div className="ce-stack" style={{ flex: "1 1 320px", maxWidth: "30rem", minWidth: 0, gap: "var(--space-5)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "center" }}>
            {t.themed ? <Seg value={theme} options={THEMES} onChange={setTheme} label="Theme" /> : <span className="px-label">Fixed {t.code === "TPL-05" ? "viridian" : "dark"} artboard</span>}
            {t.vis ? <Toggle on={motion} onChange={setMotion} label="Motion" /> : null}
            {t.code === "TPL-05" ? <Toggle on={safe} onChange={setSafe} label="Safe zones" /> : null}
          </div>
          <FieldsPanel fields={fields} labels={SOCIAL_FIELD_LABELS} rows={SOCIAL_FIELD_ROWS} onChange={setField} onReset={reset} edited={edited} />
        </div>
        <div className="ce-stack ce-sticky" style={{ flex: "1.6 1 480px", minWidth: 0, gap: "var(--space-3)" }}>
          <div style={{ background: "var(--color-surface-muted)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-2)", padding: "clamp(0.75rem, 2vw, 1.5rem)" }}>
            <ArtboardStage w={t.w} h={t.h} nodeRef={nodeRef} maxHeightVh={70}>
              <Art fields={fields} theme={t.themed ? theme : "dark"} live={motion && !capturing} safeZones={safe && !capturing} />
            </ArtboardStage>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "center" }}>
            <button type="button" className="ce-btn ce-btn--primary" onClick={png} disabled={capturing}>{capturing ? "Rendering…" : `↓ PNG ${t.w}×${t.h}`}</button>
            <a className="ce-btn" href={`/PrivexLabs/${t.file}`} download>↓ Library file (as published)</a>
          </div>
          {err ? <p className="ce-hint ce-danger" role="alert">{err}</p> : null}
          <p className="ce-hint">Edits save in this browser. The PNG is rendered from the artboard with motion frozen at the middle of its loop; safe-zone guides never ship.</p>
        </div>
      </div>
    </section>
  );
}
