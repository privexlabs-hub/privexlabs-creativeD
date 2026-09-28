// Verbatim transcription of the PrivexLabs Creative Engine canvas data
// (design-source/PrivexLabs Creative Engine.dc.html, plus the timing tokens,
// text defaults and hero copy from PrivexLabs Animation Library.dc.html).
// Do not reword: every string is copied exactly from the canvas source.

export interface TocEntry { k: string; l: string; id: string }
export interface Tile { k: string; n: string; d: string; href: string }
export interface Question { k: string; q: string; d: string; one: boolean }
export interface Behaviour { k: string; n: string; m: string; d: string }
export interface Rule { t: string; d: string }
export interface Metaphor { id: string; topic: string; name: string; idea: string; use: string; lines: string }
export interface Concept { k: string; n: string; log: string; why: string; status: string; selected: boolean }
export interface Beat { t: string; b: string; p: string; s: string }
export interface Sound { n: string; f: string; d: string; u: string }
export interface Platform { n: string; f: string; s: string; z: string; l: string; c: string }
export interface Recipe { k: string; n: string; s: string[] }
export interface Station { k: string; n: string; o: string; t: string; last: boolean }
export interface FrameworkRow { a: string; b: string }
export interface Framework { k: string; n: string; rows: FrameworkRow[] }
export interface ModuleSize { label: string; w: number; h: number }
export interface HeroCopy { label: string; title: string; lead: string }
export interface SectionCopy { label: string; title: string; lead?: string }
export interface StoryQuote { before: string; highlight: string; after: string }
export interface TimingToken { v: string; n: string; d: string }

export const TOC: TocEntry[] = [
  { k: '00', l: 'STUDIO', id: 'studio' },
  { k: '01', l: 'STANDARD', id: 'standard' },
  { k: '02', l: 'MOTION', id: 'motion' },
  { k: '03', l: 'VISUAL', id: 'visual' },
  { k: '04', l: 'METAPHORS', id: 'metaphors' },
  { k: '05', l: 'STORY', id: 'story' },
  { k: '06', l: 'SOUND', id: 'sound' },
  { k: '07', l: 'PLATFORMS', id: 'platforms' },
  { k: '08', l: 'GUIDE', id: 'guide' },
  { k: '09', l: 'PRODUCTION', id: 'production' },
  { k: '10', l: 'MANIFEST', id: 'manifest' },
  { k: '11', l: 'FILES', id: 'files' },
];

export const TILES: Tile[] = [
  { k: 'MOTION', n: 'Animation library', d: '23 reusable modules', href: '/animation-library/' },
  { k: 'VIDEO', n: 'Brand film 01', d: '34s · 4 formats', href: '/brand-story/' },
  { k: 'TEMPLATES', n: 'Social & marketing', d: '9 editable templates', href: '/templates/' },
  { k: 'CAMPAIGNS', n: 'Three campaigns', d: '3 × 7 formats', href: '/campaigns/' },
];

export const QUESTIONS: Question[] = [
  { k: '01', q: 'What is this about?', d: 'One subject. If it takes two sentences, it is two assets.', one: false },
  { k: '02', q: 'Why should someone care?', d: 'Name the cost, risk or opportunity in their terms.', one: false },
  { k: '03', q: 'What should they remember?', d: 'A line they could repeat to a colleague.', one: false },
  { k: '04', q: 'What should they do next?', d: 'One action, one URL.', one: false },
  { k: '05', q: 'What is the ONE thing?', d: 'Write it first. Every frame, word and sound serves it.', one: true },
];

export const BEHAVIOURS: Behaviour[] = [
  { k: '01', n: 'Settle', m: 'M10', d: 'Things arrive into order. Scattered becomes aligned. Our primary entrance.' },
  { k: '02', n: 'Route', m: 'S01', d: 'Travel follows orthogonal paths with square corners. Never curves or arcs.' },
  { k: '03', n: 'Pulse', m: 'M15', d: 'Brass signals mark the moment of meaning. Sparing: under 5% of frame.' },
  { k: '04', n: 'Enclose', m: 'M13', d: 'A boundary draws around what matters. Privacy and control.' },
  { k: '05', n: 'Build', m: 'M14', d: 'Capability stacks layer by layer from the bottom up.' },
];

