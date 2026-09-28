/* PrivexLabs export helpers — px-export.js
   PXExport.still(draw, W, H, {format:'png'|'jpg'|'pdf', scale}) -> Blob
   PXExport.mp4(draw, W, H, seconds, onProgress) -> Blob (MP4 if the browser records it, else WebM) — real-time capture
   draw(ctx, t, W, H) must paint a full frame at time t (seconds). */
(function (root) {
  const canvasFor = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
  async function pdfFromJpeg(jpg, pw, ph, iw, ih) {
    const bytes = new Uint8Array(await jpg.arrayBuffer()), enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n${body}\nendobj\n`); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    offs[4] = len; push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`); push(bytes); push('\nendstream\nendobj\n');
    const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`; obj(5, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    const xref = len; let x = 'xref\n0 6\n0000000000 65535 f \n'; for (let i = 1; i <= 5; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function still(draw, W, H, o) { o = o || {}; const s = o.scale || 1, c = canvasFor(Math.round(W * s), Math.round(H * s)), ctx = c.getContext('2d');
    ctx.setTransform(s, 0, 0, s, 0, 0); draw(ctx, o.t || 0, W, H);
    if (o.format === 'jpg') return toBlob(c, 'image/jpeg', .94);
    if (o.format === 'pdf') { const j = await toBlob(c, 'image/jpeg', .95); return pdfFromJpeg(j, Math.round(W * .75), Math.round(H * .75), c.width, c.height); }
    return toBlob(c, 'image/png'); }
  function mp4Supported() { return typeof MediaRecorder !== 'undefined' && ['video/mp4;codecs=avc1.42E01F', 'video/mp4;codecs=avc1', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)); }
  async function mp4(draw, W, H, seconds, onProgress) {
    const type = mp4Supported() || 'video/webm;codecs=vp9', c = canvasFor(W, H), ctx = c.getContext('2d'), stream = c.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 10e6 }), chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    draw(ctx, 0, W, H); rec.start(250); const t0 = performance.now();
    await new Promise(res => { const step = () => { const t = (performance.now() - t0) / 1000; if (t >= seconds) return res(); draw(ctx, t, W, H); onProgress && onProgress(t / seconds); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    await new Promise(r => { rec.onstop = r; rec.stop(); }); stream.getTracks().forEach(t => t.stop());
    return new Blob(chunks, { type: type.split(';')[0] }); }
  root.PXExport = { still, mp4, mp4Supported };
})(typeof window !== 'undefined' ? window : globalThis);
