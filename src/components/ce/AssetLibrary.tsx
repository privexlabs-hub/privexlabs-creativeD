"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MANIFEST } from "@/content/manifest.generated";
import { FILES_LEAD, MANIFEST_GROUPS, TREE } from "@/content/engine";
import { ASSET_LINKS, resolveFiles } from "@/content/assetLinks";
import { useExport } from "@/export/use-export";
import { ManifestCard } from "./ManifestCard";
import { Progress } from "./Progress";

export interface LibraryFile { path: string; size: number }

/** Folder order and one-line purpose, from the library's own tree (Creative Engine §11). */
const FOLDERS: { name: string; note: string }[] = TREE.split("\n")
  .map((l) => /^[├└]── ([A-Za-z-]+)\/\s+(.*)$/.exec(l))
  .filter((m): m is RegExpExecArray => !!m)
  .map((m) => ({ name: m[1]!, note: m[2]!.trim() }));

const human = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const ext = (p: string) => p.slice(p.lastIndexOf(".") + 1).toLowerCase();
const base = (p: string) => p.slice(p.lastIndexOf("/") + 1);
const isImage = (p: string) => ["png", "svg", "jpg", "jpeg"].includes(ext(p));
const href = (p: string) => `/PrivexLabs/${p}`;

function FileRow({ f }: { f: LibraryFile }) {
  const e = ext(f.path);
  return (
    <div className="ce-asset-row">
      <a className="ce-asset-row__name" href={href(f.path)} download={base(f.path)}>{base(f.path)}</a>
      <span className="ce-asset-row__meta">{e.toUpperCase()} · {human(f.size)}</span>
      {e === "wav" ? <audio controls preload="none" src={href(f.path)} aria-label={`Play ${base(f.path)}`} className="ce-asset-row__media" /> : null}
      {e === "webm" ? <video controls muted loop playsInline preload="metadata" src={href(f.path)} aria-label={`Preview ${base(f.path)}`} className="ce-asset-row__media" /> : null}
    </div>
  );
}