export const MOTION_RULES: Rule[] = [
  { t: 'EASING', d: 'cubic-bezier(.2,0,0,1) for entrances; (.65,0,.35,1) for morphs. Back-ease only on the brass node pop.' },
  { t: 'TIMING', d: 'UI 120/200/320ms. Film: enter 600–900ms, transition 1.2–1.4s, hold copy at least 2–3s.' },
  { t: 'STAGGER', d: '70ms between words, 140ms between lines, up to 0.8s random delay across point fields.' },
  { t: 'TYPOGRAPHY', d: 'Headlines mask-rise; statements word-stagger; questions type on behind a brass cursor; labels type on in mono.' },
  { t: 'COLOUR MOVEMENT', d: 'Grey → viridian means “becoming active”. Brass appears only at the moment of meaning.' },
  { t: 'TRANSITIONS', d: 'Grid wipe (X01), signal cut (X02) and boundary zoom (X03). Otherwise hard cuts on the beat.' },
  { t: 'CAMERA', d: 'Slow push of up to 3.5% over a whole film. No parallax, shake or rotation.' },
  { t: 'PACING', d: 'Something always moves, but only one thing leads. Short-form: a new idea every 3s.' },
];

export const VISUAL: Rule[] = [
  { t: 'Shapes', d: 'Squares and rounded boundary squares (2–9% radius). No circles, blobs or organic forms.' },
  { t: 'Patterns', d: 'Dot grid (24/48px), hairline grid, registration marks at corners.' },
  { t: 'Iconography', d: 'Lucide at 1.5px stroke, sized 16/20/24. Metaphor glyphs for section markers.' },
  { t: 'Illustration', d: 'Diagrams only: 1.5px lines, square nodes, orthogonal connectors, mono labels.' },
  { t: 'Photography', d: 'Documentary and contemporary, cool grade (−5 temp, −10 saturation), African context when relevant, never staged.' },
  { t: '3D', d: 'Only for physical infrastructure (servers, devices). Matte clay in neutral-200; no chrome, glass or glow.' },
  { t: 'Lighting', d: 'Flat, even studio light. No lens flares, bloom or neon rim light.' },
  { t: 'Texture', d: 'None. Flat token surfaces. Structure comes from hairlines, not noise or grain.' },
  { t: 'Composition', d: '12-column grid. Type on one side, system on the other. Crop marks frame hero moments.' },
  { t: 'Hierarchy', d: 'Mono label → Archivo headline → one supporting line → CTA. Max three levels per frame.' },
  { t: 'Colour', d: 'Foundation, paper or viridian grounds. Viridian = active; brass = signal (under 5%). No gradients.' },
  { t: 'CTA treatment', d: 'Solid 2px-radius block, sentence case, mono arrow. One per asset, always with a URL.' },
];

export const METAPHORS: Metaphor[] = [
  { id: 'M10', topic: 'TRANSFORMATION', name: 'Complexity → clarity', idea: 'Scattered records settle into order.', use: 'Openers, discovery, consulting', lines: '“From scattered to structured.” “Make sense of it.”' },
  { id: 'M11', topic: 'DATA', name: 'Data → intelligence', idea: 'Raw points condense into a measurable result.', use: 'Outcomes, statistics, case studies', lines: '“Your data already knows.” “Put it to work.”' },
  { id: 'M12', topic: 'AUTOMATION', name: 'Manual → automated', idea: 'Irregular work in, ordered output out.', use: 'Workflow automation, operations', lines: '“Less manual.” “Repetitive work should run itself.”' },
  { id: 'M13', topic: 'PRIVACY & CONTROL', name: 'Inside the boundary', idea: 'Data moves freely inside; nothing leaves.', use: 'Private AI, on-prem, security', lines: '“AI that stays inside.” “Your walls, your AI.”' },
  { id: 'M14', topic: 'INFRASTRUCTURE', name: 'Layered system', idea: 'Capability is built layer by layer.', use: 'Infrastructure, architecture explainers', lines: '“Built to operate.” “From model to workflow.”' },
  { id: 'M15', topic: 'INTEGRATION', name: 'Connected systems', idea: 'Isolated systems join through one core.', use: 'Integration, AI in existing tools', lines: '“AI inside the systems you already run.”' },
  { id: 'M16', topic: 'TRANSFORMATION', name: 'Problem → system', idea: 'One pass turns tangled process into designed routes.', use: 'Before/after, strategy', lines: '“Solve the problem, not the trend.”' },
  { id: 'M17', topic: 'INTELLIGENCE', name: 'Knowledge index', idea: 'Documents become a structured, searchable index.', use: 'RAG, document intelligence, knowledge', lines: '“Every answer, from your documents.”' },
];

