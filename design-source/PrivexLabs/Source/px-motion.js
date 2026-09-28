/* PrivexLabs Motion Library — px-motion.js  v1.0
   One engine for every PrivexLabs motion asset: web, social, video, GIF/WebM export.
   Every module is a pure function of time: draw(ctx, t, W, H, P, opts). Loops are seamless (frame at t=dur equals t=0).
   Usage (browser):  PXMotion.mount(canvasEl, 'M01', {theme:'dark', opts:{}})
   Usage (render):   PXMotion.render(ctx, 'M01', t, W, H, 'dark', opts)
   Rules: square nodes, orthogonal lines, 1.5px strokes, viridian = active, brass = signal (sparing). */
(function (root) {
  'use strict';
  const PAL = {
    dark:     { bg:'#0C110F', deep:'#070B09', el:'#141B17', fg:'#E9EDE8', sec:'#A9B4AD', mut:'#77837C', p:'#3FA98D', pd:'#0E5A4A', a:'#D8A945', ai:'#D8A945', bd:'#263029', bs:'#3A463F', onp:'#F2F7F4' },
    light:    { bg:'#EFF2EC', deep:'#FCFDFB', el:'#FCFDFB', fg:'#141B18', sec:'#45524C', mut:'#6E7B75', p:'#0E5A4A', pd:'#0B4A3D', a:'#C0912F', ai:'#8A6414', bd:'#CBD4CC', bs:'#9EAAA3', onp:'#F2F7F4' },
    viridian: { bg:'#0E5A4A', deep:'#0B4A3D', el:'#166553', fg:'#F2F7F4', sec:'#AFD6C9', mut:'#6DB4A0', p:'#DDEDE7', pd:'#AFD6C9', a:'#E4C87E', ai:'#E4C87E', bd:'#166553', bs:'#2F8A72', onp:'#0E5A4A' }
  };
  const F = { sans:'"Archivo", system-ui, sans-serif', mono:'"IBM Plex Mono", ui-monospace, monospace', serif:'"Newsreader", Georgia, serif' };
  function bez(x1, y1, x2, y2) {
    const cx = 3*x1, bx = 3*(x2-x1)-cx, ax = 1-cx-bx, cy = 3*y1, by = 3*(y2-y1)-cy, ay = 1-cy-by;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x;
      for (let i = 0; i < 8; i++) { const X = ((ax*t+bx)*t+cx)*t - x, d = (3*ax*t+2*bx)*t+cx; if (Math.abs(X) < 1e-5) break; t -= X/(d||1e-6); t = t<0?0:t>1?1:t; }
      return ((ay*t+by)*t+cy)*t; };
  }
  const ease = { std: bez(.2,0,0,1), inOut: bez(.65,0,.35,1), in: bez(.4,0,1,1), lin: x => x };
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const fr = v => v - Math.floor(v);
  const hash = i => fr(Math.sin(i * 12.9898 + 78.233) * 43758.5453);
  const tri = u => 1 - Math.abs(1 - 2 * fr(u));
  function sq(c, x, y, s, col, a) { if (a != null) c.globalAlpha = a; c.fillStyle = col; c.fillRect(x - s/2, y - s/2, s, s); c.globalAlpha = 1; }
  function polyLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); return L; }
  function polyAt(pts, u) { const L = polyLen(pts); let d = cl(u) * L;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]);
      if (d <= l || i === pts.length-1) { const f = l ? Math.min(1, d/l) : 0; return [lerp(pts[i-1][0], pts[i][0], f), lerp(pts[i-1][1], pts[i][1], f)]; } d -= l; }
    return pts[0]; }
  function polyDraw(c, pts, u, col, w, a) { if (u <= 0) return; const L = polyLen(pts); let d = cl(u) * L;
    c.strokeStyle = col; c.lineWidth = w || 1.5; c.globalAlpha = a == null ? 1 : a; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]);
      if (d >= l) { c.lineTo(pts[i][0], pts[i][1]); d -= l; } else { const f = d / l; c.lineTo(lerp(pts[i-1][0], pts[i][0], f), lerp(pts[i-1][1], pts[i][1], f)); break; } }
    c.stroke(); c.globalAlpha = 1; }
  function txt(c, s, x, y, o) { o = o || {}; c.save(); c.font = `${o.w||600} ${o.size||16}px ${F[o.font||'sans']}`; c.fillStyle = o.col || '#fff';
    c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = (o.track || 0) + 'px';
    c.globalAlpha = o.a == null ? 1 : o.a; c.fillText(s, x, y); c.restore(); }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x+r, y); c.lineTo(x+w-r, y); c.arcTo(x+w, y, x+w, y+r, r); c.lineTo(x+w, y+h-r); c.arcTo(x+w, y+h, x+w-r, y+h, r); c.lineTo(x+r, y+h); c.arcTo(x, y+h, x, y+h-r, r); c.lineTo(x, y+r); c.arcTo(x, y, x+r, y, r); c.closePath(); }
  function regMarks(c, x, y, w, h, s, col) { c.strokeStyle = col; c.lineWidth = 1; c.beginPath();
    [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([a,b]) => { c.moveTo(a-s, b); c.lineTo(a+s, b); c.moveTo(a, b-s); c.lineTo(a, b+s); }); c.stroke(); }
  function dotGrid(c, W, H, g, col, a) { c.globalAlpha = a; c.fillStyle = col; for (let x = g/2; x < W; x += g) for (let y = g/2; y < H; y += g) c.fillRect(x, y, 1, 1); c.globalAlpha = 1; }
  /* Mark geometry (48-unit box) — boundary square, P trace, brass node */
  function mark(c, cx, cy, size, P, pr) { pr = pr || {}; const k = size / 48; c.save(); c.translate(cx - size/2, cy - size/2); c.scale(k, k);
    const b = pr.box == null ? 1 : pr.box, p = pr.trace == null ? 1 : pr.trace, n = pr.node == null ? 1 : pr.node;
    c.lineWidth = 3; c.strokeStyle = pr.col || P.p; c.lineCap = 'butt';
    if (b > 0) { rrect(c, 3.5, 3.5, 41, 41, 9); c.setLineDash([148.6 * b, 400]); c.stroke(); c.setLineDash([]); }
    if (p > 0) { c.restore(); c.save(); c.translate(cx - size/2, cy - size/2); c.scale(k, k); polyDraw(c, [[18,35],[18,13],[31.5,13],[31.5,24],[22,24]], p, pr.col || P.p, 3); }
    if (n > 0) { const s = 6 * ease.std(n) * (1 + .5 * Math.sin(Math.PI * cl(n))); c.fillStyle = P.a; c.fillRect(22 - s/2, 24 - s/2, s, s); }
    c.restore(); }

  const M = {};
  const def = (id, name, cat, dur, draw, meta) => { M[id] = Object.assign({ id, name, cat, dur, draw }, meta || {}); };

  /* ---------- AMBIENT / BACKGROUND ---------- */
  def('M01', 'Signal field', 'Ambient loop', 8, (c, t, W, H, P, o) => {
    const u = Math.min(W, H), S = o.grid || Math.max(16, u / 20), cols = Math.ceil(W / S) + 1, rows = Math.ceil(H / S) + 1, ox = (W - (cols-1)*S)/2, oy = (H - (rows-1)*S)/2;
    const ph = t / 8, I = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = (i / cols) * .7 + (j / rows) * .3 + hash(i*7+j*13) * .06;
      const w = fr(ph - d); const f = Math.max(0, 1 - Math.abs(w - .5) * 7); I[j*cols+i] = f;
      const x = ox + i*S, y = oy + j*S, acc = f > .6 && hash(i*31+j*17) < .07;
      sq(c, x, y, 1.4 + f * 3.2, acc ? P.a : (f > .05 ? P.p : P.mut), f > .05 ? .35 + f*.65 : .35); }
    c.lineWidth = 1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const f = I[j*cols+i]; if (f < .45) continue;
      if (i+1 < cols && I[j*cols+i+1] > .45 && hash(i*3+j*5) < .5) { c.strokeStyle = P.p; c.globalAlpha = Math.min(f, I[j*cols+i+1]) * .8; c.beginPath(); c.moveTo(ox+i*S, oy+j*S); c.lineTo(ox+(i+1)*S, oy+j*S); c.stroke(); }
      if (j+1 < rows && I[(j+1)*cols+i] > .45 && hash(i*11+j*2) < .35) { c.strokeStyle = P.p; c.globalAlpha = Math.min(f, I[(j+1)*cols+i]) * .8; c.beginPath(); c.moveTo(ox+i*S, oy+j*S); c.lineTo(ox+i*S, oy+(j+1)*S); c.stroke(); } }
    c.globalAlpha = 1;
  }, { use: 'Backgrounds, hero plates, end cards. Sits under type at full contrast.' });

  def('M02', 'Hairline grid build', 'Ambient loop', 6, (c, t, W, H, P) => {
    const u = Math.min(W, H), g = u / 8, cols = Math.ceil(W / g), rows = Math.ceil(H / g);
    const ins = ease.std(seg(t, 0, 2.2)), out = ease.std(seg(t, 4.6, 6));
    c.lineWidth = 1; c.strokeStyle = P.bd;
    for (let i = 0; i <= cols; i++) { const d = i / cols * .8; const a = cl(ins * 1.8 - d) - cl(out * 1.8 - d); if (a <= 0) continue; c.beginPath(); c.moveTo(i*g, 0); c.lineTo(i*g, H * a); c.stroke(); }
    for (let j = 0; j <= rows; j++) { const d = j / rows * .8; const a = cl(ins * 1.8 - d) - cl(out * 1.8 - d); if (a <= 0) continue; c.beginPath(); c.moveTo(0, j*g); c.lineTo(W * a, j*g); c.stroke(); }
    const v = ease.std(seg(t, 1.6, 2.6)) - ease.std(seg(t, 4.4, 5.2));
    if (v > 0) { regMarks(c, g, g, (cols-2)*g, (rows-2)*g, 8, P.bs); const ix = Math.floor(fr(t / 1.5) * cols), iy = Math.floor(hash(Math.floor(t / 1.5)) * rows); c.globalAlpha = v; sq(c, ix*g, iy*g, 8, P.a); sq(c, ix*g, iy*g, 3, P.bg); c.globalAlpha = 1; }
  }, { use: 'Opening plates, presentation backgrounds, lower-third beds.' });

  /* ---------- METAPHORS ---------- */
  function scatterPts(n, W, H, seed) { const a = []; for (let i = 0; i < n; i++) a.push([W * (.06 + .88 * hash(i*3+seed)), H * (.08 + .84 * hash(i*3+seed+1))]); return a; }
  function morphDraw(c, t, A, B, P, win, style) { const n = A.length;
    for (let i = 0; i < n; i++) { const dl = hash(i + 91) * .35;
      const go = ease.inOut(cl((seg(t, win[0], win[1]) - dl) / .65)), back = ease.inOut(cl((seg(t, win[2], win[3]) - dl) / .65)), k = go - back;
      const dr = (1 - k) * 6; const x = lerp(A[i][0], B[i][0], k) + Math.sin(t * Math.PI * 2 / win[4] + i) * dr, y = lerp(A[i][1], B[i][1], k) + Math.cos(t * Math.PI * 2 / win[4] + i * 1.3) * dr;
      const col = style(i, k); sq(c, x, y, lerp(2.2, col.s || 5, k), col.c, lerp(.6, 1, k)); } }

  def('M10', 'Complexity → clarity', 'Metaphor / Transformation', 7, (c, t, W, H, P) => {
    const cols = 14, rows = 8, n = cols * rows, u = Math.min(W / (cols + 4), H / (rows + 4));
    const A = scatterPts(n, W, H, 3), B = []; for (let i = 0; i < n; i++) { const gx = i % cols, gy = Math.floor(i / cols); B.push([W/2 + (gx - (cols-1)/2) * u, H/2 + (gy - (rows-1)/2) * u]); }
    const hold = ease.std(seg(t, 2.6, 3.2)) - ease.std(seg(t, 4.4, 4.8));
    if (hold > 0) { c.globalAlpha = hold; regMarks(c, W/2 - cols*u/2, H/2 - rows*u/2, cols*u, rows*u, 8, P.bs); c.globalAlpha = 1; }
    const sweep = Math.floor(seg(t, 2.9, 4.4) * cols);
    morphDraw(c, t, A, B, P, [.6, 2.8, 4.6, 6.8, 7], (i, k) => { const gx = i % cols; return { c: k > .95 && gx === sweep ? P.a : (k > .5 ? P.p : P.mut), s: Math.max(4, u * .34) }; });
  }, { idea: 'Scattered records settle into order.', use: 'Openers, "we make sense of it" messages, service intros.' });

  def('M11', 'Data → intelligence', 'Metaphor / Data', 7, (c, t, W, H, P) => {
    const B = 8, hs = [], per = 14; for (let b = 0; b < B; b++) hs.push(.2 + .78 * Math.pow((b + 1) / B, 1.6));
    const n = B * per, bw = Math.min(W * .8 / B, H * .12), x0 = W/2 - bw * B / 2, base = H * .82, top = H * .18, A = scatterPts(n, W, H, 17), Bp = [], tops = [];
    for (let b = 0; b < B; b++) { const h = hs[b] * (base - top); tops.push([x0 + b*bw + bw*.4, base - h]); for (let q = 0; q < per; q++) { const gx = q % 2, gy = Math.floor(q / 2); Bp.push([x0 + b*bw + bw*.25 + gx*bw*.3, base - (gy + .5) * h / 7]); } }
    const v = ease.std(seg(t, 2.8, 3.6)) - ease.std(seg(t, 4.5, 5));
    if (v > 0) { c.globalAlpha = v; c.strokeStyle = P.bs; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - 10, base + 10); c.lineTo(x0 + B*bw, base + 10); c.stroke();
      const pts = [[tops[0][0], tops[0][1] - 14]]; for (let i = 1; i < B; i++) { pts.push([tops[i][0], tops[i-1][1] - 14], [tops[i][0], tops[i][1] - 14]); }
      polyDraw(c, pts, ease.std(seg(t, 2.9, 3.9)), P.a, 1.5, v); const l = tops[B-1]; c.globalAlpha = v; sq(c, l[0], l[1] - 14, 8, P.a); c.globalAlpha = 1; }
    morphDraw(c, t, A, Bp, P, [.6, 2.8, 4.7, 6.8, 7], (i, k) => ({ c: k > .5 ? P.p : P.mut, s: Math.max(4, bw * .2) }));
  }, { idea: 'Raw points condense into a measurable result.', use: 'Outcome posts, statistics, case-study openers.' });

  def('M12', 'Manual → automated', 'Metaphor / Automation', 4, (c, t, W, H, P) => {
    const bx = W * .42, bw = W * .16, by = H * .3, bh = H * .4, lanes = [H * .38, H * .5, H * .62], N = 22;
    c.strokeStyle = P.bd; c.lineWidth = 1; lanes.forEach(y => { c.beginPath(); c.moveTo(bx + bw, y); c.lineTo(W, y); c.stroke(); });
    for (let k = 0; k < N; k++) { const ph = fr(t / 4 + k / N), x = lerp(-.04, 1.04, ph) * W; if (x > bx - 4 && x < bx + bw + 4) continue;
      if (x < bx) { const y = H * (.18 + .64 * hash(k * 5 + Math.floor(t / 4 + k / N) * 0)), s = 3 + hash(k + 3) * 7; sq(c, x, y + Math.sin(ph * 30 + k) * 5, s, P.mut, .8); }
      else { const lane = lanes[k % 3]; sq(c, x, lane, 7, k % 11 === 0 ? P.a : P.p); } }
    c.fillStyle = P.bg; c.fillRect(bx, by, bw, bh); c.strokeStyle = P.p; c.lineWidth = 1.5; c.strokeRect(bx, by, bw, bh);
    const sy = by + fr(t / 1) * bh; c.fillStyle = P.a; c.fillRect(bx + 4, sy, bw - 8, 1.5);
    regMarks(c, bx, by, bw, bh, 6, P.bs); txt(c, 'WORKFLOW', bx + bw/2, by + bh + 22, { font:'mono', size: Math.max(10, W/70), col: P.sec, align:'center', track: 1.5, w: 500 });
  }, { idea: 'Irregular manual work enters; ordered, repeatable output leaves.', use: 'Automation services, ops efficiency, workflow campaigns.' });

  def('M13', 'Inside the boundary', 'Metaphor / Privacy & control', 8, (c, t, W, H, P) => {
    const s = Math.min(W, H) * .56, bx = W/2 - s/2, by = H/2 - s/2, r = s * .09;
    for (let i = 0; i < 26; i++) { const a = hash(i + 40) * 6.283 + (t / 8) * 6.283 * (i % 2 ? 1 : -1), rr = s * (.62 + .18 * hash(i + 7));
      const x = W/2 + Math.cos(a) * rr * (W > H ? 1.4 : 1), y = H/2 + Math.sin(a) * rr * (H > W ? 1.4 : .82);
      if (x < bx - 8 || x > bx + s + 8 || y < by - 8 || y > by + s + 8) sq(c, x, y, 3, P.mut, .55); }
    c.strokeStyle = P.p; c.lineWidth = 2; rrect(c, bx, by, s, s, r); c.stroke();
    for (let i = 0; i < 34; i++) { const k1 = 1 + (i % 3), k2 = 1 + ((i + 1) % 2); const x = bx + 18 + tri(hash(i) + (t / 8) * k1) * (s - 36), y = by + 18 + tri(hash(i + 5) + (t / 8) * k2) * (s - 36); sq(c, x, y, 4, i % 9 === 0 ? P.p : P.fg, .9); }
    const n = .6 + .4 * Math.sin(t / 8 * 6.283 * 4); sq(c, bx + s - s*.1, by + s*.1, 10, P.a, n);
    txt(c, 'PRIVATE BOUNDARY', bx, by - 12, { font:'mono', size: Math.max(10, s/28), col: P.sec, track: 1.5, w: 500 });
  }, { idea: 'Your data moves freely inside; nothing leaves.', use: 'Private AI, on-prem, security, data-control messages.' });

  def('M14', 'Layered system', 'Metaphor / Infrastructure', 7, (c, t, W, H, P) => {
    const L = ['DATA', 'MODEL', 'AGENT', 'APPLICATION', 'WORKFLOW'], n = L.length, w = Math.min(W * .62, H * 1.1), lh = Math.min(H * .1, 64), gap = lh * .45, tot = n*lh + (n-1)*gap, x = W/2 - w/2, y0 = H/2 + tot/2;
    const out = ease.std(seg(t, 6, 6.9));
    for (let i = 0; i < n; i++) { const a = ease.std(seg(t, .2 + i * .35, .8 + i * .35)) - out; if (a <= 0) continue; const y = y0 - (i+1)*lh - i*gap + (1 - a) * 8;
      c.globalAlpha = a; c.fillStyle = P.el; c.fillRect(x, y, w, lh); c.strokeStyle = i === n - 1 ? P.p : P.bs; c.lineWidth = 1.5; c.strokeRect(x, y, w, lh);
      txt(c, 'L0' + (i+1), x + 14, y + lh/2 + 4, { font:'mono', size: Math.max(9, lh/5), col: P.mut, a, w: 500 });
      txt(c, L[i], x + 56, y + lh/2 + 4, { font:'mono', size: Math.max(10, lh/4.2), col: P.fg, a, track: 1.5, w: 500 });
      if (i < n - 1) { c.strokeStyle = P.bs; c.globalAlpha = a; c.beginPath(); c.moveTo(x + w*.7, y); c.lineTo(x + w*.7, y - gap); c.stroke(); } c.globalAlpha = 1; }
    const pv = seg(t, 2.2, 6);
    if (pv > 0 && pv < 1) for (let k = 0; k < 3; k++) { const q = fr(pv * 2 + k / 3); const y = y0 - q * tot; sq(c, x + w*.7, y, 7, P.a, 1 - out); }
  }, { idea: 'Capability is built layer by layer, bottom-up.', use: 'Infrastructure, architecture, "how it works" explainers.' });

  def('M15', 'Connected systems', 'Metaphor / Integration', 7, (c, t, W, H, P) => {
    const N = [[.5,.18],[.2,.34],[.8,.34],[.12,.66],[.5,.52],[.88,.66],[.32,.84],[.68,.84]].map(([a,b]) => [a*W, b*H]);
    const E = [[0,4],[1,4],[2,4],[1,3],[2,5],[4,6],[4,7],[3,6],[5,7],[0,1],[0,2]];
    const out = ease.std(seg(t, 5.9, 6.9));
    E.forEach(([a,b], k) => { const A = N[a], B = N[b], pts = [A, [A[0], (A[1]+B[1])/2], [B[0], (A[1]+B[1])/2], B];
      polyDraw(c, pts, ease.std(seg(t, .3 + k * .16, 1.3 + k * .16)), P.p, 1.5, 1 - out);
      const pu = seg(t, 2.6 + (k % 4) * .3, 4.4 + (k % 4) * .3); if (pu > 0 && pu < 1) { const q = polyAt(pts, ease.inOut(pu)); sq(c, q[0], q[1], 6, P.a, 1 - out); } });
    N.forEach((q, i) => { const a = ease.std(seg(t, i * .08, .5 + i * .08)) - out; if (a <= 0) return; c.globalAlpha = a; c.fillStyle = i === 4 ? P.p : P.bg; c.fillRect(q[0]-9, q[1]-9, 18, 18); c.strokeStyle = i === 4 ? P.p : P.bs; c.lineWidth = 1.5; c.strokeRect(q[0]-9, q[1]-9, 18, 18); c.globalAlpha = 1; });
  }, { idea: 'Isolated systems join through one intelligent core.', use: 'Integration, AI-in-existing-systems, platform messages.' });

  def('M16', 'Problem → system', 'Metaphor / Transformation', 6, (c, t, W, H, P) => {
    const lines = 9, sx = lerp(-.05, 1.05, ease.inOut(seg(t, .5, 3.5))) * W, xf = ease.std(seg(t, 4.6, 5.8));
    for (let k = 0; k < lines; k++) { const y0 = H * (.16 + .68 * k / (lines - 1));
      const messy = []; for (let s = 0; s <= 16; s++) messy.push([W * s / 16, y0 + (hash(k*31 + s) - .5) * H * .16 * (s % 16 ? 1 : 0)]);
      const clean = [[0, y0], [W * (.3 + .1 * hash(k)), y0], [W * (.3 + .1 * hash(k)), H * .5 + (k - 4) * H * .035], [W * (.7 - .1 * hash(k+2)), H * .5 + (k - 4) * H * .035], [W * (.7 - .1 * hash(k+2)), y0], [W, y0]];
      c.save(); c.beginPath(); c.rect(sx, 0, W, H); c.clip(); polyDraw(c, messy, 1, P.mut, 1, .7); c.restore();
      c.save(); c.beginPath(); c.rect(0, 0, sx, H); c.clip(); polyDraw(c, clean, 1, k === 4 ? P.a : P.p, 1.5, 1 - xf); polyDraw(c, messy, 1, P.mut, 1, xf * .7); c.restore(); }
    if (sx > 0 && sx < W) { c.fillStyle = P.a; c.fillRect(sx, 0, 1.5, H); }
  }, { idea: 'A single pass turns tangled process into designed routes.', use: 'Consulting, discovery, "before/after" posts.' });

  def('M17', 'Knowledge index', 'Metaphor / Intelligence', 7, (c, t, W, H, P) => {
    const docs = 5, dw = Math.min(W * .12, H * .16), dh = dw * 1.3, dx = W * .12, out = ease.std(seg(t, 6, 6.9));
    for (let d = 0; d < docs; d++) { const x = dx + d * 6, y = H * .3 + d * 6; c.globalAlpha = 1 - out; c.fillStyle = P.el; c.fillRect(x, y, dw, dh); c.strokeStyle = P.bs; c.lineWidth = 1; c.strokeRect(x, y, dw, dh);
      for (let l = 0; l < 6; l++) { c.fillStyle = P.mut; c.fillRect(x + 8, y + 12 + l * dh / 8, (dw - 16) * (.5 + .5 * hash(d*9 + l)), 2); } c.globalAlpha = 1; }
    const ix = W * .56, rows = 6, rh = H * .08;
    for (let r = 0; r < rows; r++) { const a = ease.std(seg(t, 1 + r * .35, 1.6 + r * .35)) - out; if (a <= 0) continue; const y = H * .26 + r * rh;
      const from = [dx + dw + 30, H * .3 + dh * (r + .5) / rows], pts = [from, [ix - 40, from[1]], [ix - 40, y], [ix, y]];
      polyDraw(c, pts, a, P.p, 1, .6 * a); c.globalAlpha = a; sq(c, ix + 6, y, 8, r === 3 ? P.a : P.p); c.fillStyle = P.fg; c.fillRect(ix + 22, y - 1, W * (.16 + .1 * hash(r)), 2); c.globalAlpha = 1; }
  }, { idea: 'Documents become a structured, searchable index.', use: 'Knowledge systems, RAG, document intelligence.' });

  /* ---------- LOGO ---------- */
  def('L01', 'Logo reveal', 'Logo', 4, (c, t, W, H, P, o) => {
    const size = Math.min(W, H) * (o.wordmark === false ? .32 : .16), out = o.hold ? 0 : ease.std(seg(t, 3.4, 3.95));
    const hasW = o.wordmark !== false, fs = size * .6; c.save(); c.font = `800 ${fs}px ${F.sans}`; const tw = hasW ? c.measureText('PrivexLabs').width : 0; c.restore();
    const total = size + (hasW ? size * .28 + tw : 0), mx = W/2 - total/2 + size/2, cy = H/2;
    c.globalAlpha = 1 - out;
    mark(c, mx, cy, size, P, { box: ease.inOut(seg(t, .1, 1.1)), trace: ease.inOut(seg(t, .9, 1.7)), node: seg(t, 1.6, 2) });
    if (hasW) { const a = ease.std(seg(t, 1.8, 2.6)); c.save(); c.beginPath(); c.rect(mx + size/2 + size*.14, 0, W, H); c.clip();
      const x = mx + size/2 + size*.28 - (1 - a) * size * .5; c.globalAlpha = a * (1 - out); c.font = `800 ${fs}px ${F.sans}`; c.textBaseline = 'middle'; if ('letterSpacing' in c) c.letterSpacing = (-fs * .02) + 'px';
      c.fillStyle = P.fg; c.fillText('Privex', x, cy + fs * .04); const w1 = c.measureText('Privex').width; c.fillStyle = P.p; c.fillText('Labs', x + w1, cy + fs * .04); c.restore(); }
    if (o.tagline) txt(c, o.tagline, W/2, cy + size * .95, { font:'mono', size: Math.max(11, size * .13), col: P.sec, align:'center', track: 2, w: 500, a: ease.std(seg(t, 2.4, 3)) * (1 - out) });
    c.globalAlpha = 1;
  }, { use: 'Brand opener (0–2.6s build). Set opts.hold for end cards.' });

  def('L02', 'Logo outro — signal close', 'Logo', 3.5, (c, t, W, H, P, o) => {
    const s0 = Math.min(W, H) * .9, s1 = Math.min(W, H) * .2, k = ease.inOut(seg(t, 0, 1.4)), size = lerp(s0, s1, k);
    c.strokeStyle = P.p; c.lineWidth = lerp(1.5, 3 * size / 48, k); rrect(c, W/2 - size/2 * 41/48, H/2 - size/2 * 41/48, size * 41/48, size * 41/48, size * 9/48); c.globalAlpha = 1 - seg(t, 1.3, 1.45); c.stroke(); c.globalAlpha = 1;
    if (t > 1.3) mark(c, W/2, H/2, s1, P, { box: 1, trace: ease.inOut(seg(t, 1.4, 2.1)), node: seg(t, 2, 2.4) });
    if (o.url !== false) txt(c, o.url || 'privexlabs.com', W/2, H/2 + s1 * .9, { font:'mono', size: Math.max(11, s1 * .12), col: P.sec, align:'center', track: 2, w: 500, a: ease.std(seg(t, 2.3, 2.9)) });
  }, { use: 'Closer: the frame collapses into the boundary square, then the signal path completes.' });

  def('L03', 'Loader — signal path', 'System state', 1.8, (c, t, W, H, P) => {
    const size = Math.min(W, H) * .4; const path = [[18,35],[18,13],[31.5,13],[31.5,24],[22,24]], k = size / 48, ox = W/2 - size/2, oy = H/2 - size/2;
    c.strokeStyle = P.bs; c.lineWidth = 3 * k; rrect(c, ox + 3.5*k, oy + 3.5*k, 41*k, 41*k, 9*k); c.stroke();
    const steps = 10, lit = Math.floor(fr(t / 1.8) * (steps + 3));
    for (let i = 0; i <= steps; i++) { const q = polyAt(path, i / steps); const on = i <= lit; sq(c, ox + q[0]*k, oy + q[1]*k, (i === steps ? 6 : 3.4) * k, i === steps ? (on ? P.a : P.bs) : (on ? P.p : P.bs)); }
  }, { use: 'Processing / loading states in video UI, pre-rolls, "thinking" beats.' });

  /* ---------- TYPE ---------- */
  function lines(o, def) { return (o.text || def).split('\n'); }
  def('T01', 'Headline — mask rise', 'Typography', 4, (c, t, W, H, P, o) => {
    const L = lines(o, 'Your data.\nYour AI.\nYour infrastructure.'), fs = o.size || Math.min(W / 9, H / (L.length * 1.6)), lh = fs * 1.02, x = W * .08, y0 = H/2 - (L.length * lh)/2 + fs * .8, out = ease.in(seg(t, 3.3, 3.9));
    L.forEach((s, i) => { const a = ease.std(seg(t, .15 + i * .14, .95 + i * .14)); const y = y0 + i * lh; c.save(); c.beginPath(); c.rect(0, y - fs * .95, W, fs * 1.2); c.clip();
      txt(c, s, x, y + (1 - a) * fs * 1.05 - out * fs * 1.05, { size: fs, w: 800, col: i === L.length - 1 ? P.p : P.fg, track: -fs * .04 }); c.restore(); });
  }, { use: 'Primary headline entrance. 140ms line stagger, 800ms rise.' });

  def('T02', 'Headline — word stagger', 'Typography', 4, (c, t, W, H, P, o) => {
    const words = (o.text || 'Build intelligence into your business.').split(' '), fs = o.size || Math.min(W / 13, H / 6); c.save(); c.font = `700 ${fs}px ${F.sans}`;
    const sp = fs * .26, max = W * .84, rows = [[]]; let lw = 0; words.forEach(w => { const ww = c.measureText(w).width; if (lw + ww > max && rows[rows.length-1].length) { rows.push([]); lw = 0; } rows[rows.length-1].push([w, lw]); lw += ww + sp; }); c.restore();
    const lh = fs * 1.08, y0 = H/2 - rows.length * lh / 2 + fs * .8, out = ease.in(seg(t, 3.3, 3.9)); let k = 0;
    rows.forEach((r, ri) => r.forEach(([w, xo]) => { const a = ease.std(seg(t, .15 + k * .07, .75 + k * .07)); k++; txt(c, w, W * .08 + xo, y0 + ri * lh + (1 - a) * 8, { size: fs, w: 700, col: /business|intelligence/i.test(w) ? P.p : P.fg, a: a * (1 - out), track: -fs * .03 }); }));
  }, { use: 'Statements and body headlines. 70ms word stagger, 8px rise.' });

  def('T03', 'Type-on — signal cursor', 'Typography', 4.5, (c, t, W, H, P, o) => {
    const s = o.text || 'Where can AI create value in your organization?', fs = o.size || Math.min(W / 22, H / 8), n = Math.floor(seg(t, .3, 2.6) * s.length), out = ease.in(seg(t, 4, 4.4));
    c.save(); c.font = `600 ${fs}px ${F.sans}`; const max = W * .82, words = s.slice(0, n).split(' '), rows = ['']; words.forEach(w => { const tr = rows[rows.length-1] ? rows[rows.length-1] + ' ' + w : w; if (c.measureText(tr).width > max && rows[rows.length-1]) rows.push(w); else rows[rows.length-1] = tr; });
    const lh = fs * 1.2, y0 = H/2 - fs * .6; rows.forEach((r, i) => txt(c, r, W * .09, y0 + i * lh, { size: fs, w: 600, col: P.fg, a: 1 - out, track: -fs * .015 }));
    const lw = c.measureText(rows[rows.length-1]).width; c.restore(); const blink = n < s.length || Math.floor(t * 2.4) % 2 === 0;
    if (blink) sq(c, W * .09 + lw + fs * .35, y0 + (rows.length - 1) * lh - fs * .32, fs * .42, P.a, 1 - out);
    txt(c, 'PROMPT / 01', W * .09, y0 - fs * 1.4, { font:'mono', size: Math.max(10, fs * .32), col: P.ai, track: 2, w: 500, a: 1 - out });
  }, { use: 'Questions, prompts, "the problem" beats. Brass square cursor only.' });

  def('T04', 'Label — mono index', 'Typography', 3, (c, t, W, H, P, o) => {
    const s = o.text || '01 / PRIVATE AI', fs = o.size || Math.min(W / 26, 22), a = ease.std(seg(t, .1, .5)), out = ease.in(seg(t, 2.5, 2.9)), x = W * .1, y = H/2;
    c.strokeStyle = P.a; c.lineWidth = 1.5; c.globalAlpha = 1 - out; c.beginPath(); c.moveTo(x, y + fs * .7); c.lineTo(x + ease.std(seg(t, 0, .6)) * W * .8, y + fs * .7); c.stroke(); c.globalAlpha = 1;
    const n = Math.floor(seg(t, .2, .8) * s.length); txt(c, s.slice(0, n), x, y, { font:'mono', size: fs, col: P.ai, track: fs * .12, w: 500, a: a * (1 - out) });
  }, { use: 'Section/category labels, lower thirds, chapter cards.' });

  def('T05', 'Number — count to value', 'Data', 4, (c, t, W, H, P, o) => {
    const v = o.value == null ? 99.97 : o.value, dp = o.decimals == null ? 2 : o.decimals, suf = o.suffix == null ? '%' : o.suffix, lab = o.label || 'UPTIME / 30 DAYS';
    const k = ease.std(seg(t, .2, 1.8)), out = ease.in(seg(t, 3.4, 3.9)), fs = o.size || Math.min(W / 5.5, H / 3), x = W * .08, y = H/2 + fs * .32;
    txt(c, (v * k).toFixed(dp) + suf, x, y, { font:'mono', size: fs, w: 600, col: P.p, a: 1 - out, track: -fs * .03 });
    txt(c, lab, x, y - fs * 1.05, { font:'mono', size: Math.max(11, fs * .12), w: 500, col: P.ai, a: ease.std(seg(t, 0, .4)) * (1 - out), track: 2 });
    c.fillStyle = P.bs; c.globalAlpha = 1 - out; c.fillRect(x, y + fs * .3, W * .84, 1); c.fillStyle = P.p; c.fillRect(x, y + fs * .3 - 1, W * .84 * k, 3); c.globalAlpha = 1;
  }, { use: 'Evidence numbers only. Always pair with a source or label.' });

  /* ---------- LINES / SYSTEM ---------- */
  def('S01', 'Signal line — draw & flow', 'Line', 4, (c, t, W, H, P) => {
    const pts = [[W*.1, H*.7], [W*.34, H*.7], [W*.34, H*.3], [W*.66, H*.3], [W*.66, H*.55], [W*.9, H*.55]], out = ease.std(seg(t, 3.4, 3.95));
    polyDraw(c, pts, 1, P.bs, 1.5, 1 - out); polyDraw(c, pts, ease.inOut(seg(t, .2, 1.6)), P.p, 2, 1 - out);
    if (t > 1.6 && t < 3.6) for (let k = 0; k < 3; k++) { const q = polyAt(pts, fr((t - 1.6) / 1.4 + k / 3)); sq(c, q[0], q[1], 7, P.a, 1 - out); }
    [pts[0], pts[pts.length-1]].forEach((q, i) => { c.globalAlpha = 1 - out; c.fillStyle = i ? P.p : P.bg; c.fillRect(q[0]-8, q[1]-8, 16, 16); c.strokeStyle = P.p; c.lineWidth = 1.5; c.strokeRect(q[0]-8, q[1]-8, 16, 16); c.globalAlpha = 1; });
  }, { use: 'Connecting two ideas, process arrows, diagram builds.' });

  def('S02', 'Process — six stations', 'System', 6, (c, t, W, H, P, o) => {
    const S = o.steps || ['Understand', 'Identify', 'Design', 'Build', 'Deploy', 'Measure'], n = S.length, y = H * .52, x0 = W * .1, x1 = W * .9, dx = (x1 - x0) / (n - 1), out = ease.std(seg(t, 5.3, 5.9));
    c.strokeStyle = P.bs; c.lineWidth = 1.5; c.globalAlpha = 1 - out; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.globalAlpha = 1;
    const p = ease.inOut(seg(t, .3, 4.3)); c.strokeStyle = P.p; c.lineWidth = 3; c.globalAlpha = 1 - out; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + (x1 - x0) * p, y); c.stroke(); c.globalAlpha = 1;
    const fs = Math.max(11, Math.min(W / 50, 20));
    S.forEach((s, i) => { const x = x0 + i * dx, on = p * (n - 1) >= i - .01, cur = on && p * (n - 1) < i + 1 - .01; c.globalAlpha = 1 - out;
      c.fillStyle = cur ? P.a : on ? P.p : P.bg; c.fillRect(x - 8, y - 8, 16, 16); c.strokeStyle = cur ? P.a : on ? P.p : P.bs; c.lineWidth = 1.5; c.strokeRect(x - 8, y - 8, 16, 16); c.globalAlpha = 1;
      txt(c, String(i + 1).padStart(2, '0'), x, y - 22, { font:'mono', size: fs * .7, col: cur ? P.ai : P.mut, align:'center', w: 500, a: 1 - out });
      txt(c, s, x, y + 36, { size: fs, col: on ? P.fg : P.mut, align:'center', w: 600, a: 1 - out }); });
    sq(c, x0 + (x1 - x0) * p, y, 10, P.a, (1 - out) * (p < 1 ? 1 : 0));
  }, { use: 'Approach / methodology. Pass opts.steps to change stations.' });

  /* ---------- TRANSITIONS ---------- */
  def('X01', 'Transition — grid wipe', 'Transition', 1.4, (c, t, W, H, P, o) => {
    const g = Math.min(W, H) / 10, cols = Math.ceil(W / g), rows = Math.ceil(H / g);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const d = (i / cols + j / rows) / 2 * .5; const a = ease.std(cl((t - d) / .4)), b = ease.std(cl((t - .7 - d) / .4)); const k = a - b; if (k <= 0) continue;
      const s = g * k; c.fillStyle = (i + j) % 7 === 0 ? P.a : P.pd; c.fillRect(i*g + (g - s)/2, j*g + (g - s)/2, s + .5, s + .5); }
  }, { use: 'Scene change between two ideas. Cut on the fully covered frame (0.7s).' });

  def('X02', 'Transition — signal cut', 'Transition', 1.2, (c, t, W, H, P) => {
    const a = ease.inOut(seg(t, 0, .55)), b = ease.inOut(seg(t, .6, 1.15)); c.fillStyle = P.pd; c.fillRect(W * b, 0, W * (a - b), H);
    c.fillStyle = P.a; if (a < 1) c.fillRect(W * a - 2, 0, 2, H); if (b > 0 && b < 1) c.fillRect(W * b, 0, 2, H);
  }, { use: 'Fast cut for short-form. Brass leading edge; cut at 0.58s.' });

  def('X03', 'Transition — boundary zoom', 'Transition', 1.4, (c, t, W, H, P) => {
    const k = ease.inOut(seg(t, 0, .7)), b = ease.inOut(seg(t, .7, 1.4)), D = Math.hypot(W, H) * 1.1;
    const s = lerp(Math.min(W, H) * .2, D, k); c.fillStyle = P.pd; c.globalAlpha = 1 - b; rrect(c, W/2 - s/2, H/2 - s/2, s, s, s * .09); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = P.a; c.lineWidth = 2; c.globalAlpha = (1 - k) * .9; rrect(c, W/2 - s/2, H/2 - s/2, s, s, s * .09); c.stroke(); c.globalAlpha = 1;
  }, { use: 'Into/out of a "private" or "inside the system" moment.' });

  /* ---------- CTA ---------- */
  def('C01', 'CTA — build & settle', 'CTA', 3.5, (c, t, W, H, P, o) => {
    const label = o.text || 'Start a conversation', fs = o.size || Math.min(W / 24, 30); c.save(); c.font = `600 ${fs}px ${F.sans}`; const tw = c.measureText(label).width; c.restore();
    const bw = tw + fs * 3.2, bh = fs * 2.3, x = W/2 - bw/2, y = H/2 - bh/2, out = ease.in(seg(t, 3.1, 3.5)), d = ease.inOut(seg(t, .1, .8)), f = ease.std(seg(t, .7, 1.1));
    c.globalAlpha = 1 - out; c.strokeStyle = P.p; c.lineWidth = 1.5; c.setLineDash([(bw + bh) * 2 * d, 9999]); c.strokeRect(x, y, bw, bh); c.setLineDash([]);
    const vir = P.bg === '#0E5A4A'; c.fillStyle = vir ? P.p : '#0E5A4A'; c.globalAlpha = f * (1 - out); c.fillRect(x, y, bw, bh); c.globalAlpha = 1;
    const onCol = vir ? P.onp : '#F2F7F4';
    txt(c, label, x + fs * 1.1, y + bh/2 + fs * .35, { size: fs, w: 600, col: onCol, a: ease.std(seg(t, .9, 1.3)) * (1 - out) });
    const ax = x + bw - fs * 1.4 + ease.std(seg(t, 1.1, 1.6)) * 4 + Math.max(0, Math.sin((t - 1.8) * 5)) * 3 * (t > 1.8 ? 1 : 0); txt(c, '→', ax, y + bh/2 + fs * .35, { font:'mono', size: fs, col: onCol, a: ease.std(seg(t, 1.1, 1.4)) * (1 - out) });
    sq(c, x + bw + 10, y, 8, P.a, (t > 1.4 ? .5 + .5 * Math.sin(t * 6) : 0) * (1 - out));
    txt(c, o.url || 'PRIVEXLABS.COM', W/2, y + bh + fs * 1.4, { font:'mono', size: Math.max(10, fs * .42), col: P.sec, align:'center', w: 500, track: 2, a: ease.std(seg(t, 1.3, 1.8)) * (1 - out) });
  }, { use: 'End of every motion ad. One action, one URL.' });

  function render(c, id, t, W, H, theme, opts) { const m = M[id]; if (!m) return; const P = typeof theme === 'object' ? theme : (PAL[theme] || PAL.dark); opts = opts || {};
    if (!opts.transparent) { c.fillStyle = opts.bg || P.bg; c.fillRect(0, 0, W, H); } else c.clearRect(0, 0, W, H);
    if (opts.grid) dotGrid(c, W, H, 24, P.bs, .5);
    m.draw(c, ((t % m.dur) + m.dur) % m.dur, W, H, P, opts); }

  const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(cv, id, o) { o = o || {}; const st = { id, theme: o.theme || 'dark', opts: o.opts || {}, speed: o.speed || 1, paused: !!o.paused, t: o.t || 0, last: null, raf: 0, dpr: 1 };
    const ctx = cv.getContext('2d');
    const fit = () => { st.dpr = Math.min(2, root.devicePixelRatio || 1); const r = cv.getBoundingClientRect(); cv.width = Math.max(1, Math.round(r.width * st.dpr)); cv.height = Math.max(1, Math.round(r.height * st.dpr)); draw(); };
    const draw = () => { const W = cv.width / st.dpr, H = cv.height / st.dpr; if (!W || !H) return; ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); render(ctx, st.id, st.t, W, H, st.theme, st.opts); };
    const vis = { on: true }; let io = null; if (root.IntersectionObserver) { io = new IntersectionObserver(es => { vis.on = es[0].isIntersecting; }); io.observe(cv); }
    const loop = ts => { st.raf = requestAnimationFrame(loop); if (st.last == null) st.last = ts; const dt = (ts - st.last) / 1000; st.last = ts; if (!vis.on) return;
      if (!st.paused && !(o.respectReducedMotion !== false && reduce())) st.t += dt * st.speed; else if (reduce() && !st.paused && st.t === 0) st.t = (M[st.id] || { dur: 1 }).dur * .55; draw(); };
    const ro = root.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(cv); fit(); st.raf = requestAnimationFrame(loop);
    return { set(k, v) { st[k] = v; if (k === 'id') st.t = 0; draw(); }, seek(t) { st.t = t; draw(); }, restart() { st.t = 0; }, get t() { return st.t; }, destroy() { cancelAnimationFrame(st.raf); ro && ro.disconnect(); io && io.disconnect(); } };
  }
  root.PXMotion = { PAL, FONTS: F, ease, modules: M, list: () => Object.values(M).map(m => ({ id: m.id, name: m.name, cat: m.cat, dur: m.dur, idea: m.idea, use: m.use })), render, mount, util: { cl, seg, lerp, hash, sq, polyDraw, polyAt, txt, rrect, regMarks, mark, dotGrid } };
})(typeof window !== 'undefined' ? window : globalThis);