function Thumbs({ files }: { files: LibraryFile[] }) {
  return (
    <div className="ce-asset-thumbs">
      {files.map((f) => (
        <a key={f.path} className="ce-asset-thumb" href={href(f.path)} download={base(f.path)} title={`${base(f.path)} · ${human(f.size)}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export; the file itself is the preview */}
          <img src={href(f.path)} alt={base(f.path)} loading="lazy" decoding="async" />
          <span className="ce-asset-thumb__name">{base(f.path).replace(/^PrivexLabs_/, "").replace(/\.[a-z]+$/, "")}</span>
        </a>
      ))}
    </div>
  );
}

export function AssetLibrary({ files }: { files: LibraryFile[] }) {
  const [group, setGroup] = useState("All");
  const ex = useExport();
  const paths = useMemo(() => files.map((f) => f.path), [files]);
  const byPath = useMemo(() => new Map(files.map((f) => [f.path, f])), [files]);
  const total = files.reduce((n, f) => n + f.size, 0);
  const rows = MANIFEST.filter((a) => group === "All" || a.group === group);
  const folders = useMemo(() => {
    const known = FOLDERS.map((f) => ({ ...f, files: files.filter((x) => x.path.startsWith(`${f.name}/`)) }));
    const extra = Array.from(new Set(paths.map((p) => p.split("/")[0]!))).filter((n) => !FOLDERS.some((f) => f.name === n))
      .map((name) => ({ name, note: "", files: files.filter((x) => x.path.startsWith(`${name}/`)) }));
    return [...known, ...extra];
  }, [files, paths]);

  const zip = (list: LibraryFile[], name: string) => ex.run("ZIP", async (signal, onP) => {
    const { default: JSZip } = await import("jszip");
    const z = new JSZip();
    let done = 0;
    try {
      for (const f of list) {
        const r = await fetch(href(f.path), { signal });
        if (!r.ok) throw new Error(`${f.path}: HTTP ${r.status}`);
        z.file(`PrivexLabs/${f.path}`, await r.arrayBuffer());
        onP((++done / list.length) * 0.85, `Collecting ${done} / ${list.length}`);
      }
    } catch (e) { if (signal.aborted) return null; throw e; }
    const blob = await z.generateAsync({ type: "blob", compression: "STORE" }, (m) => onP(0.85 + m.percent / 666, `Packing · ${Math.round(m.percent)}%`));
    return { blob, name, note: `${name} · ${list.length} files · ${human(blob.size)}` };
  });

  return (
    <div className="ce-max ce-stack" style={{ gap: "var(--space-8)" }}>
      <header className="ce-stack" style={{ gap: "var(--space-4)", maxWidth: "56rem" }}>
        <span className="px-label ce-label-accent">Library · PrivexLabs/</span>
        <h1 className="ce-display-2">Assets</h1>
        <p className="ce-body" style={{ fontSize: "var(--ce-lead)" }}>Every finished and editable file in the creative engine: brand marks, graphics, templates, social and campaign exports, motion loops, sound, source and documentation. Each manifest entry links to the page that makes it.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center" }}>
          <button type="button" className="ce-btn ce-btn--primary" onClick={() => zip(files, "PrivexLabs_Asset_Library.zip")} disabled={ex.state.busy}>↓ Download everything (.zip)</button>
          <span className="px-label">{files.length} files · {human(total)}</span>
        </div>
        <Progress p={ex.state.busy ? ex.state.p : null} label={ex.state.label} onCancel={ex.cancel} />
        {ex.state.error ? <p className="ce-hint ce-danger" role="alert">{ex.state.error}</p> : null}
        {ex.state.note ? <p className="ce-hint" role="status">Saved {ex.state.note}</p> : null}
      </header>

      <section className="ce-stack" aria-labelledby="assets-manifest" style={{ gap: "var(--space-6)" }}>
        <div className="ce-row">
          <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
            <span className="px-label ce-label-accent">Manifest</span>
            <h2 id="assets-manifest" className="ce-display-3">{MANIFEST.length} assets</h2>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }} role="group" aria-label="Filter by group">
            {MANIFEST_GROUPS.map((g) => (
              <button key={g} type="button" className="ce-chip" aria-pressed={group === g} onClick={() => setGroup(g)}>
                <span className="ce-mono" style={{ fontSize: ".65625rem", letterSpacing: ".06em", textTransform: "uppercase", fontWeight: 500 }}>{g}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ce-grid ce-grid--cards-xl" style={{ alignItems: "start" }}>
          {rows.map((a) => {
            const link = ASSET_LINKS[a.name] ?? {};
            const found = resolveFiles(link.files, paths).map((p) => byPath.get(p)!);
            const imgs = found.filter((f) => isImage(f.path)), rest = found.filter((f) => !isImage(f.path));
            return (
              <ManifestCard key={a.name} a={a}>
                {link.page || found.length ? (
                  <div className="ce-stack" style={{ gap: "var(--space-3)", paddingTop: "var(--space-3)", borderTop: "1px solid var(--color-divider)" }}>
                    {link.page ? <Link href={link.page.href} className="ce-btn" style={{ alignSelf: "flex-start" }}>{link.page.label} →</Link> : null}
                    {imgs.length ? <Thumbs files={imgs} /> : null}
                    {rest.map((f) => <FileRow key={f.path} f={f} />)}
                  </div>
                ) : null}
              </ManifestCard>
            );
          })}
        </div>
      </section>

      <section className="ce-stack" aria-labelledby="assets-files" style={{ gap: "var(--space-5)" }}>
        <div className="ce-stack" style={{ gap: "var(--space-2)" }}>
          <span className="px-label ce-label-accent">Files</span>
          <h2 id="assets-files" className="ce-display-3">By folder</h2>
          <p className="ce-hint" style={{ maxWidth: "48rem" }}>{FILES_LEAD}</p>
        </div>
        <div className="ce-stack" style={{ gap: 0, borderTop: "1px solid var(--color-divider)" }}>
          {folders.map((f) => (
            <details key={f.name} className="ce-asset-folder">
              <summary className="ce-asset-folder__summary">
                <span className="ce-mono" style={{ fontWeight: 600 }}>{f.name}/</span>
                <span className="ce-secondary" style={{ flex: "1 1 12rem" }}>{f.note}</span>
                <span className="px-label">{f.files.length ? `${f.files.length} files · ${human(f.files.reduce((n, x) => n + x.size, 0))}` : "empty"}</span>
              </summary>
              <div className="ce-stack" style={{ gap: "var(--space-3)", padding: "0 0 var(--space-5)" }}>
                {f.files.length ? (
                  <button type="button" className="ce-btn ce-btn--quiet" style={{ alignSelf: "flex-start" }} onClick={() => zip(f.files, `PrivexLabs_${f.name}.zip`)} disabled={ex.state.busy}>↓ {f.name} (.zip)</button>
                ) : <p className="ce-hint">No files yet. Run <span className="ce-mono">npm run build:all</span> to render them.</p>}
                {f.files.some((x) => isImage(x.path)) ? <Thumbs files={f.files.filter((x) => isImage(x.path))} /> : null}
                {f.files.filter((x) => !isImage(x.path)).map((x) => <FileRow key={x.path} f={x} />)}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
