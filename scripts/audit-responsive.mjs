#!/usr/bin/env node
/**
 * Every page at phone (390), tablet (820) and desktop (1440) widths: no horizontal page
 * scroll, and every control big enough to hit — the design system's 44px touch floor on
 * phone and tablet, WCAG 2.2's 24px minimum on desktop. Links inside running text are
 * exempt (WCAG 2.5.8's inline exception).
 */
import { reporter } from "./lib-chrome.mjs";
import { withSite } from "./lib-verify.mjs";

const r = reporter("audit-responsive");
const ROUTES = ["/", "/animation-library/", "/brand-story/", "/campaigns/", "/campaigns/less-manual/", "/templates/", "/templates/tpl-05/", "/assets/"];
const WIDTHS = [[390, 844, 44], [820, 1180, 44], [1440, 900, 24]];

const PROBE = (min) => `(() => {
  const doc = document.documentElement;
  const scroll = doc.scrollWidth - window.innerWidth;
  const small = [];
  const inline = (el) => el.tagName === 'A' && !!el.closest('p, li, dd, .ce-hint, .ce-body, .ce-card__text') && !el.classList.contains('ce-btn');
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex="0"]')) {
    const b = el.getBoundingClientRect();
    if (!b.width || !b.height) continue;                         // not rendered (closed <details>, hidden)
    const st = getComputedStyle(el); if (st.visibility === 'hidden') continue;
    if (inline(el)) continue;
    if (b.height < ${min} - 0.5 || b.width < ${min} - 0.5) small.push((el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 28) + ' ' + Math.round(b.width) + '×' + Math.round(b.height));
  }
  return { scroll, small: [...new Set(small)] };
})()`;

await withSite(async ({ base, page }) => {
  for (const [w, h, min] of WIDTHS) {
    await page.setViewport(w, h);
    for (const route of ROUTES) {
      await page.goto(base + route, { waitMs: 1200 });
      const p = await page.eval(PROBE(min));
      r.ok(p.scroll <= 1, `${route} @${w}: no horizontal scroll`, `${p.scroll}px wider than the viewport`);
      r.ok(p.small.length === 0, `${route} @${w}: every control is at least ${min}px`, `${p.small.length}: ${p.small.slice(0, 6).join(" | ")}`);
    }
  }
});

r.finish();
