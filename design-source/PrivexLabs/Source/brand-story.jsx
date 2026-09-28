// PrivexLabs Brand Film 01 — "Inside" · problem → data → intelligence → system → capability → mark
// Pure function of authored time T (animations-v3). Formats: 16:9, 9:16, 1:1, 4:5.
(function () {
  const C = { bg:'#0C110F', el:'#141B17', fg:'#E9EDE8', sec:'#A9B4AD', mut:'#77837C', p:'#3FA98D', pd:'#0E5A4A', a:'#D8A945', bd:'#263029', bs:'#3A463F' };
  const FMT = { '16:9':[1920,1080], '9:16':[1080,1920], '1:1':[1080,1080], '4:5':[1080,1350] };
  const SANS = '"Archivo", system-ui, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, monospace';
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
  const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const fr = v => v - Math.floor(v);
  const E = window.Easing;
  const MOTION = { enter: E.easeOutQuart, move: E.easeInOutCubic, pop: E.easeOutBack };
  function polyAt(pts, u) { let L = 0; const ls = []; for (let i = 1; i < pts.length; i++) { const l = Math.abs(pts[i][0]-pts[i-1][0]) + Math.abs(pts[i][1]-pts[i-1][1]); ls.push(l); L += l; }
    let d = cl(u) * L; for (let i = 0; i < ls.length; i++) { if (d <= ls[i] || i === ls.length - 1) { const f = ls[i] ? Math.min(1, d / ls[i]) : 0; return [lerp(pts[i][0], pts[i+1][0], f), lerp(pts[i][1], pts[i+1][1], f)]; } d -= ls[i]; } return pts[0]; }
  const dPath = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');

  const N = 96, COLS = 12, ROWS = 8;
  const PATHS = [[[0,1],[3,1],[3,4],[7,4],[7,2],[11,2]], [[0,6],[2,6],[2,3],[5,3],[5,7],[9,7]], [[4,0],[4,2],[8,2],[8,6],[11,6]], [[1,0],[1,5],[6,5],[6,1],[10,1],[10,4]], [[11,7],[10,7],[10,5],[8,5]], [[3,7],[3,6],[6,6]]];
  const FRAGS = [[3,'INVOICE_0412.PDF'],[17,'EMAIL / SUPPORT'],[29,'CONTRACT v3'],[41,'TICKET #2281'],[55,'SENSOR LOG'],[68,'SALES_Q3.XLSX'],[80,'CALL NOTES'],[91,'POLICY.DOCX']];
  const LAYERS = ['DATA', 'MODEL', 'APPLICATION', 'WORKFLOW'], ENDS = ['OPERATIONS', 'CUSTOMERS', 'DECISIONS'];
  const CHAPTERS = [['Noise','01 / PROBLEM'],['Order','02 / DATA'],['Signal','03 / INTELLIGENCE'],['System','04 / SYSTEM'],['Capability','05 / CAPABILITY'],['Mark','06 / PRIVEXLABS']];
  const PTRACE = [[18,35],[18,13],[31.5,13],[31.5,24],[22,24]];

  function layout(W, H) {
    const land = W / H > 1.3, tall = H / W > 1.3; let V, HD;
    if (land) { V = { x: W*.45, y: H*.13, w: W*.49, h: H*.76 }; HD = { x: W*.065, y: H*.5, w: W*.34, fs: Math.round(H*.08), mid: true }; }
    else if (tall) { V = { x: W*.07, y: H*.37, w: W*.86, h: H*.5 }; HD = { x: W*.08, y: H*.14, w: W*.84, fs: Math.round(W*.088) }; }
    else { V = { x: W*.1, y: H*(H > W*1.1 ? .36 : .37), w: W*.8, h: H*(H > W*1.1 ? .54 : .55) }; HD = { x: W*.08, y: H*.1, w: W*.84, fs: Math.round(W*.068) }; }
    const cell = Math.min(V.w / 13, V.h / 9.5), gx0 = V.x + V.w/2 - 5.5*cell, gy0 = V.y + V.h/2 - 3.5*cell;
    const Sw = Math.min(V.w * .9, 13 * cell), sx0 = V.x + V.w/2 - Sw/2, stackH = V.h * .64, top = V.y + V.h * .06, gap = stackH * .06, lh = (stackH - 3*gap) / 4, pad = cell * .5;
    const box = { x: sx0 - pad, y: top - pad, w: Sw + 2*pad, h: stackH + 2*pad };
    const epY = V.y + V.h * .95, epW = Math.min(V.w * .27, 300), epH = Math.max(40, cell * .8), epX = [.2, .5, .8].map(f => sx0 + Sw * f);
    const ms = Math.min(W, H) * (tall ? .15 : .17), wfs = ms * .6, tw = wfs * 5.25, total = ms + ms * .28 + tw, mx0 = W/2 - total/2, my0 = H * (tall ? .42 : .4) - ms/2;
    return { W, H, land, tall, V, HD, cell, gx0, gy0, Sw, sx0, stackH, top, gap, lh, box, epY, epW, epH, epX, ms, wfs, mx0, my0 };
  }
  function gridPos(L, i) { return [L.gx0 + (i % COLS) * L.cell, L.gy0 + Math.floor(i / COLS) * L.cell]; }
  function layerPos(L, i) { const li = Math.floor(i / 24), q = i % 24, r = q >= 12 ? 1 : 0, col = q % 12, ly = L.top + li * (L.lh + L.gap);
    return [L.sx0 + L.Sw * (.1 + .82 * col / 11), ly + L.lh * (.52 + r * .27)]; }
  function tracePos(L, i) { const k = L.ms / 48, p = polyAt(PTRACE, i / (N - 1)); return [L.mx0 + p[0] * k, L.my0 + p[1] * k]; }
  function noisePos(L, i, T) { const V = L.V; return [V.x - V.w * .06 + V.w * 1.1 * hash(i * 3 + 1) + Math.sin(T * .55 + i) * 16, V.y + V.h * .04 + V.h * .92 * hash(i * 3 + 2) + Math.cos(T * .45 + i * 1.3) * 11]; }

  function accWords(text) { let acc = false; return String(text || '').split(/\s+/).filter(Boolean).map(w => { let a = acc; if (w.startsWith('*')) { a = true; acc = true; w = w.slice(1); } if (w.endsWith('*')) { w = w.slice(0, -1); acc = false; } return { w, a }; }); }
  function Headline({ T, L, items }) {
    return items.map((it, n) => {
      if (T < it.from - .01 || T > it.to + .01) return null;
      const aw = accWords(it.text), words = aw.map(x => x.w);
      return (
        <div key={n} style={{ position: 'absolute', left: L.HD.x, top: L.HD.y, width: L.HD.w, transform: L.HD.mid ? 'translateY(-50%)' : 'none', display: 'flex', flexWrap: 'wrap', columnGap: L.HD.fs * .24, fontFamily: SANS, fontWeight: 800, fontSize: L.HD.fs, lineHeight: 1.04, letterSpacing: '-0.04em', color: C.fg }}>
          {words.map((w, i) => { const a = MOTION.enter(seg(T, it.from + i * .06, it.from + i * .06 + .8)), o = E.easeInCubic(seg(T, it.to - .5 + i * .025, it.to - .1 + i * .025));
            return <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '.08em' }}><span style={{ display: 'inline-block', transform: `translateY(${((1 - a) * 110 + o * -110).toFixed(2)}%)`, color: aw[i].a ? C.p : C.fg }}>{w}</span></span>; })}
        </div>);
    });
  }

  function Piece({ format, copy }) {
    const { T, CUES, authoredTotal } = window.useComposition();
    const [W, H] = FMT[format] || FMT['16:9'];
    const L = React.useMemo(() => layout(W, H), [W, H]);
    const tot = authoredTotal || 34, fade = 1 - seg(T, tot - .7, tot);
    const cO = CUES.Order, cS = CUES.Signal, cY = CUES.System, cC = CUES.Capability, cM = CUES.Mark;
    const lit = React.useMemo(() => { const m = {}; PATHS.forEach((p, k) => { const pts = p.map(([c, r]) => [c, r]); let Ltot = 0; const ls = []; for (let i = 1; i < pts.length; i++) { const l = Math.abs(pts[i][0]-pts[i-1][0]) + Math.abs(pts[i][1]-pts[i-1][1]); ls.push(l); Ltot += l; }
      let acc = 0; for (let i = 1; i < pts.length; i++) { const [c0, r0] = pts[i-1], [c1, r1] = pts[i], n = ls[i-1]; for (let s = 0; s <= n; s++) { const c = Math.round(lerp(c0, c1, n ? s / n : 0)), r = Math.round(lerp(r0, r1, n ? s / n : 0)), id = r * COLS + c, f = (acc + s) / Ltot; m[id] = Math.min(m[id] ?? 9, k * .35 + f * 1.6); } acc += n; } }); return m; }, []);
    const pathPts = PATHS.map(p => p.map(([c, r]) => [L.gx0 + c * L.cell, L.gy0 + r * L.cell]));
    const sysOut = 1 - seg(T, cM, cM + .6);
    const pts = [];
    for (let i = 0; i < N; i++) {
      const dl = hash(i + 91) * .8, k0 = MOTION.enter(seg(T, hash(i + 5) * .6, hash(i + 5) * .6 + .6));
      const k1 = MOTION.move(seg(T, cO + .2 + dl, cO + 1.9 + dl)), k2 = MOTION.move(seg(T, cY + .3 + dl * .7, cY + 2.1 + dl * .7)), k3 = MOTION.move(seg(T, cM + .2 + dl * .5, cM + 1.6 + dl * .5));
      const a = noisePos(L, i, T), b = gridPos(L, i), c = layerPos(L, i), d = tracePos(L, i);
      let x = lerp(lerp(lerp(a[0], b[0], k1), c[0], k2), d[0], k3), y = lerp(lerp(lerp(a[1], b[1], k1), c[1], k2), d[1], k3);
      const gs = L.cell * .2, ls = Math.min(L.Sw * .82 / 11 * .42, L.lh * .17), ts = L.ms / 48 * 3;
      const nw = 6 + hash(i + 11) * 20, nh = 5 + hash(i + 13) * 12;
      let w = lerp(lerp(lerp(nw, gs, k1), ls, k2), ts, k3), h = lerp(lerp(lerp(nh, gs, k1), ls, k2), ts, k3);
      const lt = lit[i]; const on = lt != null && T > cS + .4 + lt && k2 < .5;
      let col = k1 < .5 ? C.mut : C.fg; if (on) col = C.p; if (k2 > .5) col = Math.floor(i / 24) === 3 ? C.p : C.fg;
      if (k2 > .5 && T > cC) { const wave = fr((T - cC) / 1.6 - Math.floor(i / 24) * .12 - (i % 12) * .01); if (wave < .08) col = C.a; }
      if (k3 > .5) col = C.p;
      const op = k0 * (k1 < .5 ? .75 : 1) * (1 - seg(T, cM + 1.9, cM + 2.5));
      pts.push(<rect key={i} x={(x - w/2).toFixed(1)} y={(y - h/2).toFixed(1)} width={w.toFixed(1)} height={h.toFixed(1)} fill={col} opacity={op.toFixed(3)} />);
    }
    const gridA = seg(T, cO + 1.6, cO + 2.4) * (1 - seg(T, cY + .2, cY + .9));
    const scanX = L.gx0 - L.cell * .5 + (L.cell * 12) * MOTION.move(seg(T, cO + 2.4, cO + 4.8));
    const scanA = seg(T, cO + 2.4, cO + 2.7) * (1 - seg(T, cO + 4.6, cO + 4.9));
    const pathA = 1 - seg(T, cY, cY + .7);
    const b0 = L.box, k = L.ms / 48, bm = MOTION.move(seg(T, cM + .1, cM + 1.5));
    const bx = lerp(b0.x, L.mx0 + 3.5 * k, bm), by = lerp(b0.y, L.my0 + 3.5 * k, bm), bw = lerp(b0.w, 41 * k, bm), bh = lerp(b0.h, 41 * k, bm), br = lerp(10, 9 * k, bm), bsw = lerp(2, 3 * k, bm);
    const bDraw = MOTION.move(seg(T, cY + 1.6, cY + 3.2));
    const layerA = i => MOTION.enter(seg(T, cY + 1.1 + i * .18, cY + 1.8 + i * .18)) * sysOut;
    const capA = seg(T, cC, cC + .6) * sysOut;
    const traceU = MOTION.move(seg(T, cM + 1.7, cM + 2.5)), nodeU = seg(T, cM + 2.4, cM + 2.9), nodeS = 6 * k * Math.max(0, MOTION.pop(nodeU));
    const wmA = MOTION.enter(seg(T, cM + 2.7, cM + 3.5)), tagA = MOTION.enter(seg(T, cM + 3.5, cM + 4.2)), urlA = MOTION.enter(seg(T, cM + 4.1, cM + 4.7));
    const chapter = CHAPTERS.reduce((acc, [n, l]) => (T >= CUES[n] ? l : acc), CHAPTERS[0][1]);
    const chIdx = CHAPTERS.findIndex(c => c[1] === chapter);
    const fsL = Math.round(Math.min(W, H) * .02) + 2, edge = Math.round(Math.min(W, H) * .055);
    const cam = 1 + .035 * (T / tot), ccx = L.V.x + L.V.w/2, ccy = L.V.y + L.V.h/2;
    const heads = [
      { from: .9, to: cO + .3, text: copy.h1 },
      { from: cO + 1.2, to: cS + .1, text: copy.h2 },
      { from: cS + .6, to: cY + .1, text: copy.h3 },
      { from: cY + .7, to: cC + .1, text: copy.h4 },
      { from: cC + .5, to: cM + .2, text: copy.h5 }
    ];
    const epAct = j => { const q = fr((T - cC - .8) / 1.6 - j * .22); return T > cC + .8 && q > .85 ? 1 : 0; };
    return (
      <div data-screen-label={'t=' + Math.floor(T) + 's'} style={{ position: 'absolute', inset: 0, background: C.bg, overflow: 'hidden', opacity: fade }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: Math.ceil(W / 48) }).map((_, i) => Array.from({ length: Math.ceil(H / 48) }).map((__, j) => (i + j) % 2 ? null : <rect key={i + '-' + j} x={i * 48 + 24} y={j * 48 + 24} width="1.2" height="1.2" fill={C.bs} opacity=".55" />))}
          {[[edge, edge], [W - edge, edge], [edge, H - edge], [W - edge, H - edge]].map(([x, y], i) => <path key={i} d={`M${x - 10} ${y}H${x + 10}M${x} ${y - 10}V${y + 10}`} stroke={C.bs} strokeWidth="1" />)}
          <g transform={`translate(${ccx} ${ccy}) scale(${cam.toFixed(4)}) translate(${-ccx} ${-ccy})`}>
            {gridA > 0 && <g opacity={gridA}>
              {Array.from({ length: COLS + 1 }).map((_, i) => <line key={'v' + i} x1={L.gx0 + (i - .5) * L.cell} y1={L.gy0 - .5 * L.cell} x2={L.gx0 + (i - .5) * L.cell} y2={L.gy0 + 7.5 * L.cell} stroke={C.bd} strokeWidth="1" />)}
              {Array.from({ length: ROWS + 1 }).map((_, j) => <line key={'h' + j} x1={L.gx0 - .5 * L.cell} y1={L.gy0 + (j - .5) * L.cell} x2={L.gx0 + 11.5 * L.cell} y2={L.gy0 + (j - .5) * L.cell} stroke={C.bd} strokeWidth="1" />)}
            </g>}
            {scanA > 0 && <rect x={scanX} y={L.gy0 - .5 * L.cell} width="2" height={L.cell * 8} fill={C.a} opacity={scanA} />}
            {pathA > 0 && pathPts.map((p, i) => { const u = MOTION.move(seg(T, cS + .4 + i * .35, cS + 2 + i * .35)); return u > 0 ? <path key={'p' + i} d={dPath(p)} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - u} fill="none" stroke={C.p} strokeWidth="2" opacity={pathA} /> : null; })}
            {pathA > 0 && T > cS + 2.2 && pathPts.map((p, i) => [0, .5].map(j => { const q = polyAt(p, fr((T - cS - 2.2) / 1.8 + j + i * .13)); return <rect key={'s' + i + j} x={q[0] - 5} y={q[1] - 5} width="10" height="10" fill={C.a} opacity={pathA} />; }))}
            {LAYERS.map((n, i) => { const a = layerA(i); if (a <= 0) return null; const ly = L.top + i * (L.lh + L.gap);
              return <g key={n} opacity={a}><rect x={L.sx0} y={ly + (1 - a) * 8} width={L.Sw} height={L.lh} fill={C.el} stroke={i === 3 ? C.p : C.bs} strokeWidth="1.5" />
                {i < 3 && <line x1={L.sx0 + L.Sw * .5} y1={ly + L.lh} x2={L.sx0 + L.Sw * .5} y2={ly + L.lh + L.gap} stroke={C.bs} strokeWidth="1.5" />}</g>; })}
            {T > cY + 1.5 && sysOut > 0 && <rect x={bx} y={by} width={bw} height={bh} rx={br} fill="none" stroke={C.p} strokeWidth={bsw} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - bDraw} />}
            {T >= cM + 1.4 && <rect x={bx} y={by} width={bw} height={bh} rx={br} fill="none" stroke={C.p} strokeWidth={bsw} />}
            {capA > 0 && L.epX.map((x, j) => { const y0 = L.box.y + L.box.h - L.cell * .5, y1 = L.epY - L.epH / 2, act = epAct(j);
              return <g key={'e' + j} opacity={capA}><line x1={x} y1={y0} x2={x} y2={y1} stroke={C.p} strokeWidth="1.5" />
                <rect x={x - 5} y={lerp(y0, y1, fr((T - cC - .8) / 1.6 - j * .22)) - 5} width="10" height="10" fill={C.a} opacity={T > cC + .8 ? 1 : 0} />
                <rect x={x - L.epW / 2} y={L.epY - L.epH / 2} width={L.epW} height={L.epH} fill={act ? C.pd : C.bg} stroke={C.p} strokeWidth="1.5" /></g>; })}
            {pts}
            {T > cM + 1.6 && <path d={dPath(PTRACE.map(([x, y]) => [L.mx0 + x * k, L.my0 + y * k]))} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - traceU} fill="none" stroke={C.p} strokeWidth={3 * k} />}
            {nodeS > 0 && <rect x={L.mx0 + 22 * k - nodeS / 2} y={L.my0 + 24 * k - nodeS / 2} width={nodeS} height={nodeS} fill={C.a} />}
          </g>
        </svg>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transform: `translate(${ccx}px, ${ccy}px) scale(${cam.toFixed(4)}) translate(${-ccx}px, ${-ccy}px)` }}>
          {(copy.frags ? copy.frags : FRAGS).map(([i, s]) => { const p = noisePos(L, i, T), a = seg(T, .4 + hash(i) * .8, 1 + hash(i) * .8) * (1 - seg(T, cO + .1, cO + .8)); return a > 0 ? <div key={s} style={{ position: 'absolute', left: p[0] + 16, top: p[1] - 22, font: `500 ${fsL}px ${MONO}`, letterSpacing: '.08em', color: C.sec, opacity: a, whiteSpace: 'nowrap' }}>{s}</div> : null; })}
          {LAYERS.map((n, i) => { const a = layerA(i); return a > 0 ? <div key={n} style={{ position: 'absolute', left: L.sx0 + 14, top: L.top + i * (L.lh + L.gap) + L.lh * .1, font: `500 ${Math.max(fsL, L.lh * .16)}px ${MONO}`, letterSpacing: '.1em', color: i === 3 ? C.p : C.sec, opacity: a }}>{'L0' + (i + 1) + ' / ' + n}</div> : null; })}
          {T > cY + 2 && sysOut > 0 && <div style={{ position: 'absolute', left: L.box.x, top: L.box.y - fsL * 2, font: `500 ${fsL}px ${MONO}`, letterSpacing: '.1em', color: C.a, opacity: seg(T, cY + 2.2, cY + 2.8) * sysOut }}>PRIVATE BOUNDARY</div>}
          {capA > 0 && <div style={{ position: 'absolute', left: L.box.x + L.box.w, top: L.box.y - fsL * 2, transform: 'translateX(-100%)', display: 'flex', alignItems: 'center', gap: 10, font: `500 ${fsL}px ${MONO}`, letterSpacing: '.1em', color: C.p, opacity: capA }}><span style={{ width: 9, height: 9, background: C.p, opacity: .5 + .5 * Math.sin(T * 6) }}></span>SYSTEM / ONLINE</div>}
          {capA > 0 && L.epX.map((x, j) => <div key={'el' + j} style={{ position: 'absolute', left: x, top: L.epY, transform: 'translate(-50%,-50%)', font: `500 ${fsL}px ${MONO}`, letterSpacing: '.1em', color: epAct(j) ? '#F2F7F4' : C.fg, opacity: capA, whiteSpace: 'nowrap' }}>{ENDS[j]}</div>)}
        </div>
        <Headline T={T} L={L} items={heads} />
        {wmA > 0 && <div style={{ position: 'absolute', left: L.mx0 + L.ms * 1.28, top: L.my0 + L.ms / 2, transform: 'translateY(-52%)', overflow: 'hidden', paddingRight: 8 }}>
          <div style={{ font: `800 ${L.wfs}px ${SANS}`, letterSpacing: '-0.02em', color: C.fg, transform: `translateX(${((1 - wmA) * -40).toFixed(1)}%)`, opacity: wmA, whiteSpace: 'nowrap', lineHeight: 1.1 }}>Privex<span style={{ color: C.p }}>Labs</span></div></div>}
        {tagA > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: L.my0 + L.ms * 1.55, textAlign: 'center', font: `700 ${Math.round(L.ms * (L.tall ? .3 : .26))}px ${SANS}`, letterSpacing: '-0.03em', color: C.fg, opacity: tagA, transform: `translateY(${((1 - tagA) * 12).toFixed(1)}px)`, padding: '0 6%', lineHeight: 1.15 }}>{accWords(copy.tagline).map((x, i) => <span key={i} style={{ color: x.a ? C.p : C.fg }}>{x.w + ' '}</span>)}</div>}
        {urlA > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: L.my0 + L.ms * (L.tall ? 2.6 : 2.15), textAlign: 'center', font: `500 ${fsL + 2}px ${MONO}`, letterSpacing: '.16em', color: C.a, opacity: urlA }}>{String(copy.url || '').toUpperCase()}</div>}
        <div style={{ position: 'absolute', left: edge + 24, right: edge + 24, top: edge - fsL * .6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, font: `500 ${fsL}px ${MONO}`, letterSpacing: '.12em', opacity: 1 - seg(T, cM + 2.4, cM + 3) }}>
          <span style={{ color: C.sec }}>PRIVEXLABS / FILM 01</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'flex', gap: 4 }}>{CHAPTERS.map((c, i) => <span key={i} style={{ width: fsL, height: 3, background: i <= chIdx ? C.p : C.bs }}></span>)}</span>
            <span style={{ color: C.a }}>{chapter}</span>
          </span>
        </div>
      </div>
    );
  }

  window.PXBrandStory = function PXBrandStory(props) {
    const f = FMT[props.format] ? props.format : '16:9', [W, H] = FMT[f];
    return (
      <window.CompositionStage width={W} height={H} bg={C.bg} scenes={window.OM_SCENES} playback={window.OM_PLAYBACK}>
        <Piece format={f} copy={{ h1: props.h1 || 'Your business is full of *data.*', h2: props.h2 || 'Most of it just sits there.', h3: props.h3 || 'Connected, it starts to *mean* something.', h4: props.h4 || 'Built into a system you *control.*', h5: props.h5 || 'Working inside your *business.*', tagline: props.tagline || 'Your data. Your AI. *Your infrastructure.*', url: props.url || 'privexlabs.com' }} />
      </window.CompositionStage>
    );
  };
})();
