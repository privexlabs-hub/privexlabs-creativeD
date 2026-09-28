"use client";

/** A labelled on/off control with a 44px target. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" className="ce-btn ce-btn--quiet" aria-pressed={on} onClick={() => onChange(!on)} style={on ? { borderColor: "var(--color-brand-primary)", color: "var(--color-text-primary)" } : undefined}>
      <span aria-hidden="true" style={{ width: ".625rem", height: ".625rem", border: "1.5px solid currentColor", background: on ? "var(--color-brand-primary)" : "transparent" }} />{label}
    </button>
  );
}
