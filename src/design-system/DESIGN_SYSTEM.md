# PrivexLabs Design System

Visual and communication infrastructure for PrivexLabs — an African AI laboratory, engineering company, private AI infrastructure provider, product company, and knowledge platform helping African organizations build, adapt, deploy and privately operate AI using their data, languages and business knowledge.

**Sources provided:** none (no codebase, Figma, or font files attached). Authored from the written brand brief. **Logo:** an original mark was designed as part of this system (see LOGO & ASSETS below) — replace it if an official mark exists.

## Brand architecture
- **PrivexLabs Core** — the institution
- **Privex Knowledge** — research, intelligence, evaluation, academy, publishing
- **Privex AI Engine** — models, adaptation, fine-tuning, agents, AI engineering
- **Privex Infrastructure** — private AI, compute, inference, deployment, observability
- **PrivexBot** — owned products, pilots, experiments
- **Privex Solutions** — enterprise AI, automation, industry solutions

Pillars share one system, differentiated by treatment (see Visual Foundations), never by separate palettes.

## Design philosophy
Precision without coldness. Technology without cliché. Intelligence without arrogance. African relevance without visual stereotypes. Enterprise credibility without corporate blandness. Sits between a research laboratory, an engineering organization, and a serious knowledge institution.

## CONTENT FUNDAMENTALS
- **Tone:** clear, precise, calm, evidence-based, confident, practical, direct. Written by engineers and researchers, edited like a serious publication.
- **Structure:** problem → what we tested → what we learned → what works → where it fails → what we built.
- **Casing:** sentence case everywhere (headlines, buttons, nav). ALL-CAPS reserved for mono labels/annotations ("01 / RESEARCH", "PILOT", "MODEL v2.3").
- **Person:** "we" for PrivexLabs work; "you / your organization" for the customer.
- **Banned:** hype ("revolutionary", "game-changing"), exclamation marks, emoji, empty futurism, exaggerated claims.
- **Examples:**
  - Hero: "Private AI, built on your data, in your languages, under your control."
  - Research: "We evaluated 6 open models on Swahili financial-document extraction. Two were usable. Here is where the others fail."
  - Product: "PrivexBot Docs answers from your documents only. Every answer cites its source."
  - Status: "Inference cluster LG-1 — operational. 99.97% uptime, 30 days."

