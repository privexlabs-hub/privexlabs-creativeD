"use client";

import { useMotionCanvas, type UseMotionCanvasOptions } from "@/motion/hooks/useMotionCanvas";

/** A live px-motion module on a canvas. Pass `className` for the aspect ratio; the engine fits the pixels. */
export function ModuleCanvas({ id, className = "ce-canvas", label, ...o }: { id: string; className?: string; label?: string } & UseMotionCanvasOptions) {
  const { ref } = useMotionCanvas(id, o);
  return <canvas ref={ref} className={className} data-module={id} role="img" aria-label={label ?? `${id} motion module`} />;
}
