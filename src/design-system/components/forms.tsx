"use client";

/** Form components, transcribed from _ds_bundle.js (components/forms/*.jsx). */

import type { ReactNode } from "react";
import React, { useState } from "react";

/**
 * The adherence contract declares Input's props as
 * `error, multiline, placeholder, value, disabled, onChange` — one component,
 * not an Input/Textarea pair.
 */
export function Input({ error = false, multiline = false, className = "", ...rest }: {
  error?: boolean; multiline?: boolean; className?: string;
} & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const cls = `px-input ${error ? "px-input--error" : ""} ${className}`.trim();
  if (multiline) {
    return (
      <textarea
        className={cls}
        style={{ height: "auto", minHeight: 88, padding: "10px 12px", lineHeight: 1.5, resize: "vertical" }}
        {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
      />
    );
  }
  return <input className={cls} {...(rest as React.InputHTMLAttributes<HTMLInputElement>)} />;
}

export function Field({ label, help, error, required = false, children }: {
  label: string; help?: string; error?: string; required?: boolean; children?: ReactNode;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, fontFamily: "var(--font-sans)" }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>
        {label}{required ? <span style={{ color: "var(--color-danger)" }}> *</span> : null}
      </span>
      {children}
      {error
        ? <span style={{ fontSize: 12.5, color: "var(--color-danger)" }}>{error}</span>
        : help ? <span style={{ fontSize: 12.5, color: "var(--color-text-muted)" }}>{help}</span> : null}
    </label>
  );
}

export type SelectOption = string | { value: string; label: string };

/** The chevron is an inline data URI in the source; stroke is --neutral-500. */
const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236E7B75' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

export function Select({ options = [], className = "", children, ...rest }: {
  options?: SelectOption[]; className?: string; children?: ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`px-input ${className}`.trim()}
      style={{
        appearance: "none", backgroundImage: CHEVRON, backgroundRepeat: "no-repeat",
        backgroundPosition: "right 12px center", paddingRight: 32, cursor: "pointer",
      }}
      {...rest}
    >
      {children}
      {options.map((o) =>
        typeof o === "string"
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function Switch({ checked, defaultChecked = false, onChange, label, disabled = false }: {
  checked?: boolean; defaultChecked?: boolean; onChange?: (value: boolean) => void;
  label?: string; disabled?: boolean;
}) {
  const [internal, setInternal] = useState(defaultChecked);
  const on = checked !== undefined ? checked : internal;
  const toggle = () => {
    if (disabled) return;
    const next = !on;
    if (checked === undefined) setInternal(next);
    onChange?.(next);
  };
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-label={label} onClick={toggle} disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 10, background: "none", border: "none",
        padding: 0, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.45 : 1,
        fontFamily: "var(--font-sans)",
      }}
    >
      <span style={{
        width: 36, height: 20, borderRadius: "var(--radius-round)",
        background: on ? "var(--color-brand-primary)" : "var(--neutral-400)",
        position: "relative", transition: "background var(--duration-1) var(--ease-standard)", flex: "none",
      }}>
        <span style={{
          position: "absolute", top: 2, left: on ? 18 : 2, width: 16, height: 16, borderRadius: "50%",
          background: "#fff", transition: "left var(--duration-1) var(--ease-standard)",
        }} />
      </span>
      {label ? <span style={{ fontSize: 14, color: "var(--color-text-primary)" }}>{label}</span> : null}
    </button>
  );
}
