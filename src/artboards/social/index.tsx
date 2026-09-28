"use client";

/**
 * TPL-01 … TPL-09 — the Social Templates canvas's artboards, transcribed at true pixel size.
 * Inline styles are the canvas's own values (this layer is a pixel spec, exempt from the
 * token lint). Colours come from the design-system variables under each artboard's
 * `data-theme`, except TPL-05, which the canvas fixes to viridian literals.
 */
import type { ComponentType, CSSProperties } from "react";
import { MotionLayer } from "../MotionLayer";
import { Mark, Reg, Rich, Word, linesOf } from "../Rich";
import type { SocialTheme } from "./data";

export interface SocialArtboardProps { fields: Record<string, string>; theme: SocialTheme; live: boolean; safeZones?: boolean }

const P = "var(--color-brand-primary)", ACC = "var(--color-brand-accent)", INK = "var(--color-brand-accent-ink)";
const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const label = (size: number, color?: string, extra?: CSSProperties): CSSProperties => ({ fontSize: size, ...(color ? { color } : {}), ...extra });

function Lockup({ mark = 40, word = 32 }: { mark?: number; word?: number }) {
  return <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Mark size={mark} stroke={P} node={ACC} /><Word size={word} brand={P} /></div>;
}

export function Tpl01({ fields: f, theme, live }: SocialArtboardProps) {
  return (
    <div data-art="TPL-01" data-theme={theme} style={{ position: "relative", width: 1080, height: 1080, overflow: "hidden", background: "var(--color-surface)", color: "var(--color-text-primary)", padding: 96, display: "flex", flexDirection: "column", borderTop: "16px solid #0E5A4A" }}>
      <MotionLayer id="M11" theme={theme} live={live} style={{ position: "absolute", right: 40, top: 190, width: 500, height: 420, opacity: 0.9 }} />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="px-label" style={label(20, INK)}>{f.label}</span><span className="px-label" style={label(18)}>{f.id}</span>
      </div>
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 28, paddingBottom: 56 }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 280, lineHeight: 0.9, fontWeight: 600, color: P, letterSpacing: "-.04em" }}>{f.number}</div>
        <div style={{ fontSize: 54, lineHeight: 1.12, fontWeight: 700, letterSpacing: "-.025em", maxWidth: 820 }}><Rich text={f.headline ?? ""} accent={P} /></div>
        <div style={{ fontSize: 26, lineHeight: 1.45, color: "var(--color-text-secondary)", maxWidth: 760 }}>{f.body}</div>
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border)", paddingTop: 32 }}>
        <Lockup /><span className="px-label" style={label(17)}>{f.footer}</span>
      </div>
    </div>
  );
}

export function Tpl02({ fields: f }: SocialArtboardProps) {
  return (
    <div data-art="TPL-02" data-theme="dark" style={{ position: "relative", width: 1080, height: 1350, overflow: "hidden", background: "var(--color-foundation)", color: "var(--color-text-primary)", padding: 96, display: "flex", flexDirection: "column" }}>
      <Reg stroke="var(--color-border-strong)" style={{ left: 52, top: 52 }} />
      <Reg stroke="var(--color-border-strong)" style={{ right: 52, bottom: 52 }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="px-label" style={label(20, ACC)}>{f.label}</span><span className="px-label" style={label(18)}>{f.id}</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 48 }}>
        <div style={{ width: 72, height: 8, background: ACC }} />
        <p style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 84, lineHeight: 1.1, letterSpacing: "-.015em", textWrap: "pretty" }}><Rich text={f.quote ?? ""} accent={P} /></p>
        <span className="px-label" style={label(20, "var(--color-text-secondary)")}>{f.attribution}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border)", paddingTop: 32 }}>
        <Lockup /><span className="px-label" style={label(17)}>{f.footer}</span>
      </div>
    </div>
  );
}

export function Tpl03({ fields: f, theme }: SocialArtboardProps) {
  const steps = linesOf(f.steps).map((s) => { const i = s.indexOf(" — "); return i < 0 ? { n: s, t: "" } : { n: s.slice(0, i), t: s.slice(i + 3) }; });
  return (
    <div data-art="TPL-03" data-theme={theme} style={{ position: "relative", width: 1080, height: 1350, overflow: "hidden", background: "var(--color-surface)", color: "var(--color-text-primary)", padding: 96, display: "flex", flexDirection: "column", gap: 56 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="px-label" style={label(20, INK)}>{f.label}</span><span className="px-label" style={label(18)}>{f.id}</span>
      </div>
      <h2 style={{ margin: 0, fontSize: 92, lineHeight: 0.98, letterSpacing: "-.045em", fontWeight: 800 }}><Rich text={f.headline ?? ""} accent={P} /></h2>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 36, alignItems: "stretch", flex: 1 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 24 }}>
              <span style={{ width: 24, height: 24, border: `2px solid ${P}`, background: i === 0 ? P : "transparent", flex: "none" }} />
              <span style={{ flex: 1, width: 2, background: "var(--color-border-strong)", display: i < steps.length - 1 ? "block" : "none" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingBottom: 18, marginTop: -6 }}>
              <span style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                <span className="px-label" style={label(18, INK)}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontSize: 38, fontWeight: 700, letterSpacing: "-.02em" }}>{s.n}</span>
              </span>
              <span style={{ fontSize: 24, lineHeight: 1.4, color: "var(--color-text-secondary)", maxWidth: 780 }}>{s.t}</span>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border)", paddingTop: 28 }}>
        <Word size={30} brand={P} /><span className="px-label" style={label(17)}>{f.footer}</span>
      </div>
    </div>
  );
}

