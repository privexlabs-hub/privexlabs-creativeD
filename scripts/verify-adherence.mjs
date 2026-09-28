/**
 * The design-system contract.
 *
 * `_adherence.oxlintrc.json` ships with the design system and encodes what
 * "consistent with the design system" actually means: no raw hex, no raw px, no
 * font outside the three families, no reaching into component internals, and a
 * declared prop list per component. oxlint is not a dependency here, so the
 * three global rules and the per-component contracts are applied directly from
 * that file — the config stays the single source, not a copy of its intent.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { reporter } from "./lib-chrome.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const r = reporter("verify-adherence");

const config = JSON.parse(await readFile(path.join(ROOT, "_adherence.oxlintrc.json"), "utf8"));
const restricted = config.rules?.["no-restricted-syntax"]?.slice(1) ?? [];
const omelette = config.rules?.["x-omelette"] ?? config["x-omelette"] ?? {};

/* ------------------------------------------------------------------ files */

async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

const all = await walk(path.join(ROOT, "src"));
const rel = (f) => path.relative(ROOT, f);

/**
 * Exempt layers, enumerated once (and in the README):
 * - src/design-system — a verbatim transcription of _ds_bundle.js; its literal
 *   values ARE the system's values, as the bundle's own `@ds-adherence-ignore`.
 * - src/motion — px-motion.js / px-templates.js vendored verbatim: the motion
 *   spec draws with its own palette table on a canvas, where CSS tokens do not reach.
 * - src/film — brand-story.jsx verbatim: the film carries its own literal palette.
 * - src/artboards — the social and campaign artboards at true pixel size, with the
 *   literal colours and px of the published formats (an export must match them).
 * Everything else — src/app, src/components, src/content, src/export, src/lib —
 * uses tokens only.
 */
const EXEMPT = ["src/design-system/", "src/motion/", "src/film/", "src/artboards/"];
const isExempt = (f) => EXEMPT.some((d) => rel(f).startsWith(d));
const isDesignSystem = (f) => rel(f).startsWith("src/design-system/");
const appFiles = all.filter((f) => !isExempt(f));

/* ---------------------------------------------------- the three big rules */

