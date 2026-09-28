"use client";

import Link from "next/link";
import { Suspense, useState, type ReactNode } from "react";
import {
  BEATS, BEHAVIOURS, CONCEPTS, DONTS, DOS, FRAMEWORKS, HERO, MANIFEST_GROUPS, METAPHORS, MOTION_RULES,
  PIPELINE, PLATFORMS, QUESTIONS, RECIPES, SECTIONS, SOUNDS, STORY_QUOTE, STUDIO_STEPS, TILES, TOC, TREE, VISUAL,
} from "@/content/engine";
import { MANIFEST } from "@/content/manifest.generated";
import { ManifestCard } from "./ManifestCard";
import { ModuleCanvas } from "./ModuleCanvas";
import { Studio } from "./Studio";
import { useTheme } from "./Theme";
import { DownloadSizePicker, ModuleDownloadButtons, ModuleDownloadsProvider } from "./ModuleDownloads";

/** The tree ends with the canvas's own files; in the standalone site those are routes. */
const TREE_FOLDERS = TREE.split("\n\nLive sources")[0] ?? TREE;
const LIVE_PAGES = "Live pages (this site):\n  /                      Creative Engine\n  /animation-library/    Animation Library\n  /brand-story/          Brand film 01\n  /templates/            Social Templates\n  /campaigns/            Campaigns\n  /assets/               Asset library";

function SectionHead({ id, dark = false, children }: { id: string; dark?: boolean; children?: ReactNode }) {
  const s = SECTIONS[id]!;
  return (
    <div className="ce-stack" style={{ maxWidth: "51rem" }}>
      <span className={`px-label ${dark ? "" : "ce-label-accent"}`} style={dark ? { color: "var(--color-brand-accent)" } : undefined}>{s.label}</span>
      <h2 className="ce-display-3">{s.title}</h2>
      {s.lead ? <p className="ce-body">{s.lead}</p> : null}
      {children}
    </div>
  );
}