export function Tpl04({ fields: f, live }: SocialArtboardProps) {
  return (
    <div data-art="TPL-04" data-theme="dark" style={{ position: "relative", width: 1080, height: 1080, overflow: "hidden", background: "var(--color-surface)", color: "var(--color-text-primary)", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", height: 520, borderBottom: "1px solid var(--color-border)" }}>
        <MotionLayer id="M13" theme="dark" live={live} style={fill} />
        <span className="px-label" style={label(20, ACC, { position: "absolute", left: 80, top: 72 })}>{f.label}</span>
      </div>
      <div style={{ flex: 1, padding: "56px 80px 72px", display: "flex", flexDirection: "column", gap: 28 }}>
        <h2 style={{ margin: 0, fontSize: 60, lineHeight: 1.02, letterSpacing: "-.035em", fontWeight: 800, maxWidth: 900 }}><Rich text={f.headline ?? ""} accent={P} /></h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 32px" }}>
          {linesOf(f.items).map((s) => <span key={s} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24 }}><span style={{ width: 10, height: 10, background: P, flex: "none" }} />{s}</span>)}
        </div>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Word size={30} brand={P} /><span className="px-label" style={label(17, ACC)}>{f.url}</span>
        </div>
      </div>
    </div>
  );
}

export function Tpl05({ fields: f, live, safeZones }: SocialArtboardProps) {
  const zone: CSSProperties = { position: "absolute", left: 0, right: 0, background: "rgba(214,58,43,.18)", fontFamily: "var(--font-mono)", fontSize: 18, color: "#F4E2DE", padding: "12px 24px" };
  return (
    <div data-art="TPL-05" data-theme="dark" style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", background: "#0E5A4A", color: "#F2F7F4", display: "flex", flexDirection: "column", padding: "280px 88px 380px" }}>
      <MotionLayer id="M12" theme="viridian" live={live} style={{ position: "absolute", left: 0, right: 0, top: 620, width: "100%", height: 700 }} />
      <span className="px-label" style={label(22, "#E4C87E", { position: "relative" })}>{f.label}</span>
      <h2 style={{ position: "relative", margin: "28px 0 0", fontSize: 124, lineHeight: 0.92, letterSpacing: "-.05em", fontWeight: 800 }}><Rich text={f.headline ?? ""} accent="#AFD6C9" /></h2>
      <p style={{ position: "relative", margin: "auto 0 0", fontSize: 34, lineHeight: 1.35, color: "#DDEDE7", maxWidth: 860 }}>{f.body}</p>
      <div style={{ position: "relative", marginTop: 40, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, height: 104, padding: "0 40px", background: "#F2F7F4", color: "#0E5A4A", borderRadius: 2, fontSize: 36, fontWeight: 700 }}>{f.cta}<span style={{ fontFamily: "var(--font-mono)" }}>→</span></div>
      {safeZones ? (
        <div data-export-exclude="1" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <div style={{ ...zone, top: 0, height: 250, borderBottom: "2px dashed #D3705F", display: "flex", alignItems: "flex-end" }}>SAFE ZONE — PLATFORM UI (TOP 250PX)</div>
          <div style={{ ...zone, bottom: 0, height: 340, borderTop: "2px dashed #D3705F" }}>SAFE ZONE — CAPTIONS / REPLY BAR (BOTTOM 340PX)</div>
          <div style={{ position: "absolute", right: 0, top: 250, bottom: 340, width: 120, background: "rgba(214,58,43,.12)", borderLeft: "2px dashed #D3705F" }} />
        </div>
      ) : null}
    </div>
  );
}

