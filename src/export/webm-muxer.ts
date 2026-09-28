/**
 * A minimal EBML/WebM writer for one VP9 video track — the design project's webm-export.js
 * muxer. Same layout and bytes: timestamps are milliseconds; clusters start on keyframes or
 * every 30 s. Elements are built as lists of parts and handed to one Blob, so the encoded
 * frames are never copied into intermediate buffers (the source concatenated the file ~4×).
 */
export interface EncodedChunk { t: number; key: boolean; d: Uint8Array }

type Parts = Uint8Array[];
const size = (p: Parts) => p.reduce((s, a) => s + a.length, 0);
const hex = (h: string) => new Uint8Array(h.match(/../g)!.map((x) => parseInt(x, 16)));
const vint = (n: number) => { for (let l = 1; l <= 8; l++) if (n < Math.pow(2, 7 * l) - 1) { const b = new Uint8Array(l); let v = n; for (let i = l - 1; i >= 0; i--) { b[i] = v & 255; v = Math.floor(v / 256); } b[0]! |= 1 << (8 - l); return b; } throw new Error("vint overflow"); };
const uint = (n: number) => { const b: number[] = []; do { b.unshift(n & 255); n = Math.floor(n / 256); } while (n > 0); return new Uint8Array(b); };
const str = (s: string) => new TextEncoder().encode(s);
const f64 = (v: number) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v); return b; };
/** An element: ID, size, then its body parts (children or data), without copying the body. */
const el = (id: string, body: Parts | Uint8Array): Parts => { const b = body instanceof Uint8Array ? [body] : body; return [hex(id), vint(size(b)), ...b]; };

export function muxWebM(chunks: EncodedChunk[], W: number, H: number, durationSeconds: number): Blob {
  const header = el("1A45DFA3", [...el("4286", uint(1)), ...el("42F7", uint(1)), ...el("42F2", uint(4)), ...el("42F3", uint(8)), ...el("4282", str("webm")), ...el("4287", uint(4)), ...el("4285", uint(2))]);
  const info = el("1549A966", [...el("2AD7B1", uint(1000000)), ...el("4D80", str("PrivexLabs px-motion")), ...el("5741", str("PrivexLabs px-motion")), ...el("4489", f64(durationSeconds * 1000))]);
  const tracks = el("1654AE6B", el("AE", [...el("D7", uint(1)), ...el("73C5", uint(1)), ...el("86", str("V_VP9")), ...el("83", uint(1)), ...el("E0", [...el("B0", uint(W)), ...el("BA", uint(H))])]));
  const clusters: Parts = []; let cur: Parts | null = null, base = 0;
  const close = () => { if (cur) for (const p of el("1F43B675", cur)) clusters.push(p); };
  for (const c of chunks) {
    if (!cur || c.key || c.t - base > 30000) { close(); base = c.t; cur = [...el("E7", uint(base))]; }
    const rel = c.t - base, hd = new Uint8Array([0x81, (rel >> 8) & 255, rel & 255, c.key ? 0x80 : 0]);
    for (const p of el("A3", [hd, c.d])) cur.push(p);
  }
  close();
  const seg = el("18538067", [...info, ...tracks, ...clusters]);
  return new Blob([...header, ...seg] as BlobPart[], { type: "video/webm" });
}