export const CONCEPTS: Concept[] = [
  { k: 'A', n: 'Inside', log: 'Scattered data finds order, connects, becomes a system, and the system’s boundary closes into our mark.', why: 'Selected. It carries the full arc with no narrator, and it ends on the logo, so the brand is the takeaway.', status: 'PRODUCED', selected: true },
  { k: 'B', n: 'The pile', log: 'A stack of manual tasks grows until one line starts routing them away, one by one.', why: 'Strong for automation. Too narrow for the brand; kept as the CMP-03 story.', status: 'CAMPAIGN', selected: false },
  { k: 'C', n: 'One line', log: 'A single orthogonal line travels from a question to a working system in one unbroken take.', why: 'Elegant, but abstract without data. Kept as a 6s bumper (S01 + L02).', status: 'BUMPER', selected: false },
];

export const BEATS: Beat[] = [
  { t: '00–05s', b: '01 Problem', p: 'Fragments of documents, emails and logs drift. “Your business is full of data.”', s: 'Room tone. Scattered soft ticks (Tick_01).' },
  { t: '05–10s', b: '02 Data', p: 'Fragments settle into a grid; a brass scan finds nothing moving. “Most of it just sits there.”', s: 'Ticks align to a slow grid; silence under the scan.' },
  { t: '10–16s', b: '03 Intelligence', p: 'Orthogonal routes connect nodes; brass signals travel. “Connected, it starts to mean something.”', s: 'Connect_01 on each route; Pulse_01 on signals.' },
  { t: '16–22s', b: '04 System', p: 'Points regroup into four layers; a private boundary draws. “Built into a system you control.”', s: 'Bed swells; room tone drops as the boundary closes.' },
  { t: '22–27s', b: '05 Capability', p: 'Outputs flow to operations, customers and decisions. “Working inside your business.”', s: 'Rhythmic pulse at 96 BPM.' },
  { t: '27–34s', b: '06 Mark', p: 'The boundary shrinks into the mark; the P trace draws; the brass node lands. “Your data. Your AI. Your infrastructure.”', s: 'Resolve_01 sting on the node; 1.5s of silence to end.' },
];

export const SOUNDS: Sound[] = [
  { n: 'Tick', f: 'PrivexLabs_SFX_Tick_01.wav', d: '8ms filtered click, 2.8kHz', u: 'Points appearing, fragments, type-on' },
  { n: 'Pulse', f: 'PrivexLabs_SFX_Pulse_01.wav', d: 'Soft sine blip, 660Hz, 120ms', u: 'Brass signals, CTA node blink' },
  { n: 'Connect', f: 'PrivexLabs_SFX_Connect_01.wav', d: 'Two-note rise, 440→660Hz', u: 'Lines connecting, routes completing' },
  { n: 'Cut', f: 'PrivexLabs_SFX_Cut_01.wav', d: 'Filtered noise sweep, 350ms', u: 'X01/X02 transitions only' },
  { n: 'Resolve', f: 'PrivexLabs_SFX_Resolve_01.wav', d: 'Fifth + octave chord, 1.6s decay', u: 'Logo node landing; end cards' },
  { n: 'Ambient bed', f: 'PrivexLabs_SFX_AmbientBed_20s.wav', d: 'Low sine drone, A1 + E2, slow swell', u: 'Under loops and films' },
];

