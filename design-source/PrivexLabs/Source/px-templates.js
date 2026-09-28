/* PrivexLabs Template Studio renderer — px-templates.js
   Every template and campaign format is drawn on <canvas> from editable fields, so it can be previewed live
   and downloaded as PNG (still) or WebM (animated visual) in the browser. Requires px-motion.js.
   Wrap words in *asterisks* to highlight them in the accent colour. New line = line break. */
(function (root) {
  'use strict';
  const PX = root.PXMotion, F = PX.FONTS, U = PX.util;
  const pal = th => { const P = PX.PAL[th] || PX.PAL.dark; const v = th === 'viridian'; return Object.assign({}, P, { btn: v ? '#F2F7F4' : '#0E5A4A', btnFg: v ? '#0E5A4A' : '#F2F7F4', lab: P.ai, deep2: th === 'dark' ? '#070B09' : P.bg }); };
  function parse(text) { const out = []; let acc = false;
    String(text || '').split(/(\*|\n)/).forEach(tok => { if (tok === '*') { acc = !acc; return; } if (tok === '\n') { out.push({ br: true }); return; } tok.split(/ +/).forEach(w => { if (w) out.push({ w, acc }); }); }); return out; }
  function lay(c, text, size, o) { c.font = `${o.weight || 800} ${size}px ${F[o.font || 'sans']}`; if ('letterSpacing' in c) c.letterSpacing = ((o.track == null ? -.035 : o.track) * size) + 'px';
    const sp = c.measureText(' ').width, lines = [[]]; let lw = 0;
    parse(text).forEach(t => { if (t.br) { lines.push([]); lw = 0; return; } const ww = c.measureText(t.w).width; if (lw > 0 && lw + sp + ww > o.maxW) { lines.push([]); lw = 0; } const x = lw ? lw + sp : 0; lines[lines.length - 1].push({ ...t, x, ww }); lw = x + ww; });
    return lines; }
  function rich(c, text, x, y, o) { let size = o.size, lines;
    for (let k = 0; k < 40; k++) { lines = lay(c, text, size, o); if (!o.maxH || lines.length * size * (o.lh || 1.05) <= o.maxH) break; size *= .94; }
    const lh = size * (o.lh || 1.05), h = lines.length * lh;
    if (!o.dry) { c.textBaseline = 'alphabetic'; lines.forEach((L, i) => { const lw = L.length ? L[L.length - 1].x + L[L.length - 1].ww : 0, ox = o.align === 'center' ? x - lw / 2 : o.align === 'right' ? x - lw : x;
      L.forEach(t => { c.fillStyle = t.acc ? (o.acc || o.col) : o.col; c.fillText(t.w, ox + t.x, y + size * .8 + i * lh); }); }); }
    if ('letterSpacing' in c) c.letterSpacing = '0px'; return { h, size }; }
  const bottom = (c, text, x, yb, o) => { const m = rich(c, text, x, 0, { ...o, dry: true }); rich(c, text, x, yb - m.h, o); return m.h; };
  const lab = (c, s, x, y, size, col, align) => U.txt(c, String(s || '').toUpperCase(), x, y, { font: 'mono', size, col, align, track: size * .12, w: 500 });
  function word(c, x, y, h, P, mark, align) { c.save(); c.font = `800 ${h}px ${F.sans}`; if ('letterSpacing' in c) c.letterSpacing = (-h * .02) + 'px'; const w1 = c.measureText('Privex').width, w2 = c.measureText('Labs').width, ms = mark ? h * 1.3 : 0, gap = mark ? h * .4 : 0, tot = ms + gap + w1 + w2;
    let x0 = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x; if (mark) U.mark(c, x0 + ms / 2, y - h * .33, ms, P); x0 += ms + gap;
    c.textBaseline = 'alphabetic'; c.fillStyle = P.fg; c.fillText('Privex', x0, y); c.fillStyle = P.p; c.fillText('Labs', x0 + w1, y); c.restore(); return tot; }
  function vis(c, id, x, y, w, h, t, P) { const m = PX.modules[id]; if (!m) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); m.draw(c, ((t % m.dur) + m.dur) % m.dur, w, h, P, {}); c.restore(); c.globalAlpha = 1; }
  function btn(c, label, x, y, h, P, size, w) { c.save(); c.font = `700 ${size}px ${F.sans}`; const tw = c.measureText(label).width; c.restore(); const bw = w || tw + size * 3.4;
    c.fillStyle = P.btn; c.fillRect(x, y, bw, h); U.txt(c, label, x + size * 1.1, y + h / 2 + size * .36, { size, w: 700, col: P.btnFg, track: -size * .01 }); U.txt(c, '→', x + bw - size * 1.1, y + h / 2 + size * .36, { font: 'mono', size, col: P.btnFg, align: 'right' }); return bw; }
  const line = (c, x1, y1, x2, y2, col, w) => { c.strokeStyle = col; c.lineWidth = w || 1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const bg = (c, W, H, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);

  const T = {
    statistic: { name: 'Statistic', code: 'TPL-01', w: 1080, h: 1080, group: 'Templates', platform: 'Instagram · LinkedIn feed', vis: 'M11',
      fields: { label: '07 / Knowledge', id: 'PXC-2026-041', number: '5', headline: 'questions every business should answer before adopting AI.', body: 'Where AI creates value. How to use proprietary data. How to keep control. How to integrate. How to build capability.', footer: 'Read the five → privexlabs.com' },
      draw(c, f, P, t, v) { const W = 1080, H = 1080; bg(c, W, H, P.bg); c.fillStyle = '#0E5A4A'; c.fillRect(0, 0, W, 16); vis(c, v, 540, 190, 500, 420, t, P);
        lab(c, f.label, 96, 140, 20, P.lab); lab(c, f.id, 984, 140, 18, P.mut, 'right');
        const hb = bottom(c, f.body, 96, 880, { size: 26, weight: 400, lh: 1.45, maxW: 820, maxH: 120, col: P.sec, track: 0 });
        const hh = bottom(c, f.headline, 96, 880 - hb - 28, { size: 54, weight: 700, lh: 1.12, maxW: 860, maxH: 200, col: P.fg, acc: P.p, track: -.025 });
        U.txt(c, f.number, 88, 880 - hb - 28 - hh - 36, { font: 'mono', size: 260, w: 600, col: P.p, track: -10 });
        line(c, 96, 930, 984, 930, P.bd); word(c, 96, 1000, 32, P, true); lab(c, f.footer, 984, 996, 17, P.sec, 'right'); } },
    quote: { name: 'Quote / principle', code: 'TPL-02', w: 1080, h: 1350, group: 'Templates', platform: 'LinkedIn · Instagram portrait', vis: '',
      fields: { label: 'Principle / 01', id: 'PXC-2026-042', quote: 'AI should be used because it creates value, not because it is fashionable.', attribution: 'Solve the problem, not the trend.', footer: '01 of 06 principles' },
      draw(c, f, P) { const W = 1080, H = 1350; bg(c, W, H, P.deep2); U.regMarks(c, 63, 63, W - 126, H - 126, 11, P.bs);
        lab(c, f.label, 96, 140, 20, P.lab); lab(c, f.id, 984, 140, 18, P.mut, 'right');
        const m = rich(c, f.quote, 96, 0, { dry: true, font: 'serif', weight: 400, size: 84, lh: 1.1, maxW: 888, maxH: 620, track: -.015 }); const y0 = 690 - m.h / 2;
        c.fillStyle = P.a; c.fillRect(96, y0 - 64, 72, 8); rich(c, f.quote, 96, y0, { font: 'serif', weight: 400, size: 84, lh: 1.1, maxW: 888, maxH: 620, col: P.fg, acc: P.p, track: -.015 });
        lab(c, f.attribution, 96, y0 + m.h + 56, 20, P.sec); line(c, 96, 1210, 984, 1210, P.bd); word(c, 96, 1276, 32, P, true); lab(c, f.footer, 984, 1272, 17, P.sec, 'right'); } },
    steps: { name: 'Educational steps', code: 'TPL-03', w: 1080, h: 1350, group: 'Templates', platform: 'LinkedIn document · IG carousel', vis: '',
      fields: { label: '05 / Our approach', id: '02 / 08 →', headline: 'Problem first.\n*Technology second.*', steps: "Understand — We study the organization's processes, data, people and constraints.\nIdentify — We find problems where software, automation or AI produces real value.\nDesign — We choose the right approach: existing tools, an API, open-source or a custom model.\nBuild — We develop the solution and integrate it into existing systems.\nDeploy — Cloud, private cloud, on-premise, local or hybrid.\nMeasure — We check whether it actually improved the business.", footer: 'Swipe → step 01 in detail' },
      draw(c, f, P) { const W = 1080, H = 1350; bg(c, W, H, P.bg); lab(c, f.label, 96, 140, 20, P.lab); lab(c, f.id, 984, 140, 18, P.mut, 'right');
        const hh = rich(c, f.headline, 96, 190, { size: 92, lh: .98, maxW: 888, maxH: 200, col: P.fg, acc: P.p, track: -.045 }).h;
        const S = lines(f.steps), top = 190 + hh + 60, slot = (1180 - top) / Math.max(1, S.length);
        S.forEach((s, i) => { const [n, d] = s.split(/\s+[—–-]\s+/); const y = top + i * slot;
          c.strokeStyle = P.p; c.lineWidth = 2; c.fillStyle = i === 0 ? P.p : P.bg; c.fillRect(96, y, 24, 24); c.strokeRect(96, y, 24, 24);
          if (i < S.length - 1) line(c, 108, y + 24, 108, y + slot, P.bs, 2);
          lab(c, String(i + 1).padStart(2, '0'), 150, y + 22, 18, P.lab); U.txt(c, n || s, 200, y + 24, { size: 36, w: 700, col: P.fg, track: -.7 });
          if (d) rich(c, d, 150, y + 36, { size: 23, weight: 400, lh: 1.35, maxW: 820, maxH: slot - 50, col: P.sec, track: 0 }); });
        line(c, 96, 1210, 984, 1210, P.bd); word(c, 96, 1276, 30, P, false); lab(c, f.footer, 984, 1272, 17, P.sec, 'right'); } },
    service: { name: 'Service', code: 'TPL-04', w: 1080, h: 1080, group: 'Templates', platform: 'Feed · paid social', vis: 'M13',
      fields: { label: 'Service / Private & enterprise AI', headline: 'Use AI with your proprietary data. *Keep control of it.*', items: 'On-premise AI\nPrivate-cloud AI\nHybrid architectures\nInternal AI assistants', url: 'privexlabs.com/private-ai' },
      draw(c, f, P, t, v) { const W = 1080, H = 1080; bg(c, W, H, P.bg); vis(c, v, 0, 0, W, 520, t, P); line(c, 0, 520, W, 520, P.bd); lab(c, f.label, 80, 112, 20, P.lab);
        const hh = rich(c, f.headline, 80, 572, { size: 60, lh: 1.02, maxW: 920, maxH: 190, col: P.fg, acc: P.p, track: -.035 }).h;
        lines(f.items).slice(0, 6).forEach((s, i) => { const x = 80 + (i % 2) * 460, y = 572 + hh + 50 + Math.floor(i / 2) * 48; c.fillStyle = P.p; c.fillRect(x, y - 10, 10, 10); U.txt(c, s, x + 24, y, { size: 24, w: 400, col: P.fg }); });
        word(c, 80, 1000, 30, P, false); lab(c, f.url, 1000, 996, 17, P.lab, 'right'); } },
    story: { name: 'Story / Reel ad', code: 'TPL-05', w: 1080, h: 1920, group: 'Templates', platform: 'Stories · Reels · TikTok · Shorts', vis: 'M12', theme: 'viridian',
      fields: { label: 'Automation / 01', headline: 'Less manual.\n*More capable.*', body: 'We turn repetitive workflows into intelligent systems that run inside your business.', cta: 'Start a conversation' },
      draw(c, f, P, t, v) { const W = 1080, H = 1920; bg(c, W, H, P.bg); vis(c, v, 0, 640, W, 680, t, P); lab(c, f.label, 88, 300, 22, P.lab);
        rich(c, f.headline, 88, 330, { size: 124, lh: .92, maxW: 904, maxH: 320, col: P.fg, acc: P.p, track: -.05 });
        btn(c, f.cta, 88, 1436, 104, P, 36, 904); bottom(c, f.body, 88, 1396, { size: 34, weight: 400, lh: 1.35, maxW: 880, maxH: 140, col: P.sec, track: 0 }); } },
    announcement: { name: 'Announcement', code: 'TPL-06', w: 1600, h: 900, group: 'Templates', platform: 'X · LinkedIn · blog header', vis: 'M14',
      fields: { tag: 'New', label: 'AI training & education', headline: 'AI education for the people who will actually use it.', body: 'Programmes for business teams, technical teams and leadership.', details: 'Cohort: 01\nFormat: On-site or remote\nRegister: privexlabs.com/academy' },
      draw(c, f, P, t, v) { const W = 1600, H = 900; bg(c, W, H, P.bg); c.fillStyle = P.el; c.fillRect(980, 0, 620, H); line(c, 980, 0, 980, H, P.bd); vis(c, v, 980, 0, 620, H, t, P); word(c, 1020, 848, 30, P, false);
        c.save(); c.font = `500 18px ${F.mono}`; const tw = c.measureText(String(f.tag).toUpperCase()).width + 34; c.restore(); c.fillStyle = P.btn; c.fillRect(88, 92, tw, 40); lab(c, f.tag, 88 + tw / 2, 119, 18, P.btnFg, 'center'); lab(c, f.label, 88 + tw + 18, 119, 20, P.lab);
        const hh = rich(c, f.headline, 88, 168, { size: 84, lh: .98, maxW: 830, maxH: 340, col: P.fg, acc: P.p, track: -.045 }).h;
        rich(c, f.body, 88, 168 + hh + 28, { size: 28, weight: 400, lh: 1.45, maxW: 780, maxH: 90, col: P.sec, track: 0 });
        line(c, 88, 712, 892, 712, P.bd); let x = 88; lines(f.details).slice(0, 3).forEach((d, i, a) => { const [k, ...r] = d.split(':'); lab(c, k, x, 760, 16, P.mut); const val = r.join(':').trim(); U.txt(c, val, x, 804, { size: 26, w: 600, col: i === a.length - 1 ? P.p : P.fg }); c.font = `600 26px ${F.sans}`; x += Math.max(150, c.measureText(val).width + 48); }); } },
    casestudy: { name: 'Case study', code: 'TPL-07', w: 1200, h: 627, group: 'Templates', platform: 'LinkedIn link · display', vis: '',
      fields: { label: 'Case study / Logistics', number: '00%', headline: 'fewer hours spent on manual document processing.', quote: '“One sentence from the client, specific and measurable.”', attribution: 'Name, role — Organization', cta: 'Read the case →', note: 'Replace with measured outcome + source' },
      draw(c, f, P) { const W = 1200, H = 627; bg(c, W, H, P.deep2); lab(c, f.label, 64, 100, 18, P.lab); U.txt(c, f.number, 58, 270, { font: 'mono', size: 160, w: 600, col: P.p, track: -6 });
        rich(c, f.headline, 64, 300, { size: 30, weight: 600, lh: 1.2, maxW: 490, maxH: 150, col: P.fg, acc: P.p, track: -.015 }); lab(c, f.note, 64, 566, 13, P.mut);
        line(c, 624, 64, 624, 563, P.bd); const qh = rich(c, f.quote, 672, 70, { font: 'serif', weight: 400, size: 34, lh: 1.3, maxW: 464, maxH: 300, col: P.fg, acc: P.p, track: 0 }).h;
        lab(c, f.attribution, 672, 70 + qh + 36, 15, P.sec); word(c, 672, 566, 28, P, false); lab(c, f.cta, 1136, 562, 15, P.lab, 'right'); } },
    thumbnail: { name: 'Video thumbnail', code: 'TPL-08', w: 1280, h: 720, group: 'Templates', platform: 'YouTube', vis: 'M13',
      fields: { label: 'Explainer / 04:00', headline: 'Private AI, *explained.*' },
      draw(c, f, P, t, v) { const W = 1280, H = 720; bg(c, W, H, P.bg); vis(c, v, 560, 0, 720, 720, t, P); lab(c, f.label, 72, 110, 22, P.lab);
        bottom(c, f.headline, 72, 580, { size: 132, lh: .9, maxW: 640, maxH: 430, col: P.fg, acc: P.p, track: -.055 }); word(c, 72, 648, 30, P, false); } },
    cover: { name: 'Presentation / PDF cover', code: 'TPL-09', w: 1920, h: 1080, group: 'Templates', platform: 'Decks · proposals · reports', vis: 'M01',
      fields: { label: 'Proposal / PXP-2026-011', headline: 'AI opportunity assessment', body: 'Prepared for [Organization] · September 2026', footer: 'Confidential · v1.0 · privexlabs.com' },
      draw(c, f, P, t, v) { const W = 1920, H = 1080; bg(c, W, H, P.bg); line(c, 1120, 0, 1120, H, P.bd); vis(c, v, 1120, 0, 800, H, t, P); word(c, 104, 140, 40, P, true);
        line(c, 104, 900, 1016, 900, P.bd); lab(c, String(f.footer).split('·').map(s => s.trim()).join('     '), 104, 948, 18, P.mut);
        const hb = bottom(c, f.body, 104, 860, { size: 32, weight: 400, lh: 1.4, maxW: 900, maxH: 100, col: P.sec, track: 0 });
        const hh = bottom(c, f.headline, 104, 860 - hb - 28, { size: 120, lh: .94, maxW: 920, maxH: 380, col: P.fg, acc: P.p, track: -.05 }); lab(c, f.label, 104, 860 - hb - 28 - hh - 32, 22, P.lab); } },
    hero: { name: 'Campaign hero', code: 'CMP · HERO', w: 1920, h: 1080, group: 'Campaign formats', platform: 'Web · YouTube · presentation', vis: 'M11',
      fields: { label: '01 / Your data', headline: 'Your data\n*already knows.*', body: 'The intelligence you need is already in your data. We build the systems that put it to work.', cta: 'Find where AI creates value', url: 'privexlabs.com/assessment' },
      draw(c, f, P, t, v) { const W = 1920, H = 1080; bg(c, W, H, P.bg); line(c, 900, 0, 900, H, P.bd); vis(c, v, 900, 0, 1020, H, t, P); word(c, 1864, 1032, 34, P, false, 'right'); lab(c, f.label, 104, 150, 22, P.lab);
        const bw = btn(c, f.cta, 104, 896, 84, P, 30); lab(c, f.url, 104 + bw + 32, 946, 20, P.sec);
        const hb = bottom(c, f.body, 104, 856, { size: 34, weight: 400, lh: 1.4, maxW: 700, maxH: 150, col: P.sec, track: 0 });
        bottom(c, f.headline, 104, 856 - hb - 32, { size: 140, lh: .9, maxW: 740, maxH: 470, col: P.fg, acc: P.p, track: -.055 }); } },
    linkedin: { name: 'Campaign LinkedIn', code: 'CMP · LI', w: 1200, h: 627, group: 'Campaign formats', platform: 'LinkedIn sponsored / link', vis: 'M11',
      fields: { label: '01 / Your data', headline: 'Your data *already knows.*', cta: 'Find where AI creates value' },
      draw(c, f, P, t, v) { const W = 1200, H = 627; bg(c, W, H, P.bg); line(c, 720, 0, 720, H, P.bd); vis(c, v, 720, 0, 480, H, t, P); lab(c, f.label, 60, 96, 16, P.lab);
        bottom(c, f.headline, 60, 490, { size: 84, lh: .92, maxW: 610, maxH: 340, col: P.fg, acc: P.p, track: -.05 }); line(c, 60, 520, 660, 520, P.bd); word(c, 60, 574, 26, P, false); lab(c, f.cta + ' →', 660, 570, 15, P.lab, 'right'); } },
    square: { name: 'Campaign square', code: 'CMP · SQ', w: 1080, h: 1080, group: 'Campaign formats', platform: 'Feed · X', vis: 'M11',
      fields: { label: '01 / Your data', headline: 'Your data *already knows.*', url: 'privexlabs.com/assessment' },
      draw(c, f, P, t, v) { const W = 1080, H = 1080; bg(c, W, H, P.bg); vis(c, v, 0, 0, W, 560, t, P); line(c, 0, 560, W, 560, P.bd); lab(c, f.label, 80, 120, 20, P.lab);
        rich(c, f.headline, 80, 612, { size: 104, lh: .9, maxW: 920, maxH: 320, col: P.fg, acc: P.p, track: -.055 }); word(c, 80, 1008, 30, P, false); lab(c, f.url, 1000, 1004, 17, P.sec, 'right'); } },
    portrait: { name: 'Campaign portrait', code: 'CMP · PT', w: 1080, h: 1350, group: 'Campaign formats', platform: 'Instagram · LinkedIn', vis: 'M11',
      fields: { label: '01 / Your data', headline: 'Your data\n*already knows.*', body: 'The intelligence you need is already in your data. We build the systems that put it to work.', cta: 'Find where AI creates value' },
      draw(c, f, P, t, v) { const W = 1080, H = 1350; bg(c, W, H, P.bg); lab(c, f.label, 96, 130, 20, P.lab);
        const hh = rich(c, f.headline, 96, 166, { size: 120, lh: .9, maxW: 888, maxH: 300, col: P.fg, acc: P.p, track: -.055 }).h, vt = 166 + hh + 40;
        line(c, 0, vt, W, vt, P.bd); line(c, 0, 1060, W, 1060, P.bd); vis(c, v, 0, vt, W, 1060 - vt, t, P);
        rich(c, f.body, 96, 1092, { size: 32, weight: 400, lh: 1.4, maxW: 888, maxH: 96, col: P.sec, track: 0 }); word(c, 96, 1266, 30, P, false); lab(c, f.cta + ' →', 984, 1262, 17, P.lab, 'right'); } },
    endcard: { name: 'End card / CTA', code: 'CMP · END', w: 1080, h: 1080, group: 'Campaign formats', platform: 'Closes every motion cut', vis: '',
      fields: { headline: 'The intelligence is already in your data.', cta: 'Start a conversation', url: 'privexlabs.com' },
      draw(c, f, P) { const W = 1080, H = 1080; bg(c, W, H, P.bg); U.regMarks(c, 60, 60, 960, 960, 11, P.bs); word(c, 540, 400, 64, P, true, 'center');
        const hh = rich(c, f.headline, 540, 470, { size: 48, weight: 700, lh: 1.1, maxW: 860, maxH: 120, col: P.fg, acc: P.p, track: -.03, align: 'center' }).h;
        c.save(); c.font = `700 34px ${F.sans}`; const bw = c.measureText(f.cta).width + 34 * 3.4; c.restore(); btn(c, f.cta, 540 - bw / 2, 470 + hh + 60, 96, P, 34, bw); lab(c, f.url, 540, 470 + hh + 60 + 96 + 80, 22, P.lab, 'center'); } }
  };
  const both = (k, v) => k;
  Object.assign(T, {
    carousel: { name: 'Carousel cover', code: 'TPL-10', w: 1080, h: 1350, group: 'More social', platform: 'LinkedIn document · IG carousel', vis: 'M10',
      fields: { label: 'Guide / Private AI', headline: 'Five questions to answer *before* you adopt AI.', count: '01 / 08', cta: 'Swipe →' },
      draw(c, f, P, t, v) { const W = 1080, H = 1350; bg(c, W, H, P.bg); lab(c, f.label, 96, 140, 20, P.lab); lab(c, f.count, 984, 140, 18, P.mut, 'right');
        rich(c, f.headline, 96, 200, { size: 112, lh: .94, maxW: 888, maxH: 560, col: P.fg, acc: P.p, track: -.05 }); line(c, 0, 820, W, 820, P.bd); line(c, 0, 1170, W, 1170, P.bd); vis(c, v, 0, 820, W, 350, t, P);
        word(c, 96, 1266, 32, P, true); lab(c, f.cta, 984, 1262, 20, P.lab, 'right'); } },
    event: { name: 'Event / webinar', code: 'TPL-11', w: 1080, h: 1350, group: 'More social', platform: 'LinkedIn · Instagram · email', vis: 'M15',
      fields: { tag: 'Webinar', label: 'Knowledge series / 03', headline: 'Private AI for *regulated* industries', date: 'Thursday 15 October 2026', time: '14:00 WAT · 45 minutes · Online', speakers: 'Speaker Name — Role, PrivexLabs\nGuest Name — Role, Organization', cta: 'Register free', url: 'privexlabs.com/events' },
      draw(c, f, P, t, v) { const W = 1080, H = 1350; bg(c, W, H, P.bg); c.save(); c.font = `500 18px ${F.mono}`; const tw = c.measureText(String(f.tag).toUpperCase()).width + 34; c.restore(); c.fillStyle = P.btn; c.fillRect(96, 110, tw, 40); lab(c, f.tag, 96 + tw / 2, 137, 18, P.btnFg, 'center'); lab(c, f.label, 96 + tw + 18, 137, 18, P.lab);
        const hh = rich(c, f.headline, 96, 200, { size: 96, lh: .95, maxW: 888, maxH: 330, col: P.fg, acc: P.p, track: -.045 }).h; let y = 200 + hh + 56; line(c, 96, y, 984, y, P.bd);
        lab(c, 'Date', 96, y + 46, 16, P.mut); U.txt(c, f.date, 96, y + 88, { size: 32, w: 700, col: P.fg }); lab(c, 'Time', 96, y + 140, 16, P.mut); U.txt(c, f.time, 96, y + 180, { size: 28, w: 500, col: P.fg }); y += 220;
        lines(f.speakers).slice(0, 3).forEach((s, i) => { const [n, r] = s.split(/\s+[—–-]\s+/); c.fillStyle = P.p; c.fillRect(96, y + i * 64 - 14, 12, 12); U.txt(c, n, 124, y + i * 64, { size: 26, w: 700, col: P.fg }); if (r) U.txt(c, r, 124, y + i * 64 + 28, { size: 20, w: 400, col: P.sec }); });
        vis(c, v, 560, y - 30, 480, 200, t, P); const bw = btn(c, f.cta, 96, 1180, 84, P, 30); lab(c, f.url, 96 + bw + 28, 1230, 18, P.sec); } },
    hiring: { name: 'Hiring', code: 'TPL-12', w: 1080, h: 1080, group: 'More social', platform: 'LinkedIn · careers', vis: 'M15',
      fields: { label: "We're hiring", headline: 'Senior *machine learning* engineer', details: 'Location: Lagos · Hybrid\nTeam: AI Engine\nType: Full-time', body: 'Build private AI systems that run inside real businesses.', cta: 'Apply', url: 'privexlabs.com/careers' },
      draw(c, f, P, t, v) { const W = 1080, H = 1080; bg(c, W, H, P.bg); vis(c, v, 600, 90, 420, 330, t, P); lab(c, f.label, 96, 140, 22, P.lab);
        const hh = rich(c, f.headline, 96, 440, { size: 88, lh: .95, maxW: 888, maxH: 280, col: P.fg, acc: P.p, track: -.045 }).h; let y = 440 + hh + 40;
        lines(f.details).slice(0, 3).forEach((d, i) => { const [k, ...r] = d.split(':'); lab(c, k, 96 + i * 300, y + 18, 15, P.mut); U.txt(c, r.join(':').trim(), 96 + i * 300, y + 56, { size: 24, w: 600, col: P.fg }); });
        rich(c, f.body, 96, y + 96, { size: 26, weight: 400, lh: 1.4, maxW: 880, maxH: 80, col: P.sec, track: 0 }); const bw = btn(c, f.cta, 96, 930, 76, P, 28); lab(c, f.url, 96 + bw + 28, 976, 18, P.sec); } },
    testimonial: { name: 'Testimonial', code: 'TPL-13', w: 1080, h: 1080, group: 'More social', platform: 'LinkedIn · Instagram · web', vis: '',
      fields: { label: 'Client / Financial services', quote: 'One or two sentences from the client about the outcome, in their words.', name: 'Name Surname', role: 'Role, Organization', number: '00%', metric: 'Replace with measured outcome' },
      draw(c, f, P) { const W = 1080, H = 1080; bg(c, W, H, P.deep2); lab(c, f.label, 96, 140, 20, P.lab); U.txt(c, '“', 88, 330, { font: 'serif', size: 220, w: 400, col: P.a });
        const qh = rich(c, f.quote, 96, 300, { font: 'serif', weight: 400, size: 60, lh: 1.14, maxW: 888, maxH: 400, col: P.fg, acc: P.p, track: -.01 }).h;
        U.txt(c, f.name, 96, 300 + qh + 64, { size: 28, w: 700, col: P.fg }); lab(c, f.role, 96, 300 + qh + 100, 16, P.sec);
        line(c, 96, 880, 984, 880, P.bd); U.txt(c, f.number, 96, 990, { font: 'mono', size: 84, w: 600, col: P.p, track: -3 }); lab(c, f.metric, 984, 984, 15, P.mut, 'right'); } },
    beforeafter: { name: 'Before / after', code: 'TPL-14', w: 1080, h: 1350, group: 'More social', platform: 'LinkedIn · Instagram', vis: '',
      fields: { label: 'Automation / Invoice processing', headline: 'Same team. *Less manual.*', before: 'Invoices keyed in by hand\nChecks done in spreadsheets\nErrors found at month end', after: 'Documents read automatically\nExceptions routed to people\nIssues flagged the same day', footer: 'Map a workflow → privexlabs.com' },
      draw(c, f, P) { const W = 1080, H = 1350; bg(c, W, H, P.bg); lab(c, f.label, 96, 140, 20, P.lab); const hh = rich(c, f.headline, 96, 180, { size: 88, lh: .95, maxW: 888, maxH: 200, col: P.fg, acc: P.p, track: -.045 }).h;
        const box = (y, title, items, on) => { c.strokeStyle = on ? P.p : P.bs; c.lineWidth = on ? 2 : 1.5; c.strokeRect(96, y, 888, 330); lab(c, title, 128, y + 50, 18, on ? P.p : P.mut);
          lines(items).slice(0, 4).forEach((s, i) => { if (on) { c.fillStyle = P.p; c.fillRect(128, y + 100 + i * 64 - 14, 14, 14); } else { c.strokeStyle = P.mut; c.lineWidth = 1.5; c.strokeRect(128, y + 100 + i * 64 - 14, 14, 14); } U.txt(c, s, 164, y + 100 + i * 64, { size: 28, w: on ? 600 : 400, col: on ? P.fg : P.sec }); }); };
        const y0 = 180 + hh + 50; box(y0, 'Before', f.before, false); U.txt(c, '↓', 540, y0 + 390, { font: 'mono', size: 40, col: P.a, align: 'center' }); box(y0 + 420, 'After', f.after, true);
        word(c, 96, 1276, 30, P, false); lab(c, f.footer, 984, 1272, 17, P.sec, 'right'); } },
    mythfact: { name: 'Myth / fact', code: 'TPL-15', w: 1080, h: 1080, group: 'More social', platform: 'LinkedIn · Instagram · X', vis: '',
      fields: { label: 'Knowledge / Myth vs fact', myth: 'Every AI project needs a custom model.', fact: 'Most problems are solved with existing models, used well, on your own data.', footer: 'Build when building makes sense.' },
      draw(c, f, P) { const W = 1080, H = 1080; bg(c, W, H, P.bg); lab(c, f.label, 96, 140, 20, P.lab); lab(c, 'Myth', 96, 250, 18, P.mut);
        rich(c, f.myth, 96, 280, { size: 50, weight: 600, lh: 1.1, maxW: 888, maxH: 170, col: P.sec, track: -.02 }); line(c, 96, 500, 984, 500, P.bd); c.fillStyle = P.p; c.fillRect(96, 548, 14, 14); lab(c, 'Fact', 124, 562, 18, P.p);
        rich(c, f.fact, 96, 600, { size: 60, lh: 1.05, maxW: 888, maxH: 260, col: P.fg, acc: P.p, track: -.03 }); word(c, 96, 1000, 30, P, true); lab(c, f.footer, 984, 996, 16, P.sec, 'right'); } },
    storytip: { name: 'Story tip / quote', code: 'TPL-16', w: 1080, h: 1920, group: 'Stories', platform: 'Stories · Reels cover · TikTok', vis: 'M17',
      fields: { label: 'Tip / 04', headline: 'Ask where your data *already* lives before you ask which model to use.', body: 'Most value comes from what you already own.', footer: 'More tips → @privexlabs' },
      draw(c, f, P, t, v) { const W = 1080, H = 1920; bg(c, W, H, P.bg); for (let i = 0; i < 6; i++) { c.fillStyle = i < 4 ? P.p : P.bs; c.fillRect(88 + i * 154, 290, 140, 4); } lab(c, f.label, 88, 370, 22, P.lab);
        const hh = rich(c, f.headline, 88, 410, { size: 92, lh: .98, maxW: 904, maxH: 520, col: P.fg, acc: P.p, track: -.04 }).h; vis(c, v, 0, 410 + hh + 40, W, 520, t, P);
        bottom(c, f.body, 88, 1460, { size: 36, weight: 400, lh: 1.35, maxW: 880, maxH: 150, col: P.sec, track: 0 }); word(c, 88, 1530, 32, P, true); lab(c, f.footer, 992, 1526, 18, P.sec, 'right'); } },
    og: { name: 'Blog / link preview', code: 'WEB-01', w: 1200, h: 630, group: 'Banners & headers', platform: 'Blog · Open Graph · newsletter', vis: 'M17',
      fields: { label: 'Article / Engineering', headline: 'How we evaluate models *before* we deploy them', meta: 'PrivexLabs Research · 6 min read' },
      draw(c, f, P, t, v) { const W = 1200, H = 630; bg(c, W, H, P.bg); line(c, 760, 0, 760, H, P.bd); vis(c, v, 760, 0, 440, H, t, P); lab(c, f.label, 64, 96, 16, P.lab);
        bottom(c, f.headline, 64, 480, { size: 72, lh: .98, maxW: 640, maxH: 340, col: P.fg, acc: P.p, track: -.04 }); line(c, 64, 520, 700, 520, P.bd); word(c, 64, 574, 26, P, true); lab(c, f.meta, 700, 570, 14, P.sec, 'right'); } },
    libanner: { name: 'LinkedIn banner', code: 'WEB-02', w: 1584, h: 396, group: 'Banners & headers', platform: 'LinkedIn profile / page cover', vis: 'M01',
      fields: { headline: 'Private AI, built on *your data.*', tagline: 'AI engineering · Private AI · Infrastructure · Training' },
      draw(c, f, P, t, v) { const W = 1584, H = 396; bg(c, W, H, P.bg); vis(c, v, 980, 0, 604, H, t, P); line(c, 980, 0, 980, H, P.bd);
        rich(c, f.headline, 480, 110, { size: 64, lh: .98, maxW: 460, maxH: 150, col: P.fg, acc: P.p, track: -.04 }); lab(c, f.tagline, 480, 318, 14, P.sec); lab(c, 'Avatar zone', 40, 370, 11, P.bs); } },
    xheader: { name: 'X header', code: 'WEB-03', w: 1500, h: 500, group: 'Banners & headers', platform: 'X profile header', vis: 'M10',
      fields: { headline: 'Your data. Your AI. *Your infrastructure.*', url: 'privexlabs.com' },
      draw(c, f, P, t, v) { const W = 1500, H = 500; bg(c, W, H, P.bg); vis(c, v, 900, 0, 600, H, t, P); line(c, 900, 0, 900, H, P.bd);
        rich(c, f.headline, 460, 120, { size: 64, lh: .98, maxW: 420, maxH: 230, col: P.fg, acc: P.p, track: -.04 }); lab(c, f.url, 460, 420, 16, P.lab); } },
    ytbanner: { name: 'YouTube channel art', code: 'WEB-04', w: 2560, h: 1440, group: 'Banners & headers', platform: 'YouTube (safe area 1546×423 centred)', vis: 'M01',
      fields: { headline: 'Private AI, built on *your data.*', tagline: 'Explainers · Research · Engineering', url: 'privexlabs.com' },
      draw(c, f, P, t, v) { const W = 2560, H = 1440; bg(c, W, H, P.bg); vis(c, v, 0, 0, W, H, t, P); c.fillStyle = P.bg; c.fillRect(507, 508, 1546, 424); c.strokeStyle = P.bd; c.lineWidth = 1; c.strokeRect(507, 508, 1546, 424);
        word(c, 567, 600, 40, P, true); rich(c, f.headline, 567, 640, { size: 100, lh: .96, maxW: 1420, maxH: 200, col: P.fg, acc: P.p, track: -.045 }); lab(c, f.tagline, 567, 890, 20, P.sec); lab(c, f.url, 1993, 890, 20, P.lab, 'right'); } },
    emailheader: { name: 'Newsletter header', code: 'WEB-05', w: 1200, h: 400, group: 'Banners & headers', platform: 'Email · newsletter', vis: 'M14',
      fields: { label: 'The PrivexLabs brief / Issue 07', headline: 'What changed in *private AI* this month' },
      draw(c, f, P, t, v) { const W = 1200, H = 400; bg(c, W, H, P.bg); vis(c, v, 800, 0, 400, H, t, P); line(c, 800, 0, 800, H, P.bd); word(c, 64, 90, 26, P, true); lab(c, f.label, 64, 170, 15, P.lab);
        bottom(c, f.headline, 64, 350, { size: 56, lh: .98, maxW: 680, maxH: 150, col: P.fg, acc: P.p, track: -.035 }); } },
    admrec: { name: 'Display ad 300×250', code: 'AD-01', w: 300, h: 250, group: 'Display ads', platform: 'Google Display · programmatic', vis: '',
      fields: { headline: 'AI that *stays inside.*', cta: 'Learn more' },
      draw(c, f, P) { const W = 300, H = 250; bg(c, W, H, P.bg); c.strokeStyle = P.bd; c.strokeRect(.5, .5, W - 1, H - 1); word(c, 20, 38, 15, P, true); rich(c, f.headline, 20, 64, { size: 36, lh: .95, maxW: 260, maxH: 110, col: P.fg, acc: P.p, track: -.04 }); btn(c, f.cta, 20, 192, 38, P, 14); } },
    adleader: { name: 'Display ad 728×90', code: 'AD-02', w: 728, h: 90, group: 'Display ads', platform: 'Leaderboard', vis: '',
      fields: { headline: 'Private AI on *your* infrastructure.', cta: 'Learn more' },
      draw(c, f, P) { const W = 728, H = 90; bg(c, W, H, P.bg); c.strokeStyle = P.bd; c.strokeRect(.5, .5, W - 1, H - 1); word(c, 18, 52, 17, P, true); line(c, 176, 18, 176, 72, P.bd);
        rich(c, f.headline, 196, 28, { size: 26, lh: 1, maxW: 360, maxH: 40, col: P.fg, acc: P.p, track: -.03 }); c.save(); c.font = `700 14px ${F.sans}`; const bw = c.measureText(f.cta).width + 14 * 3.4; c.restore(); btn(c, f.cta, W - 18 - bw, 26, 38, P, 14, bw); } },
    adhalf: { name: 'Display ad 300×600', code: 'AD-03', w: 300, h: 600, group: 'Display ads', platform: 'Half page', vis: 'M13',
      fields: { label: 'Private AI', headline: 'AI that *stays inside.*', cta: 'Learn more' },
      draw(c, f, P, t, v) { const W = 300, H = 600; bg(c, W, H, P.bg); c.strokeStyle = P.bd; c.strokeRect(.5, .5, W - 1, H - 1); lab(c, f.label, 20, 40, 11, P.lab); rich(c, f.headline, 20, 60, { size: 44, lh: .95, maxW: 260, maxH: 140, col: P.fg, acc: P.p, track: -.045 });
        vis(c, v, 0, 220, W, 250, t, P); word(c, 20, 506, 16, P, true); btn(c, f.cta, 20, 530, 44, P, 15, 260); } },
    slide: { name: 'Content slide', code: 'PRS-01', w: 1920, h: 1080, group: 'Presentation', platform: 'Decks · proposals', vis: 'M14',
      fields: { label: '03 / Approach', headline: 'We start with the problem, *not the technology.*', items: 'Understand the process, data and people\nIdentify where AI creates measurable value\nChoose the simplest approach that works\nDeploy where your data already lives', footer: 'PrivexLabs · Confidential', page: '07' },
      draw(c, f, P, t, v) { const W = 1920, H = 1080; bg(c, W, H, P.bg); line(c, 1200, 0, 1200, H, P.bd); vis(c, v, 1200, 0, 720, H, t, P); lab(c, f.label, 104, 130, 20, P.lab);
        const hh = rich(c, f.headline, 104, 170, { size: 72, lh: 1, maxW: 1000, maxH: 240, col: P.fg, acc: P.p, track: -.035 }).h;
        lines(f.items).slice(0, 6).forEach((s, i) => { const y = 170 + hh + 90 + i * 84; c.fillStyle = P.p; c.fillRect(104, y - 16, 14, 14); lab(c, String(i + 1).padStart(2, '0'), 140, y, 16, P.mut); rich(c, s, 196, y - 30, { size: 34, weight: 500, lh: 1.2, maxW: 900, maxH: 80, col: P.fg, acc: P.p, track: -.01 }); });
        line(c, 104, 990, 1096, 990, P.bd); word(c, 104, 1036, 22, P, false); lab(c, f.footer + '   ' + f.page, 1096, 1034, 14, P.mut, 'right'); } },
    section: { name: 'Section divider slide', code: 'PRS-02', w: 1920, h: 1080, group: 'Presentation', platform: 'Decks · reports', vis: 'M01',
      fields: { number: '02', headline: 'Private AI *infrastructure*', body: 'Where models run, how data stays inside, and what it takes to operate.' },
      draw(c, f, P, t, v) { const W = 1920, H = 1080; bg(c, W, H, P.deep2); vis(c, v, 1100, 0, 820, H, t, P); U.txt(c, f.number, 96, 420, { font: 'mono', size: 300, w: 600, col: P.p, track: -12 });
        const hh = rich(c, f.headline, 104, 480, { size: 120, lh: .94, maxW: 980, maxH: 260, col: P.fg, acc: P.p, track: -.05 }).h; rich(c, f.body, 104, 480 + hh + 36, { size: 32, weight: 400, lh: 1.4, maxW: 900, maxH: 100, col: P.sec, track: 0 }); word(c, 104, 1000, 24, P, true); } }
  });
  const CAMPAIGNS = {
    'CMP-01 Already inside': { theme: 'dark', vis: 'M11', f: { label: '01 / Your data', headline: 'Your data\n*already knows.*', body: 'The intelligence you need is already in your data. We build the systems that put it to work.', cta: 'Find where AI creates value', url: 'privexlabs.com/assessment', remember: 'The intelligence is already in your data.' } },
    'CMP-02 Inside the boundary': { theme: 'light', vis: 'M13', f: { label: '02 / Private AI', headline: 'AI that\n*stays inside.*', body: 'Private AI deployed on your infrastructure — on-premise, private cloud or hybrid.', cta: 'Talk private AI', url: 'privexlabs.com/private-ai', remember: 'Use AI without giving your data away.' } },
    'CMP-03 Less manual': { theme: 'viridian', vis: 'M12', f: { label: '03 / Automation', headline: 'Less manual.\n*More capable.*', body: 'We turn repetitive workflows into intelligent systems that run inside your business.', cta: 'Map a workflow', url: 'privexlabs.com/automation', remember: 'Repetitive work should run itself.' } }
  };
  function applyCampaign(id, name) { const cp = CAMPAIGNS[name], t = T[id]; if (!cp || !t) return null; const f = { ...t.fields };
    Object.keys(f).forEach(k => { if (k === 'headline' && id === 'endcard') f.headline = cp.f.remember; else if (cp.f[k] != null) f[k] = (id === 'linkedin' || id === 'square') && k === 'headline' ? cp.f.headline.replace('\n', ' ') : cp.f[k]; });
    return { fields: f, theme: cp.theme, vis: t.vis ? cp.vis : '' }; }
  function draw(c, id, fields, theme, t, visId) { const tp = T[id]; if (!tp) return; const P = pal(theme); c.save(); c.globalAlpha = 1; tp.draw(c, { ...tp.fields, ...fields }, P, t || 0, visId == null ? tp.vis : visId); c.restore(); }
  root.PXTemplates = { T, CAMPAIGNS, draw, applyCampaign, pal };
})(typeof window !== 'undefined' ? window : globalThis);
