"use client";

/**
 * Self-hosted @font-face rules as data-URL CSS, for exports that rasterise DOM through an SVG
 * image (artboard PNGs, brand-film frames), where the page's own font files are unreachable.
 *
 * html-to-image's own embedder decides which families a node uses from `el.style.fontFamily`
 * before the computed style, so an inline `var(--font-serif)` counted as a family named
 * "var(--font-serif)" and Newsreader was silently dropped. Families here come from the computed
 * style, where custom properties are resolved.
 *
 * Faces whose file is byte-identical across weights (Archivo and Newsreader ship one variable
 * file saved once per weight) are merged into one rule with a weight range: the browser
 * renders exactly as before, and the CSS carries each file once instead of up to five times.
 */

export interface Face { family: string; weight: string; style: string }

const dataUrls = new Map<string, Promise<string>>();
function dataUrl(url: string): Promise<string> {
  let p = dataUrls.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => { if (!r.ok) throw new Error(`Font ${url}: HTTP ${r.status}`); return r.blob(); })
      .then((b) => new Promise<string>((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); }));
    // A failure is never cached: the next export tries again.
    p.catch(() => dataUrls.delete(url));
    dataUrls.set(url, p);
  }
  return p;
}

const unquote = (s: string) => s.replace(/["']/g, "").trim();

/** Every @font-face rule in the page's same-origin stylesheets that `keep` accepts. */
function faceRules(keep: (f: Face) => boolean) {
  const out: { rule: CSSFontFaceRule; base: string; face: Face }[] = [];
  for (const ss of Array.from(document.styleSheets)) {
    let list: CSSRuleList;
    try { list = ss.cssRules; } catch { continue; }
    for (const rule of Array.from(list)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const face = { family: unquote(rule.style.getPropertyValue("font-family")), weight: rule.style.getPropertyValue("font-weight").trim() || "400", style: rule.style.getPropertyValue("font-style").trim() || "normal" };
      if (keep(face)) out.push({ rule, base: ss.href ?? location.href, face });
    }
  }
  return out;
}

/** The families a DOM subtree actually renders with (first family of each computed stack). */
export function usedFamilies(node: Element): Set<string> {
  const set = new Set<string>();
  const add = (el: Element) => { const ff = getComputedStyle(el).fontFamily; const first = ff.split(",")[0]; if (first) set.add(unquote(first)); };
  add(node);
  node.querySelectorAll("*").forEach(add);
  return set;
}

/**
 * Data-URL @font-face CSS for the faces `keep` accepts. Throws when none match or a file fails
 * to load — an export in the wrong typeface is worse than an export that says why it stopped.
 */
export async function fontFaceCss(keep: (f: Face) => boolean): Promise<string> {
  const rules = faceRules(keep);
  if (!rules.length) throw new Error("The brand fonts are not loaded on this page, so the export would use fallback type.");
  type Group = { family: string; style: string; range: string; url: string; weights: number[] };
  const groups = new Map<string, Group>();
  for (const { rule, base, face } of rules) {
    const src = rule.style.getPropertyValue("src");
    const m = /url\((['"]?)([^'")]+)\1\)/.exec(src);
    if (!m) continue;
    const url = m[2]!.startsWith("data:") ? m[2]! : new URL(m[2]!, base).href;
    const range = rule.style.getPropertyValue("unicode-range").trim();
    const data = await dataUrl(url);
    // Group by the file's content, not its name: identical bytes are one face across weights.
    const key = `${face.family}|${face.style}|${range}|${data}`;
    const g = groups.get(key) ?? { family: face.family, style: face.style, range, url: data, weights: [] };
    g.weights.push(...face.weight.split(/\s+/).map(Number).filter(Number.isFinite));
    groups.set(key, g);
  }
  // Merge only when one file serves the whole family/style/subset; if two different files share
  // it, keep one rule per declared weight so no range overlaps another face.
  const slot = (g: Group) => `${g.family}|${g.style}|${g.range}`;
  const perSlot = new Map<string, number>();
  for (const g of groups.values()) perSlot.set(slot(g), (perSlot.get(slot(g)) ?? 0) + 1);
  const rule = (g: Group, weight: string) => `@font-face{font-family:"${g.family}";font-style:${g.style};font-weight:${weight};font-display:block;src:url("${g.url}") format("woff2");${g.range ? `unicode-range:${g.range};` : ""}}`;
  return [...groups.values()].flatMap((g) => {
    const lo = Math.min(...g.weights), hi = Math.max(...g.weights);
    return perSlot.get(slot(g)) === 1 ? [rule(g, lo === hi ? String(lo) : `${lo} ${hi}`)] : [...new Set(g.weights)].map((w) => rule(g, String(w)));
  }).join("\n");
}