export const PLATFORMS: Platform[] = [
  { n: 'LinkedIn feed', f: 'Portrait / square', s: '1080×1350 · 1080×1080', z: '64px margins', l: '6–30s', c: 'Headline top-left; system visual bottom; mono category label.' },
  { n: 'LinkedIn ad / link', f: 'Landscape', s: '1200×627', z: 'Keep text out of the bottom 15%', l: 'Static', c: 'Headline left, visual right, CTA in copy.' },
  { n: 'LinkedIn document', f: 'Carousel PDF', s: '1080×1350', z: '96px margins', l: '6–10 slides', c: 'Cover = question; slide per step; last slide = CTA.' },
  { n: 'Instagram feed', f: 'Portrait', s: '1080×1350', z: 'Centre 1080×1080 must read alone', l: '≤30s', c: 'Visual-led; headline 100px+.' },
  { n: 'Stories / Reels', f: 'Vertical', s: '1080×1920', z: 'Top 250px, bottom 340px, right 120px', l: '6–15s', c: 'Hook in 1s; stacked headline; CTA above the bottom safe zone.' },
  { n: 'TikTok / Shorts', f: 'Vertical', s: '1080×1920', z: 'As Reels, plus the bottom 400px on TikTok', l: '9–30s', c: 'Faster cuts (2s); on-screen text for every beat.' },
  { n: 'X', f: 'Landscape / square', s: '1600×900 · 1080×1080', z: 'Centre-weighted crop', l: '≤15s', c: 'Single statement; big type; mono label.' },
  { n: 'YouTube', f: 'Landscape', s: '1920×1080', z: 'Title-safe 90%', l: '30s–4m', c: 'Brand film, explainers; 1280×720 thumbnail.' },
  { n: 'Display / web ads', f: 'Various', s: '1200×627 · 300×250 · 728×90', z: 'Logo always visible', l: '≤15s loop', c: 'One metaphor loop + headline + CTA.' },
  { n: 'Presentations', f: '16:9', s: '1920×1080', z: '104px margins', l: '—', c: 'TPL-09 cover; hairline dividers; a dark band for technical slides.' },
];

export const RECIPES: Recipe[] = [
  {
    k: '01',
    n: 'Create a new social post',
    s: [
      'Write the ONE thing in one sentence.',
      'Pick the category label (01 / PRIVATE AI …) and content ID.',
      'Choose a template: number = TPL-01, principle = TPL-02, steps = TPL-03.',
      'Pick a metaphor by message (section 04).',
      'Edit the copy in place; check contrast; export PNG at 1×.',
    ],
  },
  {
    k: '02',
    n: 'Modify a template',
    s: [
      'Duplicate the template file; never edit the master.',
      'Click any text to edit; keep the three-level hierarchy.',
      'Swap the visual by changing data-pm to any module ID.',
      'Use the Tweaks panel for theme, motion freeze and safe zones.',
      'Name the export PrivexLabs_Social_[Subject]_[NN]_[Size].png.',
    ],
  },
  {
    k: '03',
    n: 'Create a new advertisement',
    s: [
      'Start from a campaign concept or write a new one (framework A).',
      'Build the hero 16:9 first, then recompose for each format.',
      'Motion: metaphor loop → headline → proof → end card.',
      'Add sound from the kit; check it muted.',
      'Export all formats; log them in the manifest.',
    ],
  },
  {
    k: '04',
    n: 'Make a 15s short-form video',
    s: [
      '0–2s hook: a moving metaphor plus a question or claim.',
      '2–5s idea: one headline (T01 mask rise).',
      '5–10s proof: metaphor resolves, or a number counts (T05).',
      '10–12s remember: the line to repeat.',
      '12–15s end card: mark, CTA, URL (C01 + L01 hold).',
    ],
  },
  {
    k: '05',
    n: 'Adapt between platforms',
    s: [
      'Keep the ONE thing and the metaphor; change the composition.',
      'Landscape: type left, system right.',
      'Portrait: headline top, system centre, CTA bottom.',
      'Vertical: respect safe zones; stack the headline; enlarge type by 20%.',
      'Re-time motion: vertical cuts 20% faster.',
    ],
  },
  {
    k: '06',
    n: 'Combine assets',
    s: [
      'Grounds: signal field (M01) or hairline grid (M02).',
      'One metaphor per frame.',
      'Type from the T-modules or template markup.',
      'Transitions only between ideas, never within.',
      'Always end on L01 (hold) or an end card.',
    ],
  },
  {
    k: '07',
    n: 'Choose a visual metaphor',
    s: [
      'Data or value → M11. Mess → order → M10.',
      'Automation → M12. Privacy or control → M13.',
      'Infrastructure → M14. Integration → M15.',
      'Strategy or before/after → M16. Knowledge or documents → M17.',
      'Still unsure? Go back to the ONE thing.',
    ],
  },
  {
    k: '08',
    n: 'Use type and motion',
    s: [
      'Archivo 800 display, tracking −4 to −5%.',
      'Newsreader for quotes and ideas; Plex Mono for labels and data.',
      'Minimum 24px in 1080p frames.',
      'Hold each line 2–3s before the next.',
      'Accent one phrase in viridian per headline.',
    ],
  },
];

