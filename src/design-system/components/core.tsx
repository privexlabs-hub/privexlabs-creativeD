"use client";

/**
 * Core components, transcribed from _ds_bundle.js (components/core/*.jsx).
 * Every style value, ratio and token reference is the source's own; the only
 * change is that the runtime <style> injection now lives in components.css.
 */

import type { CSSProperties, ReactNode } from "react";
import React from "react";

/* ----------------------------------------------------------------- Badge */

export type BadgeTone = "neutral" | "brand" | "accent" | "success" | "warning" | "danger" | "info";

const BADGE_TONES: Record<BadgeTone, [fg: string, border: string, bg: string]> = {
  neutral: ["var(--color-text-secondary)", "var(--color-border)", "transparent"],
  brand: ["var(--color-brand-primary)", "var(--viridian-300)", "transparent"],
  accent: ["var(--color-brand-accent-ink)", "var(--brass-300)", "transparent"],
  success: ["var(--color-success)", "transparent", "var(--color-success-surface)"],
  warning: ["var(--color-warning)", "transparent", "var(--color-warning-surface)"],
  danger: ["var(--color-danger)", "transparent", "var(--color-danger-surface)"],
  info: ["var(--color-info)", "transparent", "var(--color-info-surface)"],
};

export function Badge({ tone = "neutral", dot = false, children }: {
  tone?: BadgeTone; dot?: boolean; children?: ReactNode;
}) {
  const [color, border, bg] = BADGE_TONES[tone] ?? BADGE_TONES.neutral;
  return (
    <span className="px-badge" style={{ color, borderColor: border === "transparent" ? bg : border, background: bg }}>
      {dot ? <span className="px-badge__dot" /> : null}
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- Button */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export function Button({
  variant = "primary", size = "md", className = "", children, ...rest
}: {
  variant?: ButtonVariant; size?: ButtonSize; className?: string; children?: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`px-btn px-btn--${variant} px-btn--${size} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}

/** The same visual, as a link. Downloads and external documents are anchors. */
export function ButtonLink({
  variant = "primary", size = "md", className = "", children, ...rest
}: {
  variant?: ButtonVariant; size?: ButtonSize; className?: string; children?: ReactNode;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={`px-btn px-btn--${variant} px-btn--${size} ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
}

/* --------------------------------------------------------------- Callout */

export type CalloutTone = "info" | "success" | "warning" | "danger";

const CALLOUT_TONES: Record<CalloutTone, [string, string]> = {
  info: ["var(--color-info)", "var(--color-info-surface)"],
  success: ["var(--color-success)", "var(--color-success-surface)"],
  warning: ["var(--color-warning)", "var(--color-warning-surface)"],
  danger: ["var(--color-danger)", "var(--color-danger-surface)"],
};

export function Callout({ tone = "info", title, children }: {
  tone?: CalloutTone; title?: string; children?: ReactNode;
}) {
  const [color, bg] = CALLOUT_TONES[tone] ?? CALLOUT_TONES.info;
  return (
    <div style={{
      background: bg, border: "1px solid", borderColor: color, borderRadius: "var(--radius-2)",
      padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6,
    }}>
      {title ? <span className="px-label" style={{ color }}>{title}</span> : null}
      <div style={{ fontSize: 14, lineHeight: 1.55, color: "var(--color-text-primary)" }}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Card */

export function Card({
  label, index, title, children, footer, interactive = false, padding = 20, style, className = "", ...rest
}: {
  label?: ReactNode; index?: ReactNode; title?: string; children?: ReactNode; footer?: ReactNode;
  interactive?: boolean; padding?: number; style?: CSSProperties; className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "title">) {
  return (
    <div
      className={`px-card${interactive ? " px-card--interactive" : ""} ${className}`.trim()}
      style={{ padding, ...style }}
      {...rest}
    >
      {label || index ? (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 10 }}>
          {label ? <span className="px-label" style={{ color: "var(--color-text-muted)" }}>{label}</span> : <span />}
          {index ? <span className="px-label" style={{ color: "var(--color-brand-accent-ink)" }}>{index}</span> : null}
        </div>
      ) : null}
      {title ? <h4 style={{ marginBottom: 8 }}>{title}</h4> : null}
      {children}
      {footer ? <div style={{ borderTop: "1px solid var(--color-divider)", marginTop: 14, paddingTop: 10 }}>{footer}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------- Tag */

export function Tag({ children, active = false, onClick }: {
  children?: ReactNode; active?: boolean; onClick?: () => void;
}) {
  const style: CSSProperties = {
    fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 500, padding: "4px 10px",
    borderRadius: "var(--radius-1)",
    border: `1px solid ${active ? "var(--color-brand-primary)" : "var(--color-border)"}`,
    color: active ? "var(--color-brand-primary)" : "var(--color-text-secondary)",
    background: active ? "var(--viridian-100)" : "var(--color-surface-elevated)",
    display: "inline-flex", alignItems: "center", gap: 6,
  };
  if (!onClick) return <span style={style}>{children}</span>;
  return <button type="button" onClick={onClick} style={{ ...style, cursor: "pointer" }}>{children}</button>;
}
