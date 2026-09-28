"use client";

/**
 * The six campaign formats, transcribed from PrivexLabs Campaigns.dc.html at true pixel
 * size. Colours are the campaign palette's literals (this layer is exempt from the token
 * lint); layout values are the canvas's own.
 */
import type { ComponentType, CSSProperties } from "react";
import { MotionLayer } from "../MotionLayer";
import { Mark, Reg, Word } from "../Rich";
import type { CampaignCopy, CampaignPalette, FormatKey } from "./data";

export interface CampaignArtboardProps { c: CampaignCopy; palette: CampaignPalette; module: string; live: boolean; code: string }

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const root = (p: CampaignPalette, w: number, h: number, extra: CSSProperties): CSSProperties => ({ position: "relative", width: w, height: h, overflow: "hidden", background: p.bg, color: p.fg, ...extra });
const Arrow = () => <span style={{ fontFamily: "var(--font-mono)" }}>→</span>;

export function CampaignHero({ c, palette: p, module, live, code }: CampaignArtboardProps) {
  return (
    <div data-art={`${code}-HERO`} data-theme={p.dt} style={root(p, 1920, 1080, { display: "grid", gridTemplateColumns: "900px 1fr" })}>
      <div style={{ position: "relative", padding: 104, display: "flex", flexDirection: "column", gap: 32, zIndex: 1 }}>
        <span className="px-label" style={{ fontSize: 22, color: p.acc }}>{c.label}</span>
        <h3 style={{ margin: "auto 0 0", fontSize: 140, lineHeight: 0.9, letterSpacing: "-.055em", fontWeight: 800 }}>{c.h1}<br /><span style={{ color: p.pri }}>{c.h2}</span></h3>
        <p style={{ margin: 0, fontSize: 34, lineHeight: 1.4, color: p.sec, maxWidth: 680 }}>{c.sub}</p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px 32px", marginTop: 12 }}>
          <span style={{ display: "flex", flex: "none", whiteSpace: "nowrap", alignItems: "center", gap: 24, height: 84, padding: "0 36px", background: p.btn, color: p.btnFg, fontSize: 30, fontWeight: 700, borderRadius: 2 }}>{c.cta}<Arrow /></span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 20, letterSpacing: ".12em", color: p.sec }}>{c.url.toUpperCase()}</span>
        </div>
      </div>
      <div style={{ position: "relative", borderLeft: `1px solid ${p.bd}` }}>
        <MotionLayer id={module} theme={p.pt} live={live} style={fill} />
        <Word size={34} brand={p.pri} style={{ position: "absolute", right: 56, bottom: 48 }} />
      </div>
    </div>
  );
}

export function CampaignLinkedIn({ c, palette: p, module, live, code }: CampaignArtboardProps) {
  return (
    <div data-art={`${code}-LI`} data-theme={p.dt} style={root(p, 1200, 627, { display: "grid", gridTemplateColumns: "1fr 480px" })}>
      <div style={{ padding: 60, display: "flex", flexDirection: "column", gap: 18 }}>
        <span className="px-label" style={{ fontSize: 16, color: p.acc }}>{c.label}</span>
        <h3 style={{ margin: "auto 0 0", fontSize: 84, lineHeight: 0.92, letterSpacing: "-.05em", fontWeight: 800 }}>{c.h1} <span style={{ color: p.pri }}>{c.h2}</span></h3>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 20, borderTop: `1px solid ${p.bd}` }}>
          <Word size={26} brand={p.pri} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 16, letterSpacing: ".1em", color: p.acc }}>{c.cta} →</span>
        </div>
      </div>
      <div style={{ position: "relative", borderLeft: `1px solid ${p.bd}` }}><MotionLayer id={module} theme={p.pt} live={live} style={fill} /></div>
    </div>
  );
}

