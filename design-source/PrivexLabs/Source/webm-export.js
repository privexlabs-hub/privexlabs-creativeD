/* PrivexLabs WebM exporter — renders any px-motion module frame-by-frame (deterministic, not real-time)
   and muxes VP9 into a WebM file. Usage: const blob = await PXWebM(PXMotion, 'M13', 1920, 1080, 'dark', {}, {fps:30}); */
async function PXWebM(PX, id, W, H, theme, opts, o) {
  o = o || {}; const fps = o.fps || 30, dur = (o.seconds || (typeof id === 'function' ? 6 : PX.modules[id].dur)), n = Math.round(dur * fps), kfEvery = fps * 2;
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = cv.getContext('2d'), chunks = [];
  const enc = new VideoEncoder({ output: c => { const d = new Uint8Array(c.byteLength); c.copyTo(d); chunks.push({ t: Math.round(c.timestamp / 1000), key: c.type === 'key', d }); }, error: e => { throw e; } });
  enc.configure({ codec: 'vp09.00.10.08', width: W, height: H, bitrate: o.bitrate || 8e6, framerate: fps, latencyMode: 'realtime' });
  for (let f = 0; f < n; f++) {
    if (typeof id === 'function') id(ctx, f / fps, W, H); else PX.render(ctx, id, f / fps, W, H, theme, opts);
    if (o.onProgress) o.onProgress(f / n);
    const fr = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) });
    enc.encode(fr, { keyFrame: f % kfEvery === 0 }); fr.close();
    if (enc.encodeQueueSize > 8) await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
  }
  await enc.flush(); enc.close();
  const cat = arr => { const L = arr.reduce((s, a) => s + a.length, 0), u = new Uint8Array(L); let p = 0; for (const a of arr) { u.set(a, p); p += a.length; } return u; };
  const hex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
  const vint = n => { for (let l = 1; l <= 8; l++) if (n < Math.pow(2, 7 * l) - 1) { const b = new Uint8Array(l); let v = n; for (let i = l - 1; i >= 0; i--) { b[i] = v & 255; v = Math.floor(v / 256); } b[0] |= 1 << (8 - l); return b; } };
  const uint = n => { const b = []; do { b.unshift(n & 255); n = Math.floor(n / 256); } while (n > 0); return new Uint8Array(b); };
  const str = s => new TextEncoder().encode(s);
  const f64 = v => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v); return b; };
  const el = (id, data) => cat([hex(id), vint(data.length), data]);
  const header = el('1A45DFA3', cat([el('4286', uint(1)), el('42F7', uint(1)), el('42F2', uint(4)), el('42F3', uint(8)), el('4282', str('webm')), el('4287', uint(4)), el('4285', uint(2))]));
  const info = el('1549A966', cat([el('2AD7B1', uint(1000000)), el('4D80', str('PrivexLabs px-motion')), el('5741', str('PrivexLabs px-motion')), el('4489', f64(dur * 1000))]));
  const tracks = el('1654AE6B', el('AE', cat([el('D7', uint(1)), el('73C5', uint(1)), el('86', str('V_VP9')), el('83', uint(1)), el('E0', cat([el('B0', uint(W)), el('BA', uint(H))]))])));
  const clusters = []; let cur = null, base = 0;
  for (const c of chunks) {
    if (!cur || c.key || c.t - base > 30000) { if (cur) clusters.push(el('1F43B675', cat(cur))); base = c.t; cur = [el('E7', uint(base))]; }
    const rel = c.t - base, hd = new Uint8Array([0x81, (rel >> 8) & 255, rel & 255, c.key ? 0x80 : 0]);
    cur.push(el('A3', cat([hd, c.d])));
  }
  if (cur) clusters.push(el('1F43B675', cat(cur)));
  const seg = el('18538067', cat([info, tracks, ...clusters]));
  return new Blob([header, seg], { type: 'video/webm' });
}