export function Tpl06({ fields: f, theme, live }: SocialArtboardProps) {
  const details = linesOf(f.details).map((d) => { const i = d.indexOf(":"); return i < 0 ? { k: d, v: "" } : { k: d.slice(0, i), v: d.slice(i + 1).trim() }; });
  return (
    <div data-art="TPL-06" data-theme={theme} style={{ position: "relative", width: 1600, height: 900, overflow: "hidden", background: "var(--color-surface)", color: "var(--color-text-primary)", display: "grid", gridTemplateColumns: "1fr 620px" }}>
      <div style={{ padding: 88, display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ padding: "8px 14px", background: P, color: "var(--color-text-on-brand)", fontFamily: "var(--font-mono)", fontSize: 18, letterSpacing: ".1em", borderRadius: 2 }}>{f.tag}</span>
          <span className="px-label" style={label(20, INK)}>{f.label}</span>
        </div>
        <h2 style={{ margin: 0, fontSize: 84, lineHeight: 0.98, letterSpacing: "-.045em", fontWeight: 800 }}><Rich text={f.headline ?? ""} accent={P} /></h2>
        <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: "var(--color-text-secondary)", maxWidth: 760 }}>{f.body}</p>
        <div style={{ marginTop: "auto", display: "flex", gap: 40, paddingTop: 28, borderTop: "1px solid var(--color-border)" }}>
          {details.map((d, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span className="px-label" style={label(16)}>{d.k}</span>
              <span style={{ fontSize: 26, fontWeight: 600, color: i === details.length - 1 ? P : undefined }}>{d.v}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "relative", borderLeft: "1px solid var(--color-border)", background: "var(--color-surface-elevated)" }}>
        <MotionLayer id="M14" theme={theme} live={live} style={fill} />
        <Word size={30} brand={P} style={{ position: "absolute", left: 40, bottom: 40 }} />
      </div>
    </div>
  );
}

export function Tpl07({ fields: f }: SocialArtboardProps) {
  return (
    <div data-art="TPL-07" data-theme="dark" style={{ position: "relative", width: 1200, height: 627, overflow: "hidden", background: "var(--color-foundation)", color: "var(--color-text-primary)", padding: 64, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <span className="px-label" style={label(18, ACC)}>{f.label}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 168, lineHeight: 0.9, fontWeight: 600, color: P, letterSpacing: "-.04em" }}>{f.number}</span>
        <span style={{ fontSize: 30, lineHeight: 1.2, fontWeight: 600, letterSpacing: "-.015em" }}><Rich text={f.headline ?? ""} accent={P} /></span>
        <span className="px-label" style={label(14, "var(--color-text-muted)", { marginTop: "auto" })}>{f.note}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, borderLeft: "1px solid var(--color-border)", paddingLeft: 48 }}>
        <p style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 34, lineHeight: 1.3 }}><Rich text={f.quote ?? ""} accent={P} /></p>
        <span className="px-label" style={label(15, "var(--color-text-secondary)")}>{f.attribution}</span>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Word size={28} brand={P} /><span className="px-label" style={label(15, ACC)}>{f.cta}</span>
        </div>
      </div>
    </div>
  );
}

export function Tpl08({ fields: f, live }: SocialArtboardProps) {
  return (
    <div data-art="TPL-08" data-theme="dark" style={{ position: "relative", width: 1280, height: 720, overflow: "hidden", background: "var(--color-surface)", color: "var(--color-text-primary)" }}>
      <MotionLayer id="M13" theme="dark" live={live} style={{ position: "absolute", right: -40, top: 0, width: 720, height: 720 }} />
      <div style={{ position: "absolute", left: 72, top: 72, bottom: 72, width: 640, display: "flex", flexDirection: "column", gap: 20 }}>
        <span className="px-label" style={label(22, ACC)}>{f.label}</span>
        <h2 style={{ margin: "auto 0 0", fontSize: 132, lineHeight: 0.9, letterSpacing: "-.055em", fontWeight: 800 }}><Rich text={f.headline ?? ""} accent={P} /></h2>
        <Word size={30} brand={P} style={{ marginTop: 24 }} />
      </div>
    </div>
  );
}

export function Tpl09({ fields: f, theme, live }: SocialArtboardProps) {
  return (
    <div data-art="TPL-09" data-theme={theme} style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden", background: "var(--color-surface)", color: "var(--color-text-primary)", display: "grid", gridTemplateColumns: "1fr 800px" }}>
      <div style={{ padding: 104, display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}><Mark size={52} stroke={P} node={ACC} /><Word size={40} brand={P} /></div>
        <span className="px-label" style={label(22, INK, { marginTop: "auto" })}>{f.label}</span>
        <h2 style={{ margin: 0, fontSize: 120, lineHeight: 0.94, letterSpacing: "-.05em", fontWeight: 800 }}><Rich text={f.headline ?? ""} accent={P} /></h2>
        <p style={{ margin: 0, fontSize: 32, lineHeight: 1.4, color: "var(--color-text-secondary)" }}>{f.body}</p>
        <div style={{ display: "flex", gap: 40, paddingTop: 28, borderTop: "1px solid var(--color-border)" }}>
          {String(f.footer ?? "").split("·").map((s) => s.trim()).filter(Boolean).map((s) => <span key={s} className="px-label" style={label(18)}>{s}</span>)}
        </div>
      </div>
      <div style={{ position: "relative", borderLeft: "1px solid var(--color-border)" }}>
        <MotionLayer id="M01" theme={theme} live={live} style={fill} />
      </div>
    </div>
  );
}

export const SOCIAL_ARTBOARDS: Record<string, ComponentType<SocialArtboardProps>> = {
  "TPL-01": Tpl01, "TPL-02": Tpl02, "TPL-03": Tpl03, "TPL-04": Tpl04, "TPL-05": Tpl05,
  "TPL-06": Tpl06, "TPL-07": Tpl07, "TPL-08": Tpl08, "TPL-09": Tpl09,
};