## VISUAL FOUNDATIONS — "Mineral & Signal"
- **Color:** deep viridian (#0E5A4A, `--color-brand-primary`) is the owned hue — mineral green-teal used in an uncommon, institutional way. Foundation is graphite-green near-black (#0C110F), never pure black or navy. Neutrals are green-cast engineered paper (#EFF2EC surface), never beige or grey. Brass (#C0912F) is the single signal accent — thin rules, markers, index numbers, active states — sparing, never large fills. Semantics stay in-family (muted, green-cast). Ramps in `tokens/colors.css`; dark theme via `[data-theme="dark"]`.
- **Type:** Archivo (UI + headings), Newsreader (editorial serif — research titles, pull quotes, long-form), IBM Plex Mono (code, data, labels). Restrained headlines: display 56px max, tracking −2%. The rhythm: mono uppercase label above, Archivo headline, generous space below. Knowledge leads with Newsreader; product/infra are Archivo + Plex Mono only.
- **Layout:** architectural, hairline-ruled — structure carried by 1px lines (`--color-divider`), not shadows or fills. 12-col grid, 24px gutter. Containers: editorial 680 / content 1080 / wide 1320 / dashboard 1600.
- **Corners:** 2px default, 4px cards, 8px modals. No pills except badges (`--radius-round` on badges only).
- **Cards:** 1px border on elevated surface, 4px radius, **no shadow** at rest; `--shadow-1` on hover where interactive; `--shadow-2` overlays only.
- **Backgrounds:** flat token surfaces. No gradients, no glassmorphism, no blur (blur only on modal scrims). Dark foundation bands (#0C110F) for infrastructure/engineering content.
- **Motifs:** registration/crop marks at section corners; hairline grids; orthogonal signal lines with square nodes; mono index annotations ("01 / RESEARCH"); layered-system diagrams. No blobs, circuit boards, neural nets, brains, robots, African maps/patterns.
- **Hover:** darker fill (primary→`--viridian-700`) or surface→muted; underline on links. **Press:** darker still, no scale. **Focus:** 2px viridian outline, 2px offset.
- **Motion:** engineered — 120/200/320ms, `cubic-bezier(.2,0,0,1)`; fades and 4–8px translates; data-flow line animation in diagrams only. No parallax/particles/floating loops. Reduced-motion respected globally.
- **Imagery:** documentary, contemporary, technology-oriented; African when relevant, never staged or stereotyped. Slight cool grade. No stock clichés or generated "AI art". Without photography, use the diagram language.
- **Diagrams:** part of the brand — 1.5px lines, square 4px-radius nodes, orthogonal connectors, Plex Mono labels, viridian active paths, brass signals/annotations.

## LOGO & ASSETS (`assets/`)
Original mark in the system's own diagram language: a rounded **boundary square** (the private boundary) containing an orthogonal **"P" trace** (signal path) that terminates in a **brass node** (signal terminal). Pure geometry, token colors only.
- `assets/mark.svg` / `mark-dark.svg` / `mark-mono.svg` — icon on light / dark / single-color (currentColor)
- `assets/logo.svg` / `logo-dark.svg` / `logo-mono.svg` — horizontal lockups
- `assets/favicon.svg` — filled viridian tile for ≤24px (favicon, app icon)
- `assets/avatar.svg` — 512×512 social avatar on foundation dark
- Rules: clear space = brass-node width all sides; minimums lockup 96px / mark 20px (below → favicon tile); never rotate, recolor outside tokens, shadow, stretch, or detach the node. Full sheet: `guidelines/brand-logo.html` + `brand-logo-rules.html`; usage table in `assets/README.md`.
- In React, `<Wordmark mark />` renders mark + name; pillar lockups stay typed (one shared mark for all pillars).

## ICONOGRAPHY
No icon assets provided. Standard: **Lucide** via CDN (geometric, 1.5px stroke — matches diagram line weight), sizes 16/20/24 (`--icon-*`). Never emoji as icons; unicode arrows (→ ↓) permitted inside mono annotations only. Flagged as substitution — replace with a proprietary set when one exists.

## Fonts — substitution flag
No font files provided. Google Fonts stand-ins for technical credibility + wide Latin/African-language support: Archivo, Newsreader, IBM Plex Mono (`tokens/fonts.css`). If PrivexLabs has licensed typefaces, provide files and this layer swaps in place.

## SOCIAL PUBLISHING SYSTEM
One visual grammar across platforms; recognizable without the logo: mono category header ("01 / RESEARCH"), token colors, wordmark or registration marks, evidence-led copy. Category treatments — Research: editorial serif on paper or dark, one number or finding; Engineering/Infrastructure: schematic diagram on foundation dark; Product: UI-forward on paper; Academy: educational, lighter density; Case Study: outcome metric + quote; Leadership: serif quote on dark. Formats: 1080×1350 (LinkedIn/IG), 1080×1080 (stat), 1600×900 (X/blog). Templates in `social/`.

## CONTENT OPERATING SYSTEM
- **Pillars:** PrivexLabs (company) · Knowledge (research/education) · PrivexBot (products/experiments) · AI Engine (engineering/models) · Infrastructure (private AI/ops) · Solutions (customer outcomes). Never blurred.
- **Lifecycle:** IDEA → RESEARCH → DRAFT → EDITORIAL REVIEW → TECHNICAL REVIEW → BRAND REVIEW → DESIGN → APPROVAL → SCHEDULE → PUBLISH → MEASURE → LEARN → REUSE.
- **Statuses:** IDEA, DRAFT, REVIEW, DESIGN, APPROVED, SCHEDULED, PUBLISHED, REPURPOSE, ARCHIVED.
- **Metadata per piece:** content ID (e.g. PXC-2026-041), title, category, audience, author, source (research/product/engineering/customer/experiment/academy/community — never "fill the calendar"), status, platform(s), publish date, campaign, related product, related research, CTA, performance.
- **Repurposing:** one serious source → executive summary → article → LinkedIn carousel → X thread → short video → academy lesson → newsletter → quote card → case study (see `social/content-lifecycle.html`).

## BRAND GOVERNANCE
- Tokens only — never hardcode colors/sizes; new colors require a token proposal.
- One accent: brass, sparing. One diagram language (SystemDiagram rules). No gradients, glassmorphism, mixed icon sets, emoji, or hype copy.
- Pillar lockups: wordmark + mono pillar label; never separate logos per pillar.
- Accessibility: WCAG AA contrast, visible focus (2px viridian), 44px touch targets, semantic HTML, reduced-motion respected.
- Responsive: mobile-first reflow — pillar grids stack, dashboard tables scroll, editorial column stays 680px; never merely shrink desktop.
- The test before shipping: could someone remove the logo and still recognize Privex? If not, strengthen the system, don't decorate the screen.

## Components (window namespace — see SKILL.md)
core: Button, Badge, Tag, Card, Callout · forms: Field, Input, Select, Switch · navigation: SiteHeader, Wordmark, Tabs, Breadcrumb · data: DataTable, Stat, MetricGrid, CodeBlock · privex: SystemDiagram, ProductLifecycle, ModelCard, ResearchCard.
**Intentional additions** (no source inventory existed — all components authored from the brief): Wordmark (typed mark; `mark` prop adds the boundary-square symbol from `assets/`).

## Index
- `styles.css` — global entry (imports all tokens)
- `tokens/` — colors, typography, spacing, motion, fonts, base
- `guidelines/` — foundation specimen cards
- `assets/` — logo/mark variations, favicon, avatar (see `assets/README.md`)
- `components/` — core/, forms/, navigation/, data/, privex/ (see each `*.prompt.md`)
- `ui_kits/` — website, knowledge, privexbot, infrastructure (each with README + index.html starting point)
- `stationery/` — letterheaded documents: letter, memo, invoice (standard + pro forma), board resolution, offer letter, minutes — print-ready `<doc-page>` templates with editable fields (see `stationery/README.md`)
- `social/` — social templates + content lifecycle card
- `SKILL.md` — agent-facing usage guide
