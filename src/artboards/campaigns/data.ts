/**
 * The three finished campaigns, transcribed from PrivexLabs Campaigns.dc.html: the palette
 * map, every line of concept copy, the cut scripts and the six platform formats.
 */
import type { Theme } from "@/motion";

export interface CampaignPalette { dt: "dark" | "light"; bg: string; fg: string; sec: string; pri: string; acc: string; bd: string; btn: string; btnFg: string; pt: Theme }

export const CAMPAIGN_THEMES: Record<Theme, CampaignPalette> = {
  dark: { dt: "dark", bg: "#0C110F", fg: "#E9EDE8", sec: "#A9B4AD", pri: "#3FA98D", acc: "#D8A945", bd: "#263029", btn: "#0E5A4A", btnFg: "#F2F7F4", pt: "dark" },
  light: { dt: "light", bg: "#EFF2EC", fg: "#141B18", sec: "#45524C", pri: "#0E5A4A", acc: "#8A6414", bd: "#CBD4CC", btn: "#0E5A4A", btnFg: "#F2F7F4", pt: "light" },
  viridian: { dt: "dark", bg: "#0E5A4A", fg: "#F2F7F4", sec: "#DDEDE7", pri: "#AFD6C9", acc: "#E4C87E", bd: "#2F8A72", btn: "#F2F7F4", btnFg: "#0E5A4A", pt: "viridian" },
};

/** The copy an artboard renders — editable per campaign. */
export type CampaignCopy = { label: string; h1: string; h2: string; sub: string; cta: string; url: string; remember: string };

export interface Campaign extends CampaignCopy {
  id: string; code: string; name: string; pillar: string; t: Theme; m: string;
  idea: string; about: string; care: string; metaphor: string; sound: string;
  cut: { t: string; d: string }[];
}

export const CAMPAIGNS: Campaign[] = [
  { id: "already-inside", code: "CMP-01", name: "Already inside", pillar: "DATA → INTELLIGENCE · SOLUTIONS", t: "dark", m: "M11",
    label: "01 / YOUR DATA", h1: "Your data", h2: "already knows.", sub: "The intelligence you need is already in your data. We build the systems that put it to work.",
    idea: "Most organizations already own the raw material for useful AI. The work is turning it into a system.", about: "Using proprietary data to build practical AI.", care: "Value is sitting unused in records, documents and workflows.",
    remember: "The intelligence is already in your data.", cta: "Find where AI creates value", url: "privexlabs.com/assessment", metaphor: "Data → intelligence (M11) · Complexity → clarity (M10)", sound: "Scattered soft ticks resolve into one steady pulse.",
    cut: [{ t: "0–2s", d: "Scattered fragments, file labels flicker. SFX: soft ticks." }, { t: "2–5s", d: "“Your data already knows.” — mask rise." }, { t: "5–9s", d: "Points condense into rising bars (M11); brass step line draws." }, { t: "9–12s", d: "“We build the systems that put it to work.”" }, { t: "12–15s", d: "End card: mark, CTA, URL. SFX: resolve tone." }] },
  { id: "inside-the-boundary", code: "CMP-02", name: "Inside the boundary", pillar: "PRIVATE AI · INFRASTRUCTURE", t: "light", m: "M13",
    label: "02 / PRIVATE AI", h1: "AI that", h2: "stays inside.", sub: "Private AI deployed on your infrastructure — on-premise, private cloud or hybrid.",
    idea: "You should not have to give your data away to use AI. The boundary is the product.", about: "Private, on-premise and hybrid AI deployment.", care: "Sensitive data, regulation and dependence on external providers.",
    remember: "Use AI without giving your data away.", cta: "Talk private AI", url: "privexlabs.com/private-ai", metaphor: "Inside the boundary (M13) · Boundary zoom transition (X03)", sound: "Room tone drops when the boundary closes — quiet inside.",
    cut: [{ t: "0–2s", d: "Points drift outside; a boundary square draws." }, { t: "2–5s", d: "“AI that stays inside.”" }, { t: "5–9s", d: "Inside: data moves freely. Outside: nothing enters (M13)." }, { t: "9–12s", d: "“On-premise. Private cloud. Hybrid.” — mono labels." }, { t: "12–15s", d: "Boundary zoom (X03) into end card." }] },
  { id: "less-manual", code: "CMP-03", name: "Less manual", pillar: "AUTOMATION · AI ENGINEERING", t: "viridian", m: "M12",
    label: "03 / AUTOMATION", h1: "Less manual.", h2: "More capable.", sub: "We turn repetitive workflows into intelligent systems that run inside your business.",
    idea: "Repetitive work goes in irregular and comes out ordered. People move to the work only people can do.", about: "Intelligent workflow automation.", care: "Hours lost to repetitive, error-prone manual processes.",
    remember: "Repetitive work should run itself.", cta: "Map a workflow", url: "privexlabs.com/automation", metaphor: "Manual → automated (M12) · Signal cut transition (X02)", sound: "Irregular clatter becomes a clean rhythmic pulse at 96 BPM.",
    cut: [{ t: "0–2s", d: "Irregular items pile in from the left. SFX: uneven clicks." }, { t: "2–5s", d: "“Less manual.” — hard signal cut (X02)." }, { t: "5–9s", d: "Items pass the workflow gate; exit in ordered lanes (M12)." }, { t: "9–12s", d: "“More capable.” — rhythm settles." }, { t: "12–15s", d: "End card on viridian." }] },
];

export const CAMPAIGN_BY_ID: Record<string, Campaign> = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c]));

export type FormatKey = "HERO" | "LI" | "SQ" | "PT" | "ST" | "END";
export interface CampaignFormat { key: FormatKey; name: string; fileWord: string; w: number; h: number; platform: string }

export const CAMPAIGN_FORMATS: CampaignFormat[] = [
  { key: "HERO", name: "Hero", fileWord: "Hero", w: 1920, h: 1080, platform: "WEB / YOUTUBE / PRESENTATION" },
  { key: "LI", name: "LinkedIn", fileWord: "LinkedIn", w: 1200, h: 627, platform: "SPONSORED / LINK" },
  { key: "SQ", name: "Square", fileWord: "Square", w: 1080, h: 1080, platform: "FEED / X" },
  { key: "PT", name: "Portrait", fileWord: "Portrait", w: 1080, h: 1350, platform: "IG / LINKEDIN" },
  { key: "ST", name: "Story", fileWord: "Story", w: 1080, h: 1920, platform: "STORIES / REELS / TIKTOK / SHORTS" },
  { key: "END", name: "End card", fileWord: "EndCard", w: 1080, h: 1080, platform: "CLOSES EVERY MOTION CUT" },
];

/** "Inside the boundary" → "InsideTheBoundary", as the library names its files. */
export const pascal = (s: string) => s.split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");

/** The library name, e.g. PrivexLabs_Campaign_CMP-01_AlreadyInside_Hero_1920x1080.png */
export function campaignFileName(c: Pick<Campaign, "code" | "name">, f: CampaignFormat): string {
  return `PrivexLabs_Campaign_${c.code}_${pascal(c.name)}_${f.fileWord}_${f.w}x${f.h}.png`;
}

export const copyOf = (c: Campaign): CampaignCopy => ({ label: c.label, h1: c.h1, h2: c.h2, sub: c.sub, cta: c.cta, url: c.url, remember: c.remember });

export const CAMPAIGN_FIELD_LABELS: Record<keyof CampaignCopy, string> = {
  label: "Category label", h1: "Headline — first line", h2: "Headline — accent line", sub: "Supporting line", cta: "Button text", url: "URL", remember: "End card line (what to remember)",
};