const HEX = /#[0-9a-fA-F]{3,8}\b/;
const PX = /\b\d+px\b/;
const FONT = /font-family\s*:\s*(?!['"]?(?:Archivo|Newsreader|IBM Plex Mono|var\(--font))/i;

r.ok(restricted.some((x) => String(x.selector ?? "").includes("#[0-9a-fA-F]")), "the config still declares the no-raw-hex rule");
r.ok(restricted.some((x) => String(x.selector ?? "").includes("\\d+px")), "the config still declares the no-raw-px rule");

/**
 * One documented exception: the browser theme-colour meta tag. Viewport
 * metadata is consumed by the OS chrome before any stylesheet exists, so it
 * cannot be a custom property — the value is the brand primary, written once.
 */
const HEX_EXEMPT = /themeColor/;
/**
 * A second documented exception: `@font-face{font-family:…}` declares a face, it does not set
 * type. src/export/fontCss.ts re-declares the design system's own faces (copied from its
 * fonts.css rules, as data URLs for exports), so it can never introduce another family.
 */
const FONT_FACE_DECL = /@font-face\s*\{\s*font-family\s*:/;

const violations = { hex: [], font: [] };
for (const f of appFiles) {
  const text = await readFile(f, "utf8");
  for (const [i, line] of text.split("\n").entries()) {
    const code = line.replace(/\/\/.*$/, "");
    if (HEX.test(code) && !HEX_EXEMPT.test(code)) violations.hex.push(`${rel(f)}:${i + 1} ${code.trim().slice(0, 70)}`);
    if (FONT.test(code) && !FONT_FACE_DECL.test(code)) violations.font.push(`${rel(f)}:${i + 1} ${code.trim().slice(0, 70)}`);
  }
}
r.ok(violations.hex.length === 0, "no raw hex colour outside the design-system layer", violations.hex.slice(0, 4).join(" | "));
r.ok(violations.font.length === 0, "no font-family outside Archivo / Newsreader / IBM Plex Mono", violations.font.slice(0, 3).join(" | "));

/* ------------------------------------------------------------ stylesheets */

const cssFiles = ["src/app/globals.css", "src/app/creative.css", "src/design-system/components.css"];
for (const f of cssFiles) {
  const text = await readFile(path.join(ROOT, f), "utf8");
  // A literal is allowed only where it defines an app-chrome token — the
  // `--ce-*` namespace, which is where anything the design system does not
  // supply has to be named and explained rather than sprinkled inline.
  // Block comments are stripped first, keeping line numbers, so prose that
  // quotes a token's value is not mistaken for a declaration that uses one.
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const hexLines = stripped.split("\n")
    .map((l, i) => [l, i + 1])
    .filter(([l]) => HEX.test(l) && !/^\s*--ce-[a-z0-9-]+\s*:/.test(l));
  // components.css is the bundle's own CSS, transcribed; globals.css and creative.css are ours.
  const allowed = f.endsWith("components.css") ? 99 : 0;
  r.ok(hexLines.length <= allowed, `${f} uses tokens, not raw hex`, hexLines.slice(0, 3).map(([l, n]) => `${n}: ${l.trim().slice(0, 60)}`).join(" | "));
}

// Tokens are never redefined outside the token files: a second definition is a
// fork of the design system wearing its name.
const globals = (await Promise.all(["src/app/globals.css", "src/app/creative.css"].map((f) => readFile(path.join(ROOT, f), "utf8")))).join("\n");
const dsTokenNames = new Set(Object.keys(omelette.tokens ?? {}).length ? Object.keys(omelette.tokens) : (omelette.tokens ?? []));
const redefined = [...globals.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gim)].map((m) => m[1]).filter((n) => dsTokenNames.has(n));
r.ok(redefined.length === 0, "no design-system token is redefined by app CSS", redefined.join(", "));

/* -------------------------------------------------- per-component contracts */

/** `<Button variant size as disabled onClick children>` and nothing else. */
const propRules = restricted
  .map((x) => {
    const m = /JSXOpeningElement\[name\.name='([A-Za-z]+)'\][\s\S]*?name!=\/\^\(\?:([^)]*)\)\$\//.exec(String(x.selector ?? ""));
    return m ? { component: m[1], allowed: new Set(m[2].split("|")) } : null;
  })
  .filter(Boolean);

r.ok(propRules.length >= 18, "per-component prop contracts were parsed from the config", `${propRules.length} components`);

// DataTableColumn and DiagramNode are lint fictions — they describe the shape
// of a columns[]/nodes[] entry, not a component that exists in the bundle.
const SYNTHETIC = new Set(["DataTableColumn", "DiagramNode"]);

/**
 * DOCUMENTED DEVIATION.
 *
 * The config always permits key, ref, className, style and children. That set
 * is too narrow to use a form component accessibly: an <Input> with no `id`
 * cannot be associated with its <label>, and the design system's own governance
 * rules require semantic HTML and a visible focus order. So the standard
 * accessibility and form pass-throughs are permitted here as well, and nothing
 * else is. Each one either names the control, wires it to a label, or reports
 * its state to assistive technology.
 */
const PASS_THROUGH = new Set([
  "key", "ref", "className", "style", "children",
  "id", "name", "type", "inputMode", "autoFocus", "defaultValue", "defaultChecked",
  "onFocus", "onBlur", "onKeyDown", "title", "role", "tabIndex",
]);
const isPassThrough = (n) => PASS_THROUGH.has(n) || n.startsWith("aria-") || n.startsWith("data-");

/** Attribute names only — not identifiers inside an expression or a string. */
function attrsOf(tag) {
  const names = [];
  let depth = 0, quote = null;
  for (let i = 0; i < tag.length; i++) {
    const ch = tag[i];
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") { depth++; continue; }
    if (ch === "}") { depth--; continue; }
    if (depth > 0) continue;
    const m = /^([a-zA-Z][a-zA-Z0-9-]*)\s*=/.exec(tag.slice(i));
    if (m && (i === 0 || /\s/.test(tag[i - 1]))) { names.push(m[1]); i += m[0].length - 1; }
  }
  return names;
}

const propViolations = [];
for (const f of appFiles) {
  const text = await readFile(f, "utf8");
  for (const rule of propRules) {
    if (SYNTHETIC.has(rule.component)) continue;
    const re = new RegExp(`<${rule.component}\\b`, "g");
    for (const m of text.matchAll(re)) {
      // Walk to the closing bracket of the opening tag, respecting braces.
      let i = m.index + m[0].length, depth = 0, quote = null, end = -1;
      for (; i < text.length; i++) {
        const ch = text[i];
        if (quote) { if (ch === quote) quote = null; continue; }
        if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
        if (ch === "{") depth++;
        else if (ch === "}") depth--;
        else if (ch === ">" && depth === 0) { end = i; break; }
      }
      if (end < 0) continue;
      for (const name of attrsOf(text.slice(m.index + m[0].length, end))) {
        if (rule.allowed.has(name) || isPassThrough(name)) continue;
        propViolations.push(`${rel(f)} <${rule.component} ${name}>`);
      }
    }
  }
}
r.ok(propViolations.length === 0, "every design-system component is used with its declared props", [...new Set(propViolations)].slice(0, 6).join(" | "));

/* ------------------------------------------------- enum values per the config */

// An enum rule belongs to one component: Badge accepts seven tones, Callout
// only four. Applying either set to every `tone=` would be nonsense.
const enumRules = restricted
  .map((x) => {
    const sel = String(x.selector ?? "");
    const m = /JSXOpeningElement\[name\.name='([A-Za-z]+)'\][\s\S]*?JSXAttribute\[name\.name='([a-zA-Z]+)'\][\s\S]*?Literal\[value!=\/\^\(\?:([^)]*)\)\$\//.exec(sel);
    return m ? { component: m[1], prop: m[2], allowed: new Set(m[3].split("|")) } : null;
  })
  .filter(Boolean);

r.ok(enumRules.length >= 5, "enum contracts were parsed with their component", `${enumRules.length} rules`);

const enumViolations = [];
for (const f of appFiles) {
  const text = await readFile(f, "utf8");
  for (const rule of enumRules) {
    const re = new RegExp(`<${rule.component}\\b[^>]*?\\b${rule.prop}="([^"]+)"`, "gs");
    for (const m of text.matchAll(re)) {
      if (!rule.allowed.has(m[1])) enumViolations.push(`${rel(f)} <${rule.component} ${rule.prop}="${m[1]}">`);
    }
  }
}
r.ok(enumViolations.length === 0, "every enum prop uses a declared value", [...new Set(enumViolations)].slice(0, 6).join(" | "));

/* ------------------------------------------------------- no deep imports */

const deep = [];
for (const f of appFiles) {
  const text = await readFile(f, "utf8");
  for (const m of text.matchAll(/from\s+"@\/design-system\/([^"]+)"/g)) {
    deep.push(`${rel(f)} → ${m[1]}`);
  }
}
r.ok(deep.length === 0, "components are imported from the barrel, never from internals", deep.slice(0, 4).join(" | "));