export function CampaignSquare({ c, palette: p, module, live, code }: CampaignArtboardProps) {
  return (
    <div data-art={`${code}-SQ`} data-theme={p.dt} style={root(p, 1080, 1080, { display: "flex", flexDirection: "column" })}>
      <div style={{ position: "relative", height: 560, borderBottom: `1px solid ${p.bd}` }}>
        <MotionLayer id={module} theme={p.pt} live={live} style={fill} />
        <span className="px-label" style={{ position: "absolute", left: 80, top: 72, fontSize: 20, color: p.acc }}>{c.label}</span>
      </div>
      <div style={{ flex: 1, padding: "56px 80px 72px", display: "flex", flexDirection: "column", gap: 20 }}>
        <h3 style={{ margin: 0, fontSize: 104, lineHeight: 0.9, letterSpacing: "-.055em", fontWeight: 800 }}>{c.h1} <span style={{ color: p.pri }}>{c.h2}</span></h3>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Word size={30} brand={p.pri} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 17, letterSpacing: ".1em", color: p.sec }}>{c.url.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}

export function CampaignPortrait({ c, palette: p, module, live, code }: CampaignArtboardProps) {
  return (
    <div data-art={`${code}-PT`} data-theme={p.dt} style={root(p, 1080, 1350, { padding: 96, display: "flex", flexDirection: "column", gap: 32 })}>
      <span className="px-label" style={{ fontSize: 20, color: p.acc }}>{c.label}</span>
      <h3 style={{ margin: 0, fontSize: 120, lineHeight: 0.9, letterSpacing: "-.055em", fontWeight: 800 }}>{c.h1}<br /><span style={{ color: p.pri }}>{c.h2}</span></h3>
      <div style={{ position: "relative", flex: 1, margin: "0 -96px", borderTop: `1px solid ${p.bd}`, borderBottom: `1px solid ${p.bd}` }}><MotionLayer id={module} theme={p.pt} live={live} style={fill} /></div>
      <p style={{ margin: 0, fontSize: 32, lineHeight: 1.4, color: p.sec }}>{c.sub}</p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Word size={30} brand={p.pri} />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 17, letterSpacing: ".1em", color: p.acc }}>{c.cta} →</span>
      </div>
    </div>
  );
}

export function CampaignStory({ c, palette: p, module, live, code }: CampaignArtboardProps) {
  return (
    <div data-art={`${code}-ST`} data-theme={p.dt} style={root(p, 1080, 1920, { padding: "280px 96px 380px", display: "flex", flexDirection: "column", gap: 36 })}>
      <span className="px-label" style={{ fontSize: 22, color: p.acc }}>{c.label}</span>
      <h3 style={{ margin: 0, fontSize: 136, lineHeight: 0.9, letterSpacing: "-.055em", fontWeight: 800 }}>{c.h1}<br /><span style={{ color: p.pri }}>{c.h2}</span></h3>
      <div style={{ position: "relative", flex: 1, margin: "0 -96px" }}><MotionLayer id={module} theme={p.pt} live={live} style={fill} /></div>
      <p style={{ margin: 0, fontSize: 36, lineHeight: 1.35, color: p.sec, maxWidth: 820 }}>{c.sub}</p>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 108, padding: "0 40px", background: p.btn, color: p.btnFg, fontSize: 38, fontWeight: 700, borderRadius: 2 }}>{c.cta}<Arrow /></span>
    </div>
  );
}

export function CampaignEndCard({ c, palette: p, code }: CampaignArtboardProps) {
  return (
    <div data-art={`${code}-END`} data-theme={p.dt} style={root(p, 1080, 1080, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 56 })}>
      <Reg stroke={p.bd} style={{ left: 60, top: 60 }} />
      <Reg stroke={p.bd} style={{ right: 60, bottom: 60 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}><Mark size={96} stroke={p.pri} node={p.acc} /><Word size={64} brand={p.pri} /></div>
      <p style={{ margin: 0, fontSize: 48, lineHeight: 1.1, letterSpacing: "-.03em", fontWeight: 700, textAlign: "center", maxWidth: 820 }}>{c.remember}</p>
      <span style={{ display: "flex", alignItems: "center", gap: 28, height: 96, padding: "0 44px", background: p.btn, color: p.btnFg, fontSize: 34, fontWeight: 700, borderRadius: 2 }}>{c.cta}<Arrow /></span>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 22, letterSpacing: ".16em", color: p.acc }}>{c.url.toUpperCase()}</span>
    </div>
  );
}

export const CAMPAIGN_ARTBOARDS: Record<FormatKey, ComponentType<CampaignArtboardProps>> = {
  HERO: CampaignHero, LI: CampaignLinkedIn, SQ: CampaignSquare, PT: CampaignPortrait, ST: CampaignStory, END: CampaignEndCard,
};
