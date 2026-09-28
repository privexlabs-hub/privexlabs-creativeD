/**
 * Capture a file the page downloads, through the browser's real download path.
 * Each capture gets its own directory, so a repeat name never becomes "name (1).ext".
 */
import { mkdir, mkdtemp, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

let root = null, n = 0;

/**
 * `match` filters by file name: every export this site makes is named PrivexLabs_…, so
 * anything else in the directory (a browser component, a placeholder) is not the capture.
 */
export async function grab(page, action, { timeoutMs = 60000, settleMs = 400, match = /^PrivexLabs_/ } = {}) {
  root ??= await mkdtemp(path.join(tmpdir(), "pxce-dl-"));
  const box = path.join(root, `d${++n}`);
  await mkdir(box, { recursive: true });
  await page.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: box });
  await action();
  const deadline = Date.now() + timeoutMs;
  const size = (f) => stat(f).then((s) => s.size, () => null);
  while (Date.now() < deadline) {
    const files = (await readdir(box)).filter((f) => !f.endsWith(".crdownload") && match.test(f));
    for (const name of files) {
      const file = path.join(box, name);
      // Wait until the size stops changing — the rename from .crdownload can precede the final flush.
      // Chrome can also show a short-lived placeholder that vanishes; a file that disappears is skipped.
      let a = await size(file);
      while (a != null) { await new Promise((r) => setTimeout(r, settleMs)); const b = await size(file); if (b === a) break; a = b; }
      if (a != null) return { file, name, size: a };
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  return null;
}
