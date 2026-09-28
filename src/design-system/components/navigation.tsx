"use client";

/** Navigation components, from _ds_bundle.js (components/navigation/*.jsx). */

import type { ReactNode } from "react";
import React, { useState } from "react";

/**
 * The mark auto-themes: strokes and node read from tokens, so one component
 * serves light and dark without swapping SVG files. The static assets in
 * public/brand exist for favicons, email and external embeds.
 */
export function Wordmark({ size = 20, inverse = false, mark = false }: {
  size?: number; inverse?: boolean; mark?: boolean;
}) {
  const h = Math.round(size * 1.5);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.45) }}>
      {mark ? (
        <svg viewBox="0 0 48 48" fill="none" style={{ height: h, width: h, flex: "none" }} aria-hidden="true">
          <rect x="3.5" y="3.5" width="41" height="41" rx="9" stroke="var(--color-brand-primary)" strokeWidth="3" />
          <path d="M18 35 V13 H31.5 V24 H22" stroke="var(--color-brand-primary)" strokeWidth="3" />
          <rect x="19" y="21" width="6" height="6" fill="var(--color-brand-accent)" />
        </svg>
      ) : null}
      <span style={{
        fontWeight: 800, fontSize: size, letterSpacing: "-0.02em",
        color: inverse ? "var(--color-text-inverse)" : "var(--color-text-primary)", whiteSpace: "nowrap",
      }}>
        Privex<span style={{ color: "var(--color-brand-primary)" }}>Labs</span>
      </span>
    </span>
  );
}

export function SiteHeader({ items = [], active, pillar, actions }: {
  items?: string[]; active?: string; pillar?: string; actions?: ReactNode;
}) {
  return (
    <header className="px-hdr">
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Wordmark mark />
        {pillar ? <span className="px-label" style={{ color: "var(--color-brand-primary)" }}>{pillar}</span> : null}
      </span>
      <nav className="px-hdr__nav">
        {items.map((it) => (
          <a key={it} href="#" onClick={(e) => e.preventDefault()}
             className={`px-hdr__link${it === active ? " px-hdr__link--active" : ""}`}>{it}</a>
        ))}
      </nav>
      <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>{actions}</div>
    </header>
  );
}

export function Tabs({ items = [], active, onChange, children }: {
  items?: string[]; active?: string; onChange?: (value: string) => void;
  children?: ReactNode | ((current: string) => ReactNode);
}) {
  const [internal, setInternal] = useState(active ?? items[0] ?? "");
  const current = onChange ? (active ?? internal) : internal;
  return (
    <div style={{ fontFamily: "var(--font-sans)" }}>
      <div role="tablist" className="os-scroller" style={{ display: "flex", gap: 2, borderBottom: "1px solid var(--color-border)" }}>
        {items.map((it) => {
          const on = it === current;
          return (
            <button
              key={it} type="button" role="tab" aria-selected={on}
              onClick={() => (onChange ? onChange(it) : setInternal(it))}
              style={{
                background: "none", border: "none", whiteSpace: "nowrap",
                borderBottom: `2px solid ${on ? "var(--color-brand-primary)" : "transparent"}`,
                marginBottom: -1, padding: "10px 14px", fontFamily: "var(--font-sans)", fontSize: 14,
                fontWeight: on ? 600 : 500,
                color: on ? "var(--color-text-primary)" : "var(--color-text-secondary)", cursor: "pointer",
              }}
            >{it}</button>
          );
        })}
      </div>
      {typeof children === "function" ? children(current) : children}
    </div>
  );
}

export type Crumb = string | { label: string; href: string };

export function Breadcrumb({ items = [] }: { items?: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" style={{
      fontFamily: "var(--font-mono)", fontSize: 11.5, letterSpacing: ".05em", textTransform: "uppercase",
      display: "flex", gap: 8, alignItems: "center", color: "var(--color-text-muted)", flexWrap: "wrap",
    }}>
      {items.map((it, i) => {
        const label = typeof it === "string" ? it : it.label;
        const href = typeof it === "string" ? null : it.href;
        const last = i === items.length - 1;
        return (
          <React.Fragment key={`${label}-${i}`}>
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {!last && href
              ? <a href={href} style={{ color: "var(--color-text-muted)" }}>{label}</a>
              : <span style={{ color: last ? "var(--color-text-primary)" : "var(--color-text-muted)" }} aria-current={last ? "page" : undefined}>{label}</span>}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
