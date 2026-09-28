import { Fragment, type CSSProperties } from "react";

/**
 * The studio's text convention on DOM artboards: a new line is a line break and
 * `*words*` are set in the accent colour — so the same copy reads the same in the
 * canvas Template Studio and on the artboards.
 */
export function Rich({ text, accent, accentStyle }: { text: string; accent?: string; accentStyle?: CSSProperties }) {
  const lines = String(text ?? "").split("\n");
  return (
    <>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 ? <br /> : null}
          {line.split("*").map((part, i) => (i % 2 === 1
            ? <span key={i} style={{ color: accent, ...accentStyle }}>{part}</span>
            : <Fragment key={i}>{part}</Fragment>))}
        </Fragment>
      ))}
    </>
  );
}

/** Split a multi-line field into its non-empty lines. */
export const linesOf = (s: string | undefined) => String(s ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

/** The design system's mark: boundary square, orthogonal P trace, brass node. Never redrawn. */
export function Mark({ size, stroke, node }: { size: number; stroke: string; node: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" style={{ flex: "none" }}>
      <rect x="3.5" y="3.5" width="41" height="41" rx="9" style={{ stroke, strokeWidth: 3 }} />
      <path d="M18 35 V13 H31.5 V24 H22" style={{ stroke, strokeWidth: 3 }} />
      <rect x="19" y="21" width="6" height="6" style={{ fill: node }} />
    </svg>
  );
}

export function Word({ size, brand, style }: { size: number; brand: string; style?: CSSProperties }) {
  return <span style={{ fontWeight: 800, fontSize: size, letterSpacing: "-.02em", whiteSpace: "nowrap", ...style }}>Privex<span style={{ color: brand }}>Labs</span></span>;
}

/** A registration mark in a corner. */
export function Reg({ stroke, style }: { stroke: string; style: CSSProperties }) {
  return <svg width="22" height="22" style={{ position: "absolute", ...style }} aria-hidden="true"><path d="M11 0v22M0 11h22" style={{ stroke, strokeWidth: 1.5 }} /></svg>;
}
