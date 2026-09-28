"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Theme } from "@/motion";
import { setAutomationStatus } from "@/automation";
import { AnimationLibrary } from "./AnimationLibrary";
import { Studio } from "./Studio";
import { FilmPlayer } from "./FilmPlayer";
import { useRef } from "react";
import { SOCIAL_ARTBOARDS } from "@/artboards/social";
import { SOCIAL_BY_CODE } from "@/artboards/social/data";
import { CAMPAIGN_ARTBOARDS } from "@/artboards/campaigns";
import { CAMPAIGNS, CAMPAIGN_FORMATS, CAMPAIGN_THEMES, campaignFileName, copyOf, type FormatKey } from "@/artboards/campaigns/data";
import { captureOne } from "@/artboards/capture";
import { registerAutomation } from "@/automation";

/**
 * The automation harness behind `scripts/render-library.mjs` and the verifiers.
 * `/render/?kind=module&id=M13&theme=dark&w=1280&h=720&format=webm` (or `kind=film&format=9:16&seconds=2&scale=0.5`,
 * `kind=film&out=png&t=12`) mounts the page that owns
 * that exporter, waits for it to register on `window.__pxCreative`, runs the job, and writes
 * the outcome to `window.__pxCreative.status`. The download itself goes through the browser's
 * own download path, which the script captures with `Page.setDownloadBehavior`.
 */
export function RenderHarness() {
  const q = useSearchParams();
  const kind = q.get("kind") ?? "";
  const [msg, setMsg] = useState("waiting");
  // Only a test driver (navigator.webdriver) runs a job on load. A person who opens a /render/
  // link gets a button: a crafted link cannot start a heavy render and a download by itself.
  const [go, setGo] = useState(false);
  const [needsClick, setNeedsClick] = useState(false);
  useEffect(() => { if (navigator.webdriver) setGo(true); else if (kind) setNeedsClick(true); }, [kind]);

  useEffect(() => {
    if (!kind) { setMsg("no job"); return; }
    if (!go) return;
    let tries = 0;
    const tick = async () => {
      const api = window.__pxCreative;
      const fn = kind === "module" ? api?.exportModule : kind === "template" ? api?.exportTemplate : kind === "artboard" ? api?.exportArtboard : kind === "film" ? api?.exportFilm : undefined;
      if (!fn) { if (++tries < 200) { setTimeout(tick, 100); return; } setAutomationStatus({ state: "error", message: `no exporter for kind=${kind}` }); setMsg("error"); return; }
      setAutomationStatus({ state: "running" }); setMsg("running");
      try {
        const num = (k: string, d: number) => { const v = Number(q.get(k) ?? d); return Number.isFinite(v) ? v : d; };
        const th = q.get("theme"); const theme: Theme = th === "light" || th === "viridian" ? th : "dark";
        if (kind === "module") await api!.exportModule!({ id: q.get("id") ?? "M13", W: num("w", 1280), H: num("h", 720), theme, format: q.get("format") === "png" ? "png" : "webm" });
        else if (kind === "template") await api!.exportTemplate!({ tpl: q.get("tpl") ?? "statistic", theme, vis: q.get("vis") ?? undefined, format: (q.get("format") ?? "png") as "png" | "jpg" | "pdf" | "webm", scale: num("scale", 1) });
        else if (kind === "artboard") await api!.exportArtboard!({ key: q.get("key") ?? "TPL-01", format: "png" });
        else if (kind === "film") await api!.exportFilm!({ format: (q.get("format") ?? "16:9") as "16:9" | "9:16" | "1:1" | "4:5", seconds: q.get("seconds") ? num("seconds", 34) : undefined, kind: (q.get("out") ?? "webm") as "png" | "webm", cut: q.get("cut") === "15s" ? "15s" : "full", scale: num("scale", 1), T: num("t", 12) });
        setAutomationStatus({ state: "done" }); setMsg("done");
      } catch (e) { setAutomationStatus({ state: "error", message: e instanceof Error ? e.message : String(e) }); setMsg("error"); }
    };
    tick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, go]);

  return (
    <div>
      <p className="px-label" data-render-status={msg} style={{ padding: "var(--space-3)" }}>render · {kind || "idle"} · {msg}</p>
      {needsClick && !go ? (
        <div style={{ padding: "0 var(--space-3) var(--space-3)" }}>
          <button type="button" className="ce-btn ce-btn--primary" data-render-run="" onClick={() => setGo(true)}>Run this export</button>
        </div>
      ) : null}
      {/* Each kind mounts the page that owns its exporter so the harness always runs the real code. */}
      {kind === "module" ? <AnimationLibrary /> : null}
      {kind === "template" ? <TemplateHost /> : null}
      {kind === "artboard" ? <ArtboardHost k={q.get("key") ?? "TPL-01"} /> : null}
      {kind === "film" ? <FilmHost /> : null}
    </div>
  );
}

// Filled in by later steps; the harness compiles from step 1 so the render path exists early.
function TemplateHost() { return <div className="ce-max"><Studio /></div>; }
/** Renders one artboard at true size with motion frozen, using the defaults, and exports it. */
function ArtboardHost({ k }: { k: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const social = Object.prototype.hasOwnProperty.call(SOCIAL_BY_CODE, k) ? SOCIAL_BY_CODE[k] : undefined;
  const camp = CAMPAIGNS.find((c) => k.startsWith(`${c.code}-`));
  const fmt = camp ? CAMPAIGN_FORMATS.find((f) => f.key === k.slice(camp.code.length + 1)) : undefined;
  const name = social ? social.file.split("/").pop()! : camp && fmt ? campaignFileName(camp, fmt) : "";
  useEffect(() => {
    registerAutomation({ exportArtboard: async () => {
      const n = ref.current?.firstElementChild as HTMLElement | null;
      if (!n || !name) throw new Error(`Unknown artboard ${k}`);
      await captureOne(n, name);
    } });
  }, [k, name]);
  if (social) { const Art = SOCIAL_ARTBOARDS[social.code]!; return <div ref={ref} style={{ width: social.w }}><Art fields={social.fields} theme="dark" live={false} /></div>; }
  if (camp && fmt) { const Art = CAMPAIGN_ARTBOARDS[fmt.key as FormatKey]; return <div ref={ref} style={{ width: fmt.w }}><Art c={copyOf(camp)} palette={CAMPAIGN_THEMES[camp.t]} module={camp.m} live={false} code={camp.code} /></div>; }
  return <p className="ce-hint">Unknown artboard {k}</p>;
}
function FilmHost() { return <FilmPlayer />; }