export const DOS: string[] = [
  'Write the ONE thing before designing.',
  'Use token colours only; viridian means active, brass means signal.',
  'Compose natively for each format.',
  'Make every asset readable with the sound off.',
  'Pair every number with its source.',
  'End every motion asset on the mark or an end card.',
];

export const DONTS: string[] = [
  'Robots, humanoids, glowing brains, circuit boards, neural-net webs.',
  'Neon, holograms, lens flares, gradients, glassmorphism.',
  'Random code screens or fake dashboards as decoration.',
  'Curves, arcs, bouncing or rotating elements.',
  'Hype words: revolutionary, game-changing, unleash, supercharge.',
  'Exclamation marks or emoji.',
  'More than one CTA, or brass as a large fill.',
  'Invented statistics or unattributed client claims.',
];

export const PIPELINE: Station[] = [
  { k: '01', n: 'Idea', o: 'A problem worth talking about, with a source', t: 'Content ID PXC-YYYY-NNN', last: false },
  { k: '02', n: 'Creative concept', o: 'The ONE thing + who it is for', t: 'Framework A: brief', last: false },
  { k: '03', n: 'Visual metaphor', o: 'One module from the library', t: 'Section 04 decision table', last: false },
  { k: '04', n: 'Copy', o: 'Label, headline, line, CTA', t: 'Framework B: copy formulas', last: false },
  { k: '05', n: 'Storyboard', o: 'Six beats, muted-first', t: 'Framework C: storyboard', last: false },
  { k: '06', n: 'Design', o: 'Hero frame on a template', t: 'TPL-01…09', last: false },
  { k: '07', n: 'Animation', o: 'Assemble modules on the beats', t: 'px-motion.js · animations-v3', last: false },
  { k: '08', n: 'Sound', o: 'Cues from the kit on the beats', t: 'Sound/PrivexLabs_SFX_*.wav', last: false },
  { k: '09', n: 'Render', o: 'Master at 1920×1080 or 1080×1920', t: 'Share → Export → Video', last: false },
  { k: '10', n: 'Platform adaptation', o: 'Recompose per format', t: 'Section 07 specs', last: false },
  { k: '11', n: 'Export', o: 'Named files + manifest row', t: 'Naming convention', last: false },
  { k: '12', n: 'Publish', o: 'Schedule, measure, repurpose', t: 'Status: PUBLISHED → REPURPOSE', last: true },
];

export const FRAMEWORKS: Framework[] = [
  {
    k: 'A',
    n: 'Creative brief',
    rows: [
      { a: 'ONE THING', b: 'The sentence the audience should repeat.' },
      { a: 'AUDIENCE', b: 'Role, sector, what they worry about.' },
      { a: 'PILLAR', b: 'Solutions · Infrastructure · Knowledge · AI Engine · PrivexBot' },
      { a: 'METAPHOR', b: 'Module ID + why.' },
      { a: 'PROOF', b: 'The number, case or principle, with a source.' },
      { a: 'CTA', b: 'One action + URL.' },
    ],
  },
  {
    k: 'B',
    n: 'Copy formulas',
    rows: [
      { a: 'PROBLEM', b: '“[Cost] is hiding in [place].”' },
      { a: 'OWNERSHIP', b: '“Your [asset]. Your AI. Your [control].”' },
      { a: 'CONTRAST', b: '“Less [pain]. More [capability].”' },
      { a: 'QUESTION', b: '“Where can AI [outcome] in your [process]?”' },
      { a: 'PROOF', b: '“[Number] [unit] — [what changed].”' },
      { a: 'RULE', b: 'Sentence case, no hype, no exclamation marks.' },
    ],
  },
  {
    k: 'C',
    n: 'Storyboard — six beats',
    rows: [
      { a: '1 HOOK', b: 'Motion first; the problem is visible.' },
      { a: '2 TENSION', b: 'Why it matters, in one line.' },
      { a: '3 TURN', b: 'The metaphor transforms.' },
      { a: '4 PROOF', b: 'Number, system or principle.' },
      { a: '5 REMEMBER', b: 'The ONE thing, held for 2–3s.' },
      { a: '6 ACT', b: 'End card: mark, CTA, URL.' },
    ],
  },
];

