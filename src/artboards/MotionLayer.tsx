"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { PXMotion, ensureCanvasFonts, type Theme } from "@/motion";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The live px-motion visual inside an artboard (the canvas's `<canvas data-pm data-pt>`).
 *
 * Artboards are displayed through a CSS scale, so the engine's own `mount()` — which sizes
 * the canvas from its on-screen box — would render a tiny bitmap and an export would upscale
 * it. This layer sizes from the layout box instead: while live it renders at on-screen
 * resolution (cheap), and when frozen (`live=false`, which is also the export state) it
 * renders one frame — the loop's midpoint, as the canvas did — at full layout resolution.
 */
export function MotionLayer({ id, theme, live = true, style, className }: { id: string; theme: Theme; live?: boolean; style?: CSSProperties; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ theme, live });
  const kick = useRef<() => void>(() => undefined);
  state.current = { theme, live };

  useEffect(() => {
    const cv = ref.current; const m = PXMotion.modules[id];
    if (!cv || !m) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let t = m.dur * 0.5, last: number | null = null, raf = 0, visible = true, alive = true, ready = false;

    const draw = () => {
      const lw = cv.offsetWidth, lh = cv.offsetHeight;
      if (!lw || !lh || !ready) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const frozen = !state.current.live || reduced();
      const onScreen = cv.getBoundingClientRect().width / lw;
      const k = frozen ? Math.max(1, dpr) : Math.max(0.25, dpr * onScreen);
      const W = Math.max(1, Math.round(lw * k)), H = Math.max(1, Math.round(lh * k));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      ctx.setTransform(W / lw, 0, 0, H / lh, 0, 0);
      PXMotion.render(ctx, id, frozen ? m.dur * 0.5 : t, lw, lh, state.current.theme, { transparent: true });
    };
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      if (last == null) last = ts;
      const dt = (ts - last) / 1000; last = ts;
      if (!visible || !state.current.live || reduced()) return;
      t += dt; draw();
    };
    kick.current = draw;
    const io = new IntersectionObserver((es) => { visible = !!es[0]?.isIntersecting; });
    io.observe(cv);
    const ro = new ResizeObserver(() => draw()); ro.observe(cv);
    ensureCanvasFonts().then(() => { if (!alive) return; ready = true; draw(); raf = requestAnimationFrame(loop); });
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); kick.current = () => undefined; };
  }, [id]);

  // Theme or freeze changes redraw immediately, so a capture right after sees the right frame.
  useEffect(() => { kick.current(); }, [theme, live]);

  return <canvas ref={ref} className={className} data-pm={id} data-pt={theme} style={{ display: "block", ...style }} aria-hidden="true" />;
}
