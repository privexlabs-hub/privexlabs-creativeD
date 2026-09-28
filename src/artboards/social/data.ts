/**
 * The nine reusable social templates, transcribed from PrivexLabs Social Templates.dc.html.
 * Every default is the canvas's own copy. `*word*` = accent, new line = line break.
 * Multi-line fields: steps are "Name — description" per line, items one per line,
 * details "Key: value" per line.
 */
export type SocialTheme = "dark" | "light";

export interface SocialTemplate {
  code: string; slug: string; name: string; w: number; h: number;
  platform: string;
  /** True where the canvas follows the page theme; false where the artboard is fixed. */
  themed: boolean;
  /** The motion module in the artboard, or null. */
  vis: string | null;
  /** The library file this artboard is published as (under public/PrivexLabs/). */
  file: string;
  fields: Record<string, string>;
}

export const SOCIAL_TEMPLATES: SocialTemplate[] = [
  { code: "TPL-01", slug: "tpl-01", name: "Statistic", w: 1080, h: 1080, platform: "1080×1080 · INSTAGRAM · LINKEDIN FEED", themed: true, vis: "M11",
    file: "Social/PrivexLabs_Social_TPL-01_Statistic_1080x1080.png",
    fields: { label: "07 / KNOWLEDGE", id: "PXC-2026-041", number: "5", headline: "questions every business should answer before adopting AI.", body: "Where AI creates value. How to use proprietary data. How to keep control. How to integrate. How to build capability.", footer: "READ THE FIVE → PRIVEXLABS.COM" } },
  { code: "TPL-02", slug: "tpl-02", name: "Quote / principle", w: 1080, h: 1350, platform: "1080×1350 · LINKEDIN · INSTAGRAM PORTRAIT", themed: false, vis: null,
    file: "Social/PrivexLabs_Social_TPL-02_Quote_1080x1350.png",
    fields: { label: "PRINCIPLE / 01", id: "PXC-2026-042", quote: "AI should be used because it creates value, not because it is fashionable.", attribution: "SOLVE THE PROBLEM, NOT THE TREND.", footer: "01 OF 06 PRINCIPLES" } },
  { code: "TPL-03", slug: "tpl-03", name: "Educational carousel", w: 1080, h: 1350, platform: "1080×1350 · LINKEDIN DOCUMENT · IG CAROUSEL", themed: true, vis: null,
    file: "Social/PrivexLabs_Social_TPL-03_Educational_1080x1350.png",
    fields: { label: "05 / OUR APPROACH", id: "02 / 08 →", headline: "Problem first.\n*Technology second.*",
      steps: "Understand — We study the organization's processes, data, people and constraints.\nIdentify — We find problems where software, automation or AI produces real value.\nDesign — We choose the right approach — existing tools, an API, open-source or a custom model.\nBuild — We develop the solution and integrate it into existing systems.\nDeploy — Cloud, private cloud, on-premise, local or hybrid.\nMeasure — We check whether it actually improved the business.",
      footer: "SWIPE → STEP 01 IN DETAIL" } },
  { code: "TPL-04", slug: "tpl-04", name: "Service", w: 1080, h: 1080, platform: "1080×1080 · FEED · PAID SOCIAL", themed: false, vis: "M13",
    file: "Social/PrivexLabs_Social_TPL-04_Service_1080x1080.png",
    fields: { label: "SERVICE / PRIVATE & ENTERPRISE AI", headline: "Use AI with your proprietary data. *Keep control of it.*", items: "On-premise AI\nPrivate-cloud AI\nHybrid architectures\nInternal AI assistants", url: "PRIVEXLABS.COM/PRIVATE-AI" } },
  { code: "TPL-05", slug: "tpl-05", name: "Story / Reel ad", w: 1080, h: 1920, platform: "1080×1920 · IG STORIES · REELS · TIKTOK · SHORTS", themed: false, vis: "M12",
    file: "Social/PrivexLabs_Social_TPL-05_StoryAd_1080x1920.png",
    fields: { label: "AUTOMATION / 01", headline: "Less manual.\nMore capable.", body: "We turn repetitive workflows into intelligent systems that run inside your business.", cta: "Start a conversation" } },
  { code: "TPL-06", slug: "tpl-06", name: "Announcement", w: 1600, h: 900, platform: "1600×900 · X · LINKEDIN · BLOG HEADER", themed: true, vis: "M14",
    file: "Social/PrivexLabs_Social_TPL-06_Announcement_1600x900.png",
    fields: { tag: "NEW", label: "AI TRAINING & EDUCATION", headline: "AI education for the people who will actually use it.", body: "Programmes for business teams, technical teams and leadership.", details: "COHORT: 01\nFORMAT: On-site or remote\nREGISTER: privexlabs.com/academy" } },
  { code: "TPL-07", slug: "tpl-07", name: "Case study", w: 1200, h: 627, platform: "1200×627 · LINKEDIN LINK · DISPLAY AD", themed: false, vis: null,
    file: "Social/PrivexLabs_Social_TPL-07_CaseStudy_1200x627.png",
    fields: { label: "CASE STUDY / LOGISTICS", number: "00%", headline: "fewer hours spent on manual document processing.", note: "REPLACE WITH MEASURED OUTCOME + SOURCE", quote: "“One sentence from the client, specific and measurable.”", attribution: "NAME, ROLE — ORGANIZATION", cta: "READ THE CASE →" } },
  { code: "TPL-08", slug: "tpl-08", name: "Video thumbnail", w: 1280, h: 720, platform: "1280×720 · YOUTUBE", themed: false, vis: "M13",
    file: "Social/PrivexLabs_Social_TPL-08_Thumbnail_1280x720.png",
    fields: { label: "EXPLAINER / 04:00", headline: "Private AI, *explained.*" } },
  { code: "TPL-09", slug: "tpl-09", name: "Presentation / PDF cover", w: 1920, h: 1080, platform: "1920×1080 · DECKS · PROPOSALS · REPORTS", themed: true, vis: "M01",
    file: "Presentations/PrivexLabs_Cover_TPL-09_1920x1080.png",
    fields: { label: "PROPOSAL / PXP-2026-011", headline: "AI opportunity assessment", body: "Prepared for [Organization] · September 2026", footer: "CONFIDENTIAL · V1.0 · PRIVEXLABS.COM" } },
];

export const SOCIAL_BY_CODE: Record<string, SocialTemplate> = Object.fromEntries(SOCIAL_TEMPLATES.map((t) => [t.code, t]));
export const SOCIAL_BY_SLUG: Record<string, SocialTemplate> = Object.fromEntries(SOCIAL_TEMPLATES.map((t) => [t.slug, t]));

export const SOCIAL_FIELD_LABELS: Record<string, string> = {
  label: "Category label", id: "Content ID / page", number: "Number", headline: "Headline", body: "Supporting line",
  footer: "Footer line", quote: "Quote", attribution: "Attribution", steps: "Steps — one per line: Name — description",
  items: "Bullets — one per line", url: "URL", cta: "Button text", tag: "Tag", details: "Details — one per line: Key: value", note: "Small note",
};

export const SOCIAL_FIELD_ROWS: Record<string, number> = { headline: 3, body: 3, quote: 4, steps: 7, items: 4, details: 3 };
