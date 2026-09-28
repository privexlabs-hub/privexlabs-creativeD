/**
 * Where each asset-manifest row lives on this site. The manifest's "exports" column
 * describes the design tool ("Share → Export → Video"); this maps every row to the page
 * that makes it and the library files that ship it. File entries are globs over paths
 * inside public/PrivexLabs; scripts/verify-assets.mjs checks that each one resolves.
 */
export interface AssetLink { page?: { href: string; label: string }; files?: string[] }

export const ASSET_LINKS: Record<string, AssetLink> = {
  'Brand film 01, "Inside"': { page: { href: "/brand-story/", label: "Play and render the film" } },
  "Brand film 01, 15s cut": { page: { href: "/brand-story/?cut=15s&format=9:16", label: "Open the 15s cut" } },
  "Motion library (23 modules)": { page: { href: "/animation-library/", label: "Open the animation library" }, files: ["Animation-Library/*.webm", "Source/px-motion.js"] },
  "Logo reveal (L01)": { page: { href: "/animation-library/?m=L01", label: "Open L01" } },
  "Loader, signal path (L03)": { page: { href: "/animation-library/?m=L03", label: "Open L03" } },
  "Signal field loop (M01)": { page: { href: "/animation-library/?m=M01", label: "Open M01" } },
  "Metaphor loops (M10–M17)": { page: { href: "/animation-library/?m=M13", label: "Open the metaphor loops" }, files: ["Animation-Library/*.webm"] },
  "TPL-01 Statistic": { page: { href: "/templates/tpl-01/", label: "Edit TPL-01" }, files: ["Templates/PrivexLabs_Template_Statistic_01_*.svg", "Social/PrivexLabs_Social_TPL-01_*.png"] },
  "TPL-02 Quote / principle": { page: { href: "/templates/tpl-02/", label: "Edit TPL-02" }, files: ["Templates/PrivexLabs_Template_Quote_01_*.svg", "Social/PrivexLabs_Social_TPL-02_*.png"] },
  "TPL-03 Educational carousel": { page: { href: "/templates/tpl-03/", label: "Edit TPL-03" }, files: ["Social/PrivexLabs_Social_TPL-03_*.png"] },
  "TPL-04 Service": { page: { href: "/templates/tpl-04/", label: "Edit TPL-04" }, files: ["Social/PrivexLabs_Social_TPL-04_*.png"] },
  "TPL-05 Story / Reel ad": { page: { href: "/templates/tpl-05/", label: "Edit TPL-05" }, files: ["Social/PrivexLabs_Social_TPL-05_*.png"] },
  "TPL-06 Announcement": { page: { href: "/templates/tpl-06/", label: "Edit TPL-06" }, files: ["Templates/PrivexLabs_Template_Announcement_01_*.svg", "Social/PrivexLabs_Social_TPL-06_*.png"] },
  "TPL-07 Case study": { page: { href: "/templates/tpl-07/", label: "Edit TPL-07" }, files: ["Social/PrivexLabs_Social_TPL-07_*.png"] },
  "TPL-08 Video thumbnail": { page: { href: "/templates/tpl-08/", label: "Edit TPL-08" }, files: ["Social/PrivexLabs_Social_TPL-08_*.png"] },
  "TPL-09 Presentation / PDF cover": { page: { href: "/templates/tpl-09/", label: "Edit TPL-09" }, files: ["Presentations/PrivexLabs_Cover_TPL-09_*.png"] },
  "Template Studio (31 templates)": { page: { href: "/#studio", label: "Open the Template Studio" }, files: ["Source/px-templates.js"] },
  "TPL-10–16 More social": { page: { href: "/#studio", label: "Open in the Studio" } },
  "WEB-01–05 Banners & headers": { page: { href: "/#studio", label: "Open in the Studio" } },
  "AD-01–03 Display ads": { page: { href: "/#studio", label: "Open in the Studio" } },
  "PRS-01–02 Presentation slides": { page: { href: "/#studio", label: "Open in the Studio" } },
  "End card / CTA": { page: { href: "/animation-library/?m=C01", label: "Open C01" }, files: ["Templates/PrivexLabs_Template_EndCard_01_*.svg"] },
  "CMP-01 Already inside (7 formats)": { page: { href: "/campaigns/already-inside/", label: "Edit CMP-01" }, files: ["Campaigns/CMP-01/*.png"] },
  "CMP-02 Inside the boundary (7 formats)": { page: { href: "/campaigns/inside-the-boundary/", label: "Edit CMP-02" }, files: ["Campaigns/CMP-02/*.png"] },
  "CMP-03 Less manual (7 formats)": { page: { href: "/campaigns/less-manual/", label: "Edit CMP-03" }, files: ["Campaigns/CMP-03/*.png"] },
  "Logo & mark set": { files: ["Brand/*.svg"] },
  "Pattern set": { files: ["Graphics/PrivexLabs_Pattern_*.svg"] },
  "Metaphor glyphs (7)": { files: ["Graphics/PrivexLabs_Glyph_*.svg"] },
  "Sound kit (6 cues)": { page: { href: "/#sound", label: "Sound rules" }, files: ["Sound/PrivexLabs_SFX_*.wav"] },
};

/** Glob match where `*` spans any run of characters except "/". */
export function globMatch(glob: string, path: string): boolean {
  const re = new RegExp(`^${glob.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*")}$`);
  return re.test(path);
}

export function resolveFiles(globs: string[] | undefined, all: string[]): string[] {
  if (!globs) return [];
  const out: string[] = [];
  for (const g of globs) for (const f of all) if (globMatch(g, f) && !out.includes(f)) out.push(f);
  return out;
}
