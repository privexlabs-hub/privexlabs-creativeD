/** Save a blob from the browser. Revoking on the next tick is deliberate: a synchronous revoke cancels the download in Safari. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** `PrivexLabs_[Area]_[Subject]_[Variant]_[WxH].[ext]` — the library's naming convention. */
export function assetName(parts: (string | number)[], ext: string): string {
  const clean = parts.map((p) => String(p).replace(/[^A-Za-z0-9-]+/g, "")).filter(Boolean);
  return `PrivexLabs_${clean.join("_")}.${ext}`;
}