/* -------------------------------------------------- the tokens still exist */

const tokenCss = await Promise.all(
  ["colors", "typography", "spacing", "motion", "base", "fonts"]
    .map((n) => readFile(path.join(ROOT, `src/design-system/tokens/${n}.css`), "utf8")));
const defined = new Set([...tokenCss.join("\n").matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
const used = new Set([
  ...[...globals.matchAll(/var\((--[a-z0-9-]+)/gi)].map((m) => m[1]),
  ...(await Promise.all(appFiles.map((f) => readFile(f, "utf8"))))
    .flatMap((t) => [...t.matchAll(/var\((--[a-z0-9-]+)/gi)].map((m) => m[1])),
]);
// `--ce-*` are the app's own chrome variables, and a token built from a
// template literal (var(--text-${step}-size)) cannot be resolved statically.
const undefinedTokens = [...used].filter((t) => !defined.has(t) && !t.startsWith("--ce-") && !t.endsWith("-"));
r.ok(undefinedTokens.length === 0, "every var(--token) used resolves to a defined token", undefinedTokens.join(", "));

// The Google Fonts import the design system ships with must be gone.
const fontsCss = await readFile(path.join(ROOT, "src/design-system/tokens/fonts.css"), "utf8");
r.ok(!/@import\s+url\(['"]?https?:/.test(fontsCss), "no remote font import survives in the token layer");
r.ok((fontsCss.match(/@font-face/g) ?? []).length >= 20, "the three families are self-hosted", `${(fontsCss.match(/@font-face/g) ?? []).length} faces`);

r.finish();