export function Engine() {
  const { theme } = useTheme();
  const [group, setGroup] = useState("All");
  const manifest = MANIFEST.filter((a) => group === "All" || a.group === group);

  return (
    <ModuleDownloadsProvider theme={theme}>
      {/* Hero */}
      <section style={{ position: "relative", overflow: "hidden", borderBottom: "1px solid var(--color-divider)" }}>
        <ModuleCanvas id="M01" theme={theme} transparent t0="random" className="ce-canvas--fill" label="Signal field background" />
        <div className="ce-stack" style={{ position: "relative", maxWidth: "var(--ce-wide)", margin: "0 auto", padding: "clamp(4.5rem, 11vw, 10rem) var(--ce-section-x) clamp(3rem, 6vw, 5.5rem)", gap: "var(--space-7)" }}>
          <span className="px-label ce-label-accent">{HERO.label}</span>
          <h1 className="ce-display-1" style={{ maxWidth: "12em" }}>{HERO.title}</h1>
          <p className="ce-lead">{HERO.lead}</p>
          <div className="ce-grid ce-grid--tiles" style={{ marginTop: "var(--space-3)" }}>
            {TILES.map((t) => (
              <Link key={t.href} href={t.href} className="ce-tile">
                <span className="px-label ce-label-accent">{t.k}</span>
                <span className="ce-tile__name">{t.n}</span>
                <span className="ce-tile__desc">{t.d} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* In-page index — the source canvas's header navigation */}
      <nav aria-label="On this page" style={{ position: "sticky", top: "var(--ce-bar)", zIndex: 10, background: "var(--color-surface)", borderBottom: "1px solid var(--color-divider)" }}>
        <div className="ce-header__nav" style={{ padding: "0 var(--ce-gutter)" }}>
          {TOC.map((n) => <a key={n.id} href={`#${n.id}`} className="ce-navlink">{n.k} {n.l}</a>)}
        </div>
      </nav>

      {/* 00 Studio */}
      <section id="studio" className="ce-section" style={{ borderTop: 0 }}>
        <div className="ce-max ce-stack" style={{ gap: "var(--space-7)" }}>
          <div className="ce-row">
            <SectionHead id="studio" />
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "var(--space-2) var(--space-7)" }}>
              {STUDIO_STEPS.map((s, i) => (
                <li key={s} style={{ display: "flex", gap: "var(--space-3)", alignItems: "baseline", fontSize: ".9375rem" }}><span className="px-label ce-primary">{String(i + 1).padStart(2, "0")}</span>{s}</li>
              ))}
            </ol>
          </div>
          <Suspense fallback={<p className="ce-hint">Loading the studio…</p>}><Studio /></Suspense>
        </div>
      </section>

      {/* 01 Quality standard */}
      <section id="standard" className="ce-section">
        <div className="ce-wide ce-split">
          <div className="ce-split__lead"><SectionHead id="standard" /></div>
          <ol className="ce-split__body" style={{ listStyle: "none", margin: 0, padding: 0, borderBottom: "1px solid var(--color-divider)" }}>
            {QUESTIONS.map((q) => (
              <li key={q.k} style={{ display: "grid", gridTemplateColumns: "2.75rem 1fr", gap: "var(--space-3)", padding: "var(--space-5) 0", borderTop: "1px solid var(--color-divider)" }}>
                <span className="px-label ce-label-accent" style={{ paddingTop: ".375rem" }}>{q.k}</span>
                <span className="ce-stack" style={{ gap: "var(--space-1)" }}>
                  <span style={{ fontSize: "clamp(1.1875rem, 1.8vw, 1.5rem)", fontWeight: q.one ? 800 : 600, color: q.one ? "var(--color-brand-primary)" : undefined, letterSpacing: "-.01em" }}>{q.q}</span>
                  <span className="ce-card__text" style={{ fontSize: ".9375rem" }}>{q.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 Motion language */}
      <section id="motion" className="ce-section">
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-8)" }}>
          <div className="ce-row">
            <SectionHead id="motion" />
            <DownloadSizePicker themeLabel={theme} />
          </div>
          <div className="ce-grid ce-grid--cards">
            {BEHAVIOURS.map((b) => (
              <div key={b.k} className="ce-card ce-card--flush">
                <ModuleCanvas id={b.m} theme={theme} transparent t0="random" className="ce-canvas ce-canvas--4x3" label={`${b.n} — ${b.m}`} />
                <div className="ce-card__body">
                  <span className="px-label ce-label-accent">{b.k} / {b.m}</span>
                  <span className="ce-card__title">{b.n}</span>
                  <span className="ce-card__text">{b.d}</span>
                  <ModuleDownloadButtons id={b.m} stretch />
                </div>
              </div>
            ))}
          </div>
          <div className="ce-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: "0 var(--space-8)" }}>
            {MOTION_RULES.map((r) => (
              <div key={r.t} className="ce-defs"><span className="px-label">{r.t}</span><span style={{ fontSize: ".96875rem", lineHeight: 1.55 }}>{r.d}</span></div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 Visual language */}
      <section id="visual" className="ce-section ce-section--elevated">
        <div className="ce-wide ce-split">
          <div className="ce-split__lead" style={{ flexBasis: "280px" }}><SectionHead id="visual" /></div>
          <div className="ce-split__body ce-grid ce-grid--defs" style={{ flex: "2 1 560px" }}>
            {VISUAL.map((v) => (
              <div key={v.t} className="ce-defs" style={{ borderTopColor: "var(--color-border)" }}><span className="ce-defs__title">{v.t}</span><span className="ce-defs__text">{v.d}</span></div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 Metaphors */}
      <section id="metaphors" className="ce-section">
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-8)" }}>
          <SectionHead id="metaphors" />
          <div style={{ borderBottom: "1px solid var(--color-divider)" }}>
            {METAPHORS.map((m) => (
              <div key={m.id} style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6) var(--space-8)", padding: "var(--space-7) 0", borderTop: "1px solid var(--color-divider)", alignItems: "center" }}>
                <div style={{ flex: "1 1 320px", maxWidth: "28.75rem", border: "1px solid var(--color-border)", borderRadius: "var(--radius-2)", overflow: "hidden" }}>
                  <ModuleCanvas id={m.id} theme={theme} transparent t0="random" label={`${m.name} — ${m.id}`} />
                </div>
                <div className="ce-stack" style={{ flex: "1.4 1 360px", gap: "var(--space-3)" }}>
                  <span className="px-label ce-label-accent">{m.id} / {m.topic}</span>
                  <span style={{ fontSize: "clamp(1.375rem, 2.2vw, 1.875rem)", fontWeight: 700, letterSpacing: "-.02em" }}>{m.name}</span>
                  <span className="ce-serif" style={{ fontSize: "1.1875rem", lineHeight: 1.4 }}>{m.idea}</span>
                  <div className="ce-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "var(--space-3) var(--space-7)", marginTop: "var(--space-2)" }}>
                    <span className="ce-stack" style={{ gap: "var(--space-1)" }}><span className="px-label">Use for</span><span style={{ fontSize: ".90625rem", lineHeight: 1.5 }}>{m.use}</span></span>
                    <span className="ce-stack" style={{ gap: "var(--space-1)" }}><span className="px-label">Headline starters</span><span style={{ fontSize: ".90625rem", lineHeight: 1.5 }}>{m.lines}</span></span>
                  </div>
                  <ModuleDownloadButtons id={m.id} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 Brand story — always on the foundation band */}
      <section id="story" className="ce-section ce-section--dark" data-theme="dark">
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-9)" }}>
          <div className="ce-row">
            <SectionHead id="story" dark />
            <Link href="/brand-story/" className="ce-mono ce-textlink" style={{ fontSize: ".75rem", letterSpacing: ".08em" }}>WATCH FILM 01 →</Link>
          </div>
          <div className="ce-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))" }}>
            {CONCEPTS.map((c) => (
              <div key={c.k} className="ce-card" style={{ borderColor: c.selected ? "var(--color-brand-primary)" : undefined, gap: "var(--space-4)" }}>
                <span style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="px-label" style={{ color: "var(--color-brand-accent)" }}>Concept {c.k}</span>
                  <span className="px-label" style={{ color: c.selected ? "var(--color-brand-primary)" : undefined }}>{c.status}</span>
                </span>
                <span style={{ fontSize: "1.625rem", fontWeight: 800, letterSpacing: "-.02em" }}>{c.n}</span>
                <span className="ce-serif" style={{ fontSize: "1.125rem", lineHeight: 1.45 }}>{c.log}</span>
                <span className="ce-card__text" style={{ marginTop: "auto" }}>{c.why}</span>
              </div>
            ))}
          </div>
          <div className="ce-table-scroll" style={{ borderTop: 0 }}>
            <div className="ce-rows" style={{ minWidth: "40rem", borderBottomColor: "var(--color-border)" }}>
              <div className="ce-rows__row ce-rows__head px-label" style={{ gridTemplateColumns: "minmax(0,90px) minmax(0,150px) minmax(0,1fr) minmax(0,1fr)" }}><span>Time</span><span>Beat</span><span>Picture (muted-first)</span><span>Sound</span></div>
              {BEATS.map((b) => (
                <div key={b.t} className="ce-rows__row" style={{ gridTemplateColumns: "minmax(0,90px) minmax(0,150px) minmax(0,1fr) minmax(0,1fr)", borderTopColor: "var(--color-border)" }}>
                  <span className="ce-mono" style={{ color: "var(--color-brand-accent)" }}>{b.t}</span><span style={{ fontWeight: 700 }}>{b.b}</span><span>{b.p}</span><span className="ce-secondary">{b.s}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="ce-serif" style={{ margin: 0, fontSize: "clamp(1.375rem, 2.4vw, 2rem)", lineHeight: 1.3, maxWidth: "56rem" }}>
            {STORY_QUOTE.before}<span className="ce-primary">{STORY_QUOTE.highlight}</span>{STORY_QUOTE.after}
          </p>
        </div>
      </section>

      {/* 06 Sound — with an audible preview of every cue */}
      <section id="sound" className="ce-section" style={{ borderTop: 0 }}>
        <div className="ce-wide ce-split">
          <div className="ce-split__lead"><SectionHead id="sound" /></div>
          <div className="ce-split__body ce-rows" style={{ flex: "1.6 1 480px" }}>
            {SOUNDS.map((s) => (
              <div key={s.f} className="ce-rows__row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" }}>
                <span className="ce-stack" style={{ gap: "var(--space-1)" }}>
                  <span style={{ fontWeight: 700 }}>{s.n}</span>
                  <span className="ce-mono ce-muted" style={{ fontSize: ".6875rem", wordBreak: "break-all" }}>{s.f}</span>
                  <audio controls preload="none" src={`/PrivexLabs/Sound/${s.f}`} style={{ width: "100%", height: "2rem" }} aria-label={`Play ${s.n}`} />
                </span>
                <span className="ce-secondary">{s.d}</span>
                <span>{s.u}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 07 Platforms */}
      <section id="platforms" className="ce-section ce-section--elevated">
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-7)" }}>
          <SectionHead id="platforms" />
          <div className="ce-table-scroll">
            <div style={{ minWidth: "55rem" }}>
              <div className="ce-rows__row ce-rows__head px-label" style={{ gridTemplateColumns: "1.1fr 1fr .9fr 1.2fr .8fr 1.6fr" }}><span>Platform</span><span>Format</span><span>Size</span><span>Safe zone</span><span>Length</span><span>Composition</span></div>
              {PLATFORMS.map((p) => (
                <div key={p.n} className="ce-rows__row" style={{ gridTemplateColumns: "1.1fr 1fr .9fr 1.2fr .8fr 1.6fr", borderTopColor: "var(--color-border)", padding: "var(--space-3) 0" }}>
                  <span style={{ fontWeight: 700 }}>{p.n}</span><span>{p.f}</span><span className="ce-mono" style={{ fontSize: ".78rem" }}>{p.s}</span><span className="ce-secondary">{p.z}</span><span className="ce-mono" style={{ fontSize: ".78rem" }}>{p.l}</span><span className="ce-secondary">{p.c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 08 Usage guide */}
      <section id="guide" className="ce-section">
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-8)" }}>
          <SectionHead id="guide" />
          <div className="ce-grid ce-grid--cards-lg">
            {RECIPES.map((r) => (
              <div key={r.k} className="ce-card" style={{ gap: "var(--space-3)" }}>
                <span className="px-label ce-label-accent">How to / {r.k}</span>
                <span style={{ fontSize: "1.375rem", fontWeight: 700, letterSpacing: "-.015em" }}>{r.n}</span>
                <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {r.s.map((t, i) => (
                    <li key={i} style={{ display: "grid", gridTemplateColumns: "1.5rem 1fr", gap: "var(--space-2)", fontSize: ".90625rem", lineHeight: 1.5 }}>
                      <span className="ce-mono ce-muted" style={{ fontSize: ".6875rem", paddingTop: ".1875rem" }}>{String(i + 1).padStart(2, "0")}</span><span>{t}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7) var(--space-9)", paddingTop: "var(--space-6)", borderTop: "1px solid var(--color-divider)" }}>
            <div className="ce-stack" style={{ flex: "1 1 360px", gap: "var(--space-3)" }}>
              <span className="px-label ce-primary">Always</span>
              <ul className="ce-list">{DOS.map((d) => <li key={d} className="ce-list__item"><span className="ce-list__dot" />{d}</li>)}</ul>
            </div>
            <div className="ce-stack" style={{ flex: "1 1 360px", gap: "var(--space-3)" }}>
              <span className="px-label ce-danger">Never</span>
              <ul className="ce-list">{DONTS.map((d) => <li key={d} className="ce-list__item"><span className="ce-list__dot ce-list__dot--hollow" />{d}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* 09 Production — foundation band */}
      <section id="production" className="ce-section ce-section--dark" data-theme="dark">
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-8)" }}>
          <SectionHead id="production" dark />
          <div className="ce-grid ce-grid--tiles" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))" }}>
            {PIPELINE.map((p) => (
              <div key={p.k} className="ce-stack" style={{ gap: "var(--space-2)", padding: "var(--space-5)", background: "var(--color-foundation)" }}>
                <span style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="px-label" style={{ color: "var(--color-brand-accent)" }}>{p.k}</span>
                  <span style={{ width: ".5rem", height: ".5rem", background: p.last ? "var(--color-brand-accent)" : "var(--color-brand-primary)" }} />
                </span>
                <span style={{ fontSize: "1.1875rem", fontWeight: 700 }}>{p.n}</span>
                <span className="ce-card__text">{p.o}</span>
                <span className="ce-mono ce-primary" style={{ fontSize: ".6875rem", letterSpacing: ".04em", marginTop: "auto" }}>{p.t}</span>
              </div>
            ))}
          </div>
          <div className="ce-grid ce-grid--cards-lg">
            {FRAMEWORKS.map((f) => (
              <div key={f.k} className="ce-card" style={{ gap: "var(--space-3)" }}>
                <span className="px-label" style={{ color: "var(--color-brand-accent)" }}>Framework / {f.k}</span>
                <span style={{ fontSize: "1.375rem", fontWeight: 700 }}>{f.n}</span>
                {f.rows.map((r) => (
                  <div key={r.a} style={{ display: "grid", gridTemplateColumns: "minmax(0, 7.5rem) 1fr", gap: "var(--space-3)", padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border)", fontSize: ".875rem", lineHeight: 1.5 }}>
                    <span className="ce-mono ce-secondary" style={{ fontSize: ".71875rem" }}>{r.a}</span><span>{r.b}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10 Manifest */}
      <section id="manifest" className="ce-section" style={{ borderTop: 0 }}>
        <div className="ce-wide ce-stack" style={{ gap: "var(--space-7)" }}>
          <div className="ce-row">
            <SectionHead id="manifest" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              {MANIFEST_GROUPS.map((g) => (
                <button key={g} type="button" className="ce-chip" aria-pressed={group === g} onClick={() => setGroup(g)}>
                  <span className="ce-mono" style={{ fontSize: ".65625rem", letterSpacing: ".06em", textTransform: "uppercase", fontWeight: 500 }}>{g}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="ce-grid ce-grid--cards-xl">
            {manifest.map((a) => <ManifestCard key={a.name} a={a} />)}
          </div>
          <Link href="/assets/" className="ce-btn" style={{ alignSelf: "flex-start" }}>Open the asset library →</Link>
        </div>
      </section>

      {/* 11 Files & naming */}
      <section id="files" className="ce-section ce-section--elevated">
        <div className="ce-wide ce-split">
          <div className="ce-split__lead"><SectionHead id="files" /></div>
          <pre className="ce-split__body ce-pre" aria-label="Folder structure">{`${TREE_FOLDERS}\n\n${LIVE_PAGES}`}</pre>
        </div>
      </section>
    </ModuleDownloadsProvider>
  );
}
