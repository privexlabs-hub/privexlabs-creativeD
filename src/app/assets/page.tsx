import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { AssetLibrary, type LibraryFile } from "@/components/ce/AssetLibrary";

export const metadata: Metadata = { title: "Asset library", description: "Every PrivexLabs creative asset: brand, graphics, templates, social, campaigns, presentations, sound, motion loops, source and documentation." };

/** The library as it exists at build time — the page is static, so this runs once per build. */
function listLibrary(): LibraryFile[] {
  const root = path.join(process.cwd(), "public", "PrivexLabs");
  const out: LibraryFile[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith(".")) continue;
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) walk(abs);
      else out.push({ path: path.relative(root, abs).split(path.sep).join("/"), size: statSync(abs).size });
    }
  };
  walk(root);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

export default function Page() { return <AssetLibrary files={listLibrary()} />; }