export const TREE: string = 'PrivexLabs/\n├── Brand/             logo, mark, favicon, avatar (SVG)\n├── Animation-Library/ WebM loops + GIFs from px-motion\n├── Graphics/          patterns + metaphor glyphs (SVG)\n├── Templates/         editable SVG templates\n├── Social/            template PNG exports\n├── Campaigns/         CMP-01 · CMP-02 · CMP-03 PNGs\n├── Presentations/     cover exports\n├── Sound/             SFX kit (WAV)\n├── Source/            px-motion.js · brand-story.jsx\n└── Documentation/     README · manifest (json/csv) · briefs\n\nLive sources (project root):\n  PrivexLabs Creative Engine.dc.html\n  PrivexLabs Animation Library.dc.html\n  PrivexLabs Brand Story.dc.html\n  PrivexLabs Social Templates.dc.html\n  PrivexLabs Campaigns.dc.html';

export const MANIFEST_GROUPS: string[] = ['All', 'Video', 'Motion', 'Template', 'Campaign', 'Brand', 'Sound'];

export const FIELD_LABELS: Record<string, string> = {
  label: 'Category label',
  id: 'Content ID / page',
  number: 'Number',
  headline: 'Headline',
  body: 'Supporting line',
  footer: 'Footer line',
  quote: 'Quote',
  attribution: 'Attribution',
  steps: 'Steps — one per line: Name — description',
  items: 'Bullets — one per line',
  url: 'URL',
  cta: 'Button text',
  tag: 'Tag',
  details: 'Details — one per line: Key: value',
  note: 'Small note',
};

export const FIELD_ROWS: Record<string, number> = {
  headline: 3,
  body: 3,
  quote: 4,
  steps: 7,
  items: 4,
  details: 3,
};

export const FORMAT_HINTS: Record<'PNG' | 'JPG' | 'PDF' | 'WEBM' | 'MP4', string> = {
  PNG: 'Lossless still. Best for social posts and slides.',
  JPG: 'Smaller still. Best for email and web ads.',
  PDF: 'Single page at print size. Best for covers, one-pagers and sharing.',
  WEBM: 'Seamless loop of the animated visual, encoded frame by frame. Plays on LinkedIn, X and the web.',
  MP4: 'Real-time recording of one loop (keep this tab open). MP4 in Chrome/Safari; falls back to WebM in other browsers.',
};

export const MODULE_SIZES: ModuleSize[] = [
  { label: '1920×1080', w: 1920, h: 1080 },
  { label: '1080×1080', w: 1080, h: 1080 },
  { label: '1080×1350', w: 1080, h: 1350 },
  { label: '1080×1920', w: 1080, h: 1920 },
];

export const HERO: HeroCopy = {
  label: 'PRIVEXLABS / CREATIVE ENGINE v1.0 — CREATIVE, MOTION & PRODUCTION SYSTEM',
  title: 'One system. Every asset looks like us.',
  lead: 'The rules, libraries, templates, campaigns and workflow for making PrivexLabs ads, social posts, videos and presentations, whenever they\'re made and whoever makes them.',
};

export const STUDIO_STEPS: string[] = [
  'Pick a template or campaign',
  'Edit the text on the left',
  'Download PNG or animated WebM',
];

export const STORY_QUOTE: StoryQuote = {
  before: 'What the audience remembers: ',
  highlight: 'the boundary becomes the logo.',
  after: ' Your data, your AI and your infrastructure sit inside it.',
};

export const FILES_LEAD: string = 'PrivexLabs_[Area]_[Subject]_[Variant]_[Size].[ext]. Content IDs: PXC-YYYY-NNN. Campaigns: CMP-NN. Templates: TPL-NN. Motion modules: M/L/T/S/X/C + number.';

