"use client";

import { useEffect, useRef, type RefObject } from "react";
import { PXMotion, ensureCanvasFonts, type ModuleOpts, type MountHandle, type Theme } from "@/motion";

export interface UseMotionCanvasOptions {
  theme?: Theme;
  speed?: number;
  paused?: boolean;
  /** Start phase in seconds. `"random"` scatters a grid of loops so they do not move in lockstep. */
  t0?: number | "random";
  opts?: ModuleOpts;
  transparent?: boolean;
}

/**
 * Mounts a px-motion module on a canvas for the life of the component. The engine's own
 * `mount()` does the resize/visibility/reduced-motion work; this hook only owns the lifecycle
 * and pushes prop changes through `set()` so the loop is never torn down for a theme switch.
 */
export function useMotionCanvas(id: string, o: UseMotionCanvasOptions = {}): { ref: RefObject<HTMLCanvasElement | null>; handle: RefObject<MountHandle | null> } {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const handle = useRef<MountHandle | null>(null);
  const { theme = "dark", speed = 1, paused = false, transparent = false } = o;
  const optsKey = JSON.stringify(o.opts ?? {});
  const t0Key = o.t0 === "random" ? "random" : (o.t0 ?? 0);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !PXMotion.modules[id]) return;
    let alive = true;
    let h: MountHandle | null = null;
    ensureCanvasFonts().then(() => {
      if (!alive || !ref.current) return;
      const t = t0Key === "random" ? Math.random() * PXMotion.modules[id]!.dur : Number(t0Key);
      const opts: ModuleOpts = { ...(JSON.parse(optsKey) as ModuleOpts), ...(transparent ? { transparent: true } : {}) };
      h = PXMotion.mount(ref.current, id, { theme, speed, paused, t, opts });
      handle.current = h;
    });
    return () => { alive = false; h?.destroy(); handle.current = null; };
    // A new module id or a new canvas needs a fresh mount; everything else goes through set().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, transparent, t0Key]);

  useEffect(() => { handle.current?.set("theme", theme); }, [theme]);
  useEffect(() => { handle.current?.set("speed", speed); }, [speed]);
  useEffect(() => { handle.current?.set("paused", paused); }, [paused]);
  useEffect(() => {
    const h = handle.current; if (!h) return;
    h.set("opts", { ...(JSON.parse(optsKey) as ModuleOpts), ...(transparent ? { transparent: true } : {}) });
  }, [optsKey, transparent]);

  return { ref, handle };
}
