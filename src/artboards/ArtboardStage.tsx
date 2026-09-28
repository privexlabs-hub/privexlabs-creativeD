"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/**
 * Renders an artboard at its true pixel size and scales it visually with a transform, so an
 * export reads the untransformed node and what is measured is exactly what ships.
 *
 * The scale fits the host's width and a height cap. It never reads the host's height: the
 * host is sized by this stage, so its height would feed the previous scale back in and the
 * stage would lock at whatever scale it started with.
 */
export function ArtboardStage({ w, h, zoom = "fit", nodeRef, children, maxHeightVh = 72, maxHeightPx }: {
  w: number; h: number; zoom?: number | "fit"; nodeRef?: RefObject<HTMLDivElement | null>; children: ReactNode;
  maxHeightVh?: number; maxHeightPx?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  // Unknown until measured: the stage stays hidden rather than paint at a guessed size and jump.
  const [fit, setFit] = useState<number | null>(null);

  // Measured before the browser paints, so the first visible frame is already the right size.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const iw = wrap.clientWidth;
      const cap = maxHeightPx ?? (window.innerHeight * maxHeightVh) / 100;
      if (iw <= 0) return;
      setFit(Math.min(iw / w, cap / h, 1));
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(wrap);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [w, h, maxHeightVh, maxHeightPx]);

  const scale = zoom === "fit" ? (fit ?? 0.25) : zoom;
  const pending = zoom === "fit" && fit == null;
  return (
    <div ref={wrapRef} style={{ width: "100%", display: "grid", placeItems: "center", minWidth: 0, visibility: pending ? "hidden" : undefined }}>
      {/* Clipped to the scaled size, so the untransformed artboard adds no phantom scroll. */}
      <div style={{ width: w * scale, height: h * scale, position: "relative", flexShrink: 0, overflow: "hidden" }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: w, height: h }}>
          <div ref={nodeRef} style={{ width: w, height: h }} data-artboard-node>{children}</div>
        </div>
      </div>
    </div>
  );
}