export const SECTIONS: Record<string, SectionCopy> = {
  studio: {
    label: '00 / TEMPLATE STUDIO — EDIT · PREVIEW · DOWNLOAD',
    title: 'Make an asset in three steps.',
  },
  standard: {
    label: '01 / QUALITY STANDARD',
    title: 'Recognition, clarity, beauty, consistency, usefulness.',
    lead: 'Quality over quantity. Every asset answers five questions before design starts. If the fifth is vague, stop.',
  },
  motion: {
    label: '02 / MOTION LANGUAGE — “SIGNAL”',
    title: 'Five behaviours. Nothing else moves.',
  },
  visual: {
    label: '03 / VISUAL LANGUAGE',
    title: 'Mineral & Signal, extended to marketing.',
    lead: 'The design system stays the source of truth. Marketing adds two things: a display scale above 56px, and motion beyond UI timing.',
  },
  metaphors: {
    label: '04 / VISUAL METAPHOR LIBRARY',
    title: 'Show what we do. Never robots, brains or neon.',
    lead: 'Choose by message, not by look. Each metaphor is a live module that works as a loop, a post visual, an ad or a film scene.',
  },
  story: {
    label: '05 / BRAND STORY',
    title: 'Three concepts. We produced “Inside”.',
  },
  sound: {
    label: '06 / SOUND',
    title: 'Quiet, precise, synthetic, never sci-fi.',
    lead: 'Everything must work muted; sound adds texture, never information. Sine and filtered-noise sources only. No risers, booms, glitches or voice-of-AI effects. Mix social to −14 LUFS, film to −16 LUFS, and SFX 6 dB under any music.',
  },
  platforms: {
    label: '07 / PLATFORM SPECS',
    title: 'Recompose for every format. Never crop.',
  },
  guide: {
    label: '08 / USAGE GUIDE',
    title: 'How to make the next asset.',
  },
  production: {
    label: '09 / CONTENT PRODUCTION SYSTEM',
    title: 'Idea to publish in twelve stations.',
    lead: 'Each station has one output and one starting point, so no piece starts from zero.',
  },
  manifest: {
    label: '10 / ASSET MANIFEST',
    title: 'Everything in the library.',
  },
  files: {
    label: '11 / FILES & NAMING',
    title: 'Find anything in two clicks.',
    lead: 'PrivexLabs_[Area]_[Subject]_[Variant]_[Size].[ext]. Content IDs: PXC-YYYY-NNN. Campaigns: CMP-NN. Templates: TPL-NN. Motion modules: M/L/T/S/X/C + number.',
  },
};

export const TIMING_TOKENS: TimingToken[] = [
  { v: '120ms', n: 'State', d: 'Hover, press, toggles' },
  { v: '200ms', n: 'Reveal', d: 'Labels, small entrances' },
  { v: '320ms', n: 'Structural', d: 'Panels, layout changes' },
  { v: '600–900ms', n: 'Film · enter', d: 'Headline rises, element settles' },
  { v: '1.2–1.4s', n: 'Film · transition', d: 'Grid wipe, signal cut, boundary zoom' },
  { v: '2–3s', n: 'Film · hold', d: 'Minimum on-screen time for any line of copy' },
  { v: '70 / 140ms', n: 'Stagger', d: 'Words / lines' },
  { v: 'cubic-bezier(.2,0,0,1)', n: 'Standard ease', d: 'All entrances. In-out (.65,0,.35,1) for morphs' },
];

export const ANIM_TEXT_DEFAULTS: Record<string, string> = {
  T01: 'Your data.\nYour AI.\nYour infrastructure.',
  T02: 'Build intelligence into your business.',
  T03: 'Where can AI create value in your organization?',
  T04: '01 / PRIVATE AI',
  C01: 'Start a conversation',
};

export const ANIM_HERO: HeroCopy = {
  label: '02 / MOTION LANGUAGE — “SIGNAL”',
  title: 'Everything moves the way a signal moves.',
  lead: 'Orthogonal paths. Square nodes. Order arriving from noise. Every module below is one reusable function in px-motion.js: seamless loops, three palettes, text and timing overrides, exportable to video and GIF.',
};
