// Launcher v2: artes do Instagram (feed 1080x1350, story 1080x1920) a partir de posts/*.json
// Visual: blocos arredondados (bento), mockups de celular, ícones, formas orgânicas e fundos alternados.
// Texto: [[trecho]] = cor de destaque; **trecho** = negrito; ==trecho== = marca-texto verde.
import satori from 'satori';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const root = path.dirname(new URL(import.meta.url).pathname);
const font = f => fs.readFileSync(path.join(root, 'node_modules/@fontsource', f));
const fonts = [
  { name: 'SO', weight: 600, style: 'normal', data: font('sora/files/sora-latin-600-normal.woff') },
  { name: 'SO', weight: 700, style: 'normal', data: font('sora/files/sora-latin-700-normal.woff') },
  { name: 'SO', weight: 800, style: 'normal', data: font('sora/files/sora-latin-800-normal.woff') },
  { name: 'IN', weight: 400, style: 'normal', data: font('inter/files/inter-latin-400-normal.woff') },
  { name: 'IN', weight: 600, style: 'normal', data: font('inter/files/inter-latin-600-normal.woff') },
  { name: 'IN', weight: 700, style: 'normal', data: font('inter/files/inter-latin-700-normal.woff') },
];

const NEON = '#01FB80', DEEP = '#0B3D26', BLACK = '#04140B';
const THEMES = {
  dark: { bg: '#06140D', ink: '#F2F7F4', mut: '#9DB3A7', card: '#0F2A1C', cardInk: '#F2F7F4', alt: NEON, altInk: BLACK, acc: NEON, blob: '#0E3322', line: 'rgba(1,251,128,0.06)' },
  light: { bg: '#EEF5EA', ink: '#0A1F14', mut: '#4F6658', card: '#FFFFFF', cardInk: '#0A1F14', alt: DEEP, altInk: '#FFFFFF', acc: '#00A85A', blob: '#CDEFD9', line: 'rgba(11,61,38,0.06)' },
};

const h = (type, style, ...children) => ({ type, props: { style: { display: 'flex', ...style }, children: children.flat(9).filter(c => c !== null && c !== undefined && c !== false && c !== '') } });
const svg = (w, hh, vb, ...kids) => ({ type: 'svg', props: { width: w, height: hh, viewBox: vb, children: kids.flat() } });
const el = (type, props) => ({ type, props });

// ---------- texto rico ----------
function rich(str, t, base) {
  const parts = String(str).split(/(\[\[.*?\]\]|\*\*.*?\*\*|==.*?==)/g).filter(Boolean);
  const out = [];
  for (const p of parts) {
    let style = { color: base || t.ink }, txt = p, mark = false;
    if (p.startsWith('[[')) { style = { color: t.acc }; txt = p.slice(2, -2); }
    else if (p.startsWith('**')) { style = { color: base || t.ink, fontWeight: 700 }; txt = p.slice(2, -2); }
    else if (p.startsWith('==')) { mark = true; txt = p.slice(2, -2); }
    if (mark) { out.push({ type: 'span', props: { style: { backgroundColor: NEON, color: BLACK, padding: '0 14px', borderRadius: 14, marginRight: '0.24em', whiteSpace: 'nowrap' }, children: txt } }); continue; }
    for (const w of txt.split(/\s+/)) if (w) out.push({ type: 'span', props: { style: { ...style, marginRight: '0.24em' }, children: w } });
  }
  return out;
}
const para = (str, t, style, base) => h('div', { flexWrap: 'wrap', ...style }, rich(str, t, base));

// ---------- ícones (traço, grade 24) ----------
const ICONS = {
  site: 'M3 5h18v12H3zM3 9h18M8 21h8M12 17v4',
  loja: 'M3 4h2l2.4 11h11L21 7H6.5M9 20.5a1 1 0 1 0 0-.01M17 20.5a1 1 0 1 0 0-.01',
  ia: 'M12 3v3M7 9h10a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3zM9 13.5v1M15 13.5v1',
  google: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  chat: 'M4 5h16v11H9l-5 4zM8 10h8M8 13h5',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  star: 'M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.8z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  check: 'M4 12.5l5 5L20 6.5',
  rocket: 'M5 15c-1.5 1.5-2 4-2 6 2 0 4.5-.5 6-2M9 13l2 2M14.5 4.5C17 3.5 20 3.5 20 3.5s0 3-1 5.5c-1.4 3.4-5 6.5-7.5 8L7 12.5c1.5-2.5 4.6-6.1 7.5-8zM15 10a1.5 1.5 0 1 0 0-.01',
  alerta: 'M12 3l10 18H2zM12 10v5M12 18v.01',
  dinheiro: 'M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10v4M18 10v4',
  marca: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
  insta: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5v.01',
  mais: 'M12 5v14M5 12h14',
  seta: 'M5 12h14M13 6l6 6-6 6',
  usuario: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
};
const icon = (name, size, color, sw = 2) => svg(size, size, '0 0 24 24',
  el('path', { d: ICONS[name] || ICONS.check, stroke: color, strokeWidth: sw, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }));
const iconTile = (name, t, size = 104, filled = true) => h('div', {
  width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  backgroundColor: filled ? t.alt : t.card, border: filled ? 'none' : `2px solid ${t.line}`,
}, icon(name, size * 0.5, filled ? t.altInk : t.acc, 2.2));
const arrowBtn = (t, size = 76) => h('div', { width: size, height: size, borderRadius: size / 2, backgroundColor: NEON, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, icon('seta', size * 0.46, BLACK, 2.6));

// ---------- mockups de celular ----------
function screen(type, m = {}) {
  const W = '#FFFFFF', G = '#F1F5F2', INK = '#0C1511', MUT = '#6B7C73', GR = '#00A85A';
  const bar = (w, c = '#E3EAE5', hh = 14) => h('div', { width: w, height: hh, borderRadius: 7, backgroundColor: c });
  if (type === 'chat') {
    const msgs = m.msgs || [['in', 'Oi! Quanto custa?'], ['in', 'Vocês entregam hoje?'], ['out', 'Oi! Já te passo tudo.'], ['out', 'Entregamos sim. Te mando o link?']];
    return h('div', { flex: 1, flexDirection: 'column', backgroundColor: '#E9F3EC' },
      h('div', { height: 120, backgroundColor: DEEP, alignItems: 'flex-end', padding: '0 24px 18px', gap: 14 },
        h('div', { width: 52, height: 52, borderRadius: 26, backgroundColor: NEON }),
        h('div', { flexDirection: 'column' }, h('div', { color: W, fontSize: 24, fontWeight: 700 }, m.title || 'Atendimento'), h('div', { color: '#9FE7C0', fontSize: 18 }, 'online agora'))),
      h('div', { flexDirection: 'column', padding: 20, gap: 14 },
        msgs.map(([k, s]) => h('div', { alignSelf: k === 'in' ? 'flex-start' : 'flex-end', maxWidth: 300, backgroundColor: k === 'in' ? W : NEON, color: INK, fontSize: 21, fontWeight: k === 'in' ? 400 : 600, padding: '14px 18px', borderRadius: 20, lineHeight: 1.3 }, s))));
  }
  if (type === 'loja') {
    const cols = ['#FFE1CF', '#D9E7FF', '#DDF5E6', '#F2E2FF'];
    return h('div', { flex: 1, flexDirection: 'column', backgroundColor: G, padding: '64px 20px 20px', gap: 16 },
      h('div', { justifyContent: 'space-between', alignItems: 'center' }, h('div', { fontSize: 28, fontWeight: 800, color: INK, fontFamily: 'SO' }, m.title || 'Sua Loja'), icon('loja', 34, INK)),
      h('div', { width: 326, flexWrap: 'wrap', gap: 12 }, cols.map((c, i) => h('div', { width: 130, height: 178, backgroundColor: W, borderRadius: 18, padding: 10, flexDirection: 'column', gap: 8 },
        h('div', { height: 96, borderRadius: 12, backgroundColor: c }), bar(100, '#CBD5CE', 12), bar(64, GR, 12)))),
      h('div', { height: 64, borderRadius: 32, backgroundColor: GR, alignItems: 'center', justifyContent: 'center', color: W, fontSize: 22, fontWeight: 700 }, m.button || 'Comprar agora'));
  }
  if (type === 'google') {
    return h('div', { flex: 1, flexDirection: 'column', backgroundColor: W, padding: '64px 20px 20px', gap: 16 },
      h('div', { height: 62, borderRadius: 31, border: '2px solid #DCE5E0', alignItems: 'center', padding: '0 20px', gap: 12, color: '#55665D', fontSize: 20 }, icon('google', 26, '#55665D'), m.query || 'loja perto de mim'),
      h('div', { flexDirection: 'column', borderRadius: 20, border: `3px solid ${GR}`, padding: 18, gap: 6 },
        h('div', { fontSize: 25, fontWeight: 800, color: INK, fontFamily: 'SO' }, m.title || 'Seu Negócio'),
        h('div', { gap: 4 }, [0,1,2,3,4].map(() => svg(24, 24, '0 0 24 24', el('path', { d: ICONS.star, fill: '#F5B800' })))),
        h('div', { fontSize: 18, color: MUT }, m.sub || 'Aberto agora'),
        h('div', { height: 150, borderRadius: 14, marginTop: 8, backgroundColor: '#D8EFE1', alignItems: 'center', justifyContent: 'center' }, icon('google', 54, GR, 2.4))),
      h('div', { flexDirection: 'column', gap: 10, padding: '4px 6px', opacity: 0.5 }, bar(230), bar(170), bar(200)));
  }
  if (type === 'site') {
    return h('div', { flex: 1, flexDirection: 'column', backgroundColor: W },
      h('div', { height: 110, alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 22px 16px' }, h('div', { fontSize: 22, fontWeight: 800, color: INK, fontFamily: 'SO' }, m.title || 'sualoja'), h('div', { gap: 8 }, bar(40), bar(40), bar(40))),
      h('div', { flexDirection: 'column', padding: '10px 22px', gap: 12 },
        h('div', { fontSize: 30, lineHeight: 1.1, fontWeight: 800, color: INK, fontFamily: 'SO' }, m.headline || 'O que você vende, claro em 3 segundos'),
        bar(250), bar(190),
        h('div', { marginTop: 8, height: 60, width: 250, borderRadius: 30, backgroundColor: GR, alignItems: 'center', justifyContent: 'center', color: W, fontSize: 20, fontWeight: 700 }, m.button || 'Falar no WhatsApp')),
      h('div', { margin: '18px 22px 0', height: 220, borderRadius: 20, backgroundImage: 'linear-gradient(135deg,#CFF3DE,#9BE3BA)' }));
  }
  if (type === 'dash') {
    return h('div', { flex: 1, flexDirection: 'column', backgroundColor: '#0B1A12', padding: '70px 22px 22px', gap: 14 },
      h('div', { justifyContent: 'space-between', alignItems: 'center' }, h('div', { color: W, fontSize: 26, fontWeight: 700 }, m.title || 'Vendas'), icon('chart', 30, NEON)),
      h('div', { color: NEON, fontSize: 22, fontWeight: 700 }, m.sub || 'subindo esta semana ↑'),
      h('div', { borderRadius: 18, backgroundColor: '#11281C', padding: 14 },
        svg(310, 200, '0 0 330 200', el('path', { d: 'M0 170 L40 150 L80 160 L120 110 L160 125 L200 80 L240 95 L280 40 L330 20', stroke: NEON, strokeWidth: 5, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' }),
          el('path', { d: 'M0 170 L40 150 L80 160 L120 110 L160 125 L200 80 L240 95 L280 40 L330 20 L330 200 L0 200 Z', fill: 'rgba(1,251,128,0.12)' }))),
      h('div', { gap: 10 }, ['Site', 'Loja', 'WhatsApp'].map(s => h('div', { flex: 1, height: 70, borderRadius: 14, backgroundColor: '#11281C', alignItems: 'center', justifyContent: 'center', color: '#BFE9D2', fontSize: 18 }, s))));
  }
  // insta
  const tiles = ['#01FB80', '#0B3D26', '#E9FFF3', '#134E33', '#01FB80', '#CDEFD9', '#0B3D26', '#E9FFF3', '#01FB80'];
  return h('div', { flex: 1, flexDirection: 'column', backgroundColor: W, padding: '70px 18px 18px', gap: 16 },
    h('div', { alignItems: 'center', gap: 18 }, h('div', { width: 90, height: 90, borderRadius: 45, backgroundColor: NEON, alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, fontFamily: 'SO', color: BLACK }, 'L.'),
      h('div', { flexDirection: 'column', gap: 6 }, h('div', { fontSize: 22, fontWeight: 700, color: INK }, m.title || 'seunegocio'), bar(150), bar(110))),
    h('div', { height: 52, borderRadius: 14, backgroundColor: GR, alignItems: 'center', justifyContent: 'center', color: W, fontSize: 19, fontWeight: 700 }, m.button || 'Enviar mensagem'),
    h('div', { width: 330, flexWrap: 'wrap', gap: 6 }, tiles.map(c => h('div', { width: 106, height: 106, borderRadius: 8, backgroundColor: c }))));
}
function phone(mock, scale = 1) {
  const w = 390 * scale, hh = 800 * scale;
  return h('div', { width: w, height: hh, borderRadius: 64 * scale, backgroundColor: '#0A0F0C', padding: 12 * scale, boxShadow: '0 40px 80px rgba(0,0,0,0.35)', flexShrink: 0 },
    h('div', { flex: 1, borderRadius: 54 * scale, overflow: 'hidden', position: 'relative' },
      h('div', { position: 'absolute', left: 0, top: 0, width: 366, height: 776, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden', flexDirection: 'column' }, screen(mock.type || mock, mock)),
      h('div', { position: 'absolute', top: 14 * scale, left: (w - 24 * scale) / 2 - 55 * scale, width: 110 * scale, height: 30 * scale, borderRadius: 15 * scale, backgroundColor: '#0A0F0C' })));
}

// ---------- forma orgânica ----------
const blob = (t, side, W, H) => {
  const d = side === 'tl'
    ? `M0 0 H${W * 0.42} C${W * 0.36} ${H * 0.10} ${W * 0.16} ${H * 0.10} ${W * 0.14} ${H * 0.24} C${W * 0.12} ${H * 0.36} ${W * 0.04} ${H * 0.40} 0 ${H * 0.42} Z`
    : `M${W} ${H} H${W * 0.56} C${W * 0.62} ${H * 0.92} ${W * 0.82} ${H * 0.93} ${W * 0.86} ${H * 0.80} C${W * 0.90} ${H * 0.68} ${W * 0.96} ${H * 0.64} ${W} ${H * 0.62} Z`;
  return h('div', { position: 'absolute', left: 0, top: 0 }, svg(W, H, `0 0 ${W} ${H}`, el('path', { d, fill: t.blob })));
};

// ---------- peças ----------
const pill = (txt, t, style = {}) => h('div', { alignSelf: 'flex-start', alignItems: 'center', gap: 12, backgroundColor: t.card, border: `2px solid ${t.line}`, color: t.acc, borderRadius: 100, padding: '12px 26px', fontSize: 25, fontWeight: 700, fontFamily: 'IN', ...style },
  h('div', { width: 12, height: 12, borderRadius: 6, backgroundColor: t.acc }), txt);
const ctaBar = (cta, t) => h('div', { alignItems: 'center', gap: 22, backgroundColor: NEON, borderRadius: 100, padding: '14px 14px 14px 18px' },
  h('div', { backgroundColor: BLACK, color: NEON, borderRadius: 100, padding: '10px 26px', fontSize: 40, fontWeight: 800, fontFamily: 'SO' }, cta.kw),
  h('div', { flex: 1, color: BLACK, fontSize: 28, fontWeight: 700, lineHeight: 1.2 }, cta.text || 'Comente e a gente te chama no direct'),
  h('div', { width: 64, height: 64, borderRadius: 32, backgroundColor: BLACK, alignItems: 'center', justifyContent: 'center' }, icon('seta', 30, NEON, 2.6)));
const title = (s, t, size, style = {}, base) => para(s, t, { fontFamily: 'SO', fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: -2, ...style }, base);
const body = (s, t, size = 34, style = {}, base) => para(s, t, { fontSize: size, lineHeight: 1.38, ...style }, base || t.mut);

// ---------- layouts ----------
// área útil: largura CW, altura CH (sem cabeçalho e rodapé)
function L_capa(s, t, CW, CH, story) {
  const mock = s.mock;
  const left = h('div', { flexDirection: 'column', flex: 1, gap: 30, justifyContent: 'center' },
    s.tag ? pill(s.tag, t) : null,
    title(s.title, t, s.size || (story ? 104 : (mock ? 76 : 96))),
    s.text ? body(s.text, t, story ? 42 : 34) : null);
  if (!mock) return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 40 }, left,
    h('div', { alignItems: 'center', gap: 18 }, s.icon ? iconTile(s.icon, t, 96) : null, h('div', { color: t.ink, fontSize: 28, fontWeight: 700 }, 'Arrasta e veja'), arrowBtn(t)));
  if (story) return h('div', { flex: 1, flexDirection: 'column', gap: 60, justifyContent: 'center' }, left, h('div', { justifyContent: 'center' }, phone(mock, s.text ? 1.05 : 1.2)));
  return h('div', { flex: 1, gap: 30, alignItems: 'center' },
    h('div', { flexDirection: 'column', width: CW - 420, gap: 34 }, left.props.children,
      h('div', { alignItems: 'center', gap: 16 }, h('div', { color: t.ink, fontSize: 26, fontWeight: 700 }, 'Arrasta'), arrowBtn(t, 66))),
    phone(mock, 0.98));
}
function L_mock(s, t, CW, CH, story) {
  const card = h('div', { flexDirection: 'column', gap: 22, backgroundColor: t.alt, borderRadius: 48, padding: 44 },
    s.tag ? h('div', { color: t.altInk, opacity: 0.8, fontSize: 24, fontWeight: 700, letterSpacing: 2 }, s.tag.toUpperCase()) : null,
    title(s.title, { ...t, acc: t === THEMES.dark ? BLACK : NEON }, s.size || (story ? 72 : 50), {}, t.altInk),
    s.text ? body(s.text, t, 30, {}, t.altInk) : null);
  if (story) return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 50 }, card, h('div', { justifyContent: 'center' }, phone(s.mock, 1.05)));
  return h('div', { flex: 1, gap: 28, alignItems: 'center' },
    h('div', { width: CW - 400, flexDirection: 'column', gap: 24 }, card, s.icon ? h('div', { alignItems: 'center', gap: 18 }, iconTile(s.icon, t, 92, false), s.note ? body(s.note, t, 26, { flex: 1 }) : null) : null),
    phone(s.mock, 0.92));
}
function L_lista(s, t, CW, CH, story) {
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 34 },
    h('div', { alignItems: 'center', gap: 24 },
      h('div', { height: 120, minWidth: 120, padding: '0 34px', borderRadius: 60, backgroundColor: t.alt, color: t.altInk, alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 800, fontFamily: 'SO' }, s.num),
      s.icon ? iconTile(s.icon, t, 120, false) : null),
    title(s.title, t, s.size || (story ? 84 : 74)),
    s.text ? body(s.text, t, story ? 38 : 34) : null,
    s.card ? h('div', { flexDirection: 'column', gap: 10, backgroundColor: t.card, border: `2px solid ${t.line}`, borderRadius: 36, padding: '30px 36px' },
      h('div', { alignItems: 'center', gap: 12, color: t.acc, fontSize: 23, fontWeight: 700, letterSpacing: 2 }, icon('check', 26, t.acc, 2.6), (s.card.label || 'Como resolver').toUpperCase()),
      body(s.card.text, t, 30, {}, t.cardInk)) : null);
}
function L_bento(s, t, CW, CH, story) {
  const items = (s.items || []).slice(0, 4);
  const hi = i => i === 0 || i === 3;
  const tile = (it, i) => h('div', { width: (CW - 24) / 2, height: story ? 400 : 330, flexDirection: 'column', justifyContent: 'space-between', backgroundColor: hi(i) ? t.alt : t.card, border: hi(i) ? 'none' : `2px solid ${t.line}`, borderRadius: 44, padding: 34 },
    iconTile(it.icon || 'check', hi(i) ? { ...t, alt: t.altInk === BLACK ? BLACK : NEON, altInk: t.altInk === BLACK ? NEON : BLACK } : t, 84, true),
    h('div', { flexDirection: 'column', gap: 10 },
      para(it.title, t, { fontFamily: 'SO', fontWeight: 800, fontSize: story ? 40 : 34, lineHeight: 1.08 }, hi(i) ? t.altInk : t.cardInk),
      it.text ? body(it.text, t, story ? 28 : 24, { lineHeight: 1.3 }, hi(i) ? t.altInk : t.mut) : null));
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 36 },
    s.tag ? pill(s.tag, t) : null,
    title(s.title, t, s.size || (story ? 84 : 62)),
    h('div', { flexDirection: 'column', gap: 24 }, [0, 2].filter(k => items[k]).map(k => h('div', { gap: 24 }, items.slice(k, k + 2).map((it, j) => tile(it, k + j))))));
}
function L_frase(s, t, CW, CH, story) {
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 40 },
    iconTile(s.icon || 'alerta', t, 120),
    title(s.title, t, s.size || (story ? 96 : 88)),
    s.text ? body(s.text, t, 36) : null);
}
function L_case(s, t, CW, CH, story) {
  const chips = (s.chips || []).map(c => h('div', { alignItems: 'center', gap: 10, backgroundColor: t.card, border: `2px solid ${t.line}`, borderRadius: 100, padding: '12px 22px', color: t.cardInk, fontSize: 24, fontWeight: 600 }, icon('check', 24, t.acc, 2.6), c));
  const left = h('div', { flexDirection: 'column', gap: 28, width: s.mock && !story ? CW - 400 : CW },
    pill(s.tag || 'Case Launcher', t),
    title(s.title, t, s.size || 70),
    s.text ? body(s.text, t, 30) : null,
    h('div', { flexWrap: 'wrap', gap: 12 }, chips));
  if (!s.mock) return h('div', { flex: 1, alignItems: 'center' }, left);
  if (story) return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 44 }, left, h('div', { justifyContent: 'center' }, phone(s.mock, 0.8)));
  return h('div', { flex: 1, alignItems: 'center', gap: 28 }, left, phone(s.mock, 0.92));
}
function L_cta(s, t, CW, CH, story) {
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
    h('div', { width: 140, height: 140, borderRadius: 70, backgroundColor: t.alt, alignItems: 'center', justifyContent: 'center', marginBottom: -70, zIndex: 2, border: `10px solid ${t.bg}` }, icon(s.icon || 'mais', 60, t.altInk, 2.6)),
    h('div', { width: CW, flexDirection: 'column', alignItems: 'center', gap: 28, backgroundColor: t === THEMES.dark ? '#0F2A1C' : DEEP, borderRadius: 64, padding: story ? '140px 56px 70px' : '110px 56px 56px', gap: story ? 44 : 28 },
      para(s.title, { ...t, acc: NEON }, { fontFamily: 'SO', fontWeight: 800, fontSize: s.size || (story ? 96 : 70), lineHeight: 1.06, letterSpacing: -2, justifyContent: 'center', textAlign: 'center' }, '#FFFFFF'),
      s.text ? para(s.text, { ...t, acc: NEON }, { fontSize: story ? 40 : 32, lineHeight: 1.38, justifyContent: 'center', textAlign: 'center' }, '#B9D6C6') : null,
      h('div', { width: '100%', marginTop: 10 }, ctaBar(s.cta || { kw: 'RAIO-X' }, t))));
}
function L_pergunta(s, t, CW, CH, story) {
  const opts = s.options || ['Sim', 'Ainda não'];
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 40 },
    s.tag ? pill(s.tag, t) : null,
    title(s.title, t, s.size || 110),
    h('div', { flexDirection: 'column', gap: 22, backgroundColor: t.card, borderRadius: 48, padding: 34, border: `2px solid ${t.line}` },
      opts.map((o, i) => h('div', { alignItems: 'center', gap: 20, borderRadius: 34, padding: '34px 34px', backgroundColor: i === 0 ? NEON : 'transparent', border: i === 0 ? 'none' : `3px solid ${t.line}`, color: i === 0 ? BLACK : t.cardInk, fontSize: 46, fontWeight: 700 },
        h('div', { width: 64, height: 64, borderRadius: 32, backgroundColor: i === 0 ? BLACK : t.bg, color: i === 0 ? NEON : t.acc, alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800 }, String.fromCharCode(65 + i)), o))),
    s.cta ? ctaBar(s.cta, t) : h('div', { color: t.mut, fontSize: 36 }, s.hint || 'Responde esse story com a letra'));
}

// ---------- imagens (biblioteca Launcher; fotos reais dos donos entram depois) ----------
const CDN = 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IUtCEmnAq5JDqjrxMIt5oyl1kM/';
const IMGLIB = {
  'foto-loja-noite': ['d73af29a-71f3-46ad-aeb2-fed460937f03.jpg', 895, 1120],
  'foto-empreendedora': ['1fbfcf86-cb3b-42ea-b6f2-364858899649.jpg', 895, 1120],
  'foto-celular-rua': ['4fc8d5e5-bef1-41cf-b132-f7a9bf71ea68.jpg', 895, 1120],
  'robo-ia': ['66265995-20e2-4213-b55d-3dac71fb365e.jpg', 895, 1120],
  'foto-flatlay': ['08020f48-53ff-46a2-b396-c286f18eaccf.jpg', 895, 1120],
  'foto-notebook': ['224193a0-d4e5-4937-bd99-b7b6d19f2add.jpg', 895, 1120],
  'foto-oficina': ['c7e10769-c812-4030-812a-7dfe700fb825.jpg', 895, 1120],
  'fundo-story': ['6bd1e84b-b9b5-4e37-90d1-65c6c8fdcc9c.jpg', 756, 1344],
  'mascote-positivo': ['50ff11fe-50e4-4706-824e-278d4db05c98.png', 459, 992],
  'mascote-apontando': ['4027b4dc-d7be-4945-9255-987e16b3d763.png', 474, 992],
  'mascote-duvida': ['821d6342-e057-4e4d-aab5-0b78058c469d.png', 602, 990],
  'mascote-comemorando': ['b3e132b4-585c-41da-8d12-4669bb930104.png', 511, 988],
  'mascote-celular': ['a5290f3b-6326-48c0-a252-fc594cf55a09.png', 330, 990],
};
const IMG = {}; // nome -> { src, w, h }
async function loadImg(ref) {
  if (!ref || IMG[ref]) return;
  const e = IMGLIB[ref]; const url = e ? CDN + e[0] : ref;
  let buf;
  const local = path.join(root, 'assets', ref + (e ? path.extname(e[0]) : ''));
  if (e && fs.existsSync(local)) buf = fs.readFileSync(local);
  else { const r = await fetch(url); if (!r.ok) throw new Error('imagem ' + ref + ' ' + r.status); buf = Buffer.from(await r.arrayBuffer()); }
  const png = url.endsWith('.png');
  const img = sharp(buf).resize({ width: png ? 700 : 1200, withoutEnlargement: false });
  const out = png ? await img.png().toBuffer() : await img.jpeg({ quality: 86 }).toBuffer();
  const meta = await sharp(out).metadata();
  IMG[ref] = { src: `data:image/${png ? 'png' : 'jpeg'};base64,${out.toString('base64')}`, w: meta.width, h: meta.height };
}
const pic = (ref, w, hh, style = {}) => ({ type: 'img', props: { src: IMG[ref].src, width: w, height: hh, style: { objectFit: 'cover', ...style } } });
const mascot = (ref, hh) => { const m = IMG[ref]; return pic(ref, Math.round(hh * m.w / m.h), hh, { objectFit: 'contain' }); };

function L_foto(s, t, CW, CH, story, i, n) {
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'flex-end', gap: 30, paddingBottom: 10 },
    s.tag ? pill(s.tag, t, { backgroundColor: NEON, color: BLACK, border: 'none' }) : null,
    title(s.title, { ...t, acc: NEON }, s.size || (story ? 104 : 88), {}, '#FFFFFF'),
    s.text ? body(s.text, t, story ? 42 : 34, {}, '#D7E6DD') : null,
    n > 1 && i === 0 ? h('div', { alignItems: 'center', gap: 16 }, h('div', { color: '#FFFFFF', fontSize: 28, fontWeight: 700 }, 'Arrasta'), arrowBtn(t, 66)) : null,
    s.cta ? h('div', { marginTop: 10 }, ctaBar(s.cta, t)) : null);
}
function L_fotocard(s, t, CW, CH, story) {
  const ph = s.photoH || (story ? 900 : 560);
  return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 34 },
    h('div', { position: 'relative', width: CW, height: ph, borderRadius: 48, overflow: 'hidden' },
      pic(s.img, CW, ph, { borderRadius: 48 }),
      s.badge ? h('div', { position: 'absolute', left: 28, bottom: 28, alignItems: 'center', gap: 12, backgroundColor: NEON, color: BLACK, borderRadius: 100, padding: '14px 28px', fontSize: 28, fontWeight: 800, fontFamily: 'SO' }, icon(s.icon || 'check', 28, BLACK, 2.6), s.badge) : null),
    s.tag ? pill(s.tag, t) : null,
    title(s.title, t, s.size || (story ? 80 : 60)),
    s.text ? body(s.text, t, story ? 38 : 31) : null,
    s.cta ? ctaBar(s.cta, t) : null);
}
function L_personagem(s, t, CW, CH, story) {
  const mh = s.mascH || (story ? 900 : 760);
  const card = h('div', { flexDirection: 'column', gap: 24, backgroundColor: t.card, border: `2px solid ${t.line}`, borderRadius: 48, padding: 44, position: 'relative' },
    s.tag ? h('div', { color: t.acc, fontSize: 24, fontWeight: 700, letterSpacing: 2 }, s.tag.toUpperCase()) : null,
    title(s.title, t, s.size || (story ? 76 : 58), {}, t.cardInk),
    s.text ? body(s.text, t, story ? 36 : 30) : null);
  if (story) return h('div', { flex: 1, flexDirection: 'column', justifyContent: 'flex-end', gap: 10 }, card,
    s.cta ? h('div', { marginTop: 20 }, ctaBar(s.cta, t)) : null,
    h('div', { justifyContent: 'center', marginBottom: -20 }, mascot(s.mascote, mh)));
  const mw = Math.round(mh * IMG[s.mascote].w / IMG[s.mascote].h);
  return h('div', { flex: 1, alignItems: 'flex-end', gap: 0 },
    h('div', { width: CW - mw + 40, flexDirection: 'column', gap: 26, alignSelf: 'center', zIndex: 2 }, card, s.cta ? ctaBar(s.cta, t) : null),
    h('div', { marginLeft: -40, marginBottom: -30 }, mascot(s.mascote, mh)));
}

const LAYOUTS = { foto: L_foto, fotocard: L_fotocard, personagem: L_personagem, capa: L_capa, mock: L_mock, lista: L_lista, bento: L_bento, frase: L_frase, case: L_case, cta: L_cta, pergunta: L_pergunta };

function inferLayout(s, i, n) {
  if (s.layout) return s.layout;
  if (s.mascote) return 'personagem';
  if (s.img) return i === 0 ? 'foto' : 'fotocard';
  if (s.cta && (i === n - 1 || n === 1)) return 'cta';
  if (s.num) return 'lista';
  if (s.items) return 'bento';
  if (s.mock) return i === 0 ? 'capa' : 'mock';
  return i === 0 ? 'capa' : 'frase';
}

function frame(s, i, n, story) {
  const W = 1080, H = story ? 1920 : 1350;
  const layout0 = inferLayout(s, i, n);
  const full = layout0 === 'foto' || s.bg;
  const themeName = full ? 'dark' : (s.theme || (i % 2 === 0 ? 'dark' : 'light'));
  const t = THEMES[themeName];
  const PX = 72, top = story ? 130 : 64, bottom = story ? 150 : 60;
  const CW = W - PX * 2, CH = H - top - bottom - 150;
  const layout = inferLayout(s, i, n);
  const header = h('div', { justifyContent: 'space-between', alignItems: 'center' },
    h('div', { alignItems: 'center', gap: 14 },
      h('div', { width: 58, height: 58, borderRadius: 29, backgroundColor: NEON, alignItems: 'center', justifyContent: 'center', color: BLACK, fontFamily: 'SO', fontWeight: 800, fontSize: 28 }, 'L.'),
      h('div', { color: t.ink, fontFamily: 'SO', fontWeight: 700, fontSize: 30 }, 'Launcher')),
    n > 1 && !story ? h('div', { gap: 8, alignItems: 'center' }, Array.from({ length: n }, (_, k) => h('div', { width: k === i ? 40 : 12, height: 12, borderRadius: 6, backgroundColor: k === i ? t.acc : t.line.replace('0.06', '0.25') }))) : null);
  const footer = h('div', { justifyContent: 'space-between', alignItems: 'center', color: t.mut, fontSize: 22, fontWeight: 600, borderTop: `2px solid ${t.line}`, paddingTop: 22 },
    h('div', {}, '@launchersolucoes'), h('div', {}, 'Sites · Lojas · IA · Marketing'));
  const content = (LAYOUTS[layout] || L_frase)(s, t, CW, CH, story, i, n);
  const bgRef = layout === 'foto' ? s.img : s.bg;
  return h('div', { width: W, height: H, position: 'relative', fontFamily: 'IN', color: t.ink, backgroundColor: t.bg,
      backgroundImage: `radial-gradient(circle at 90% 4%, ${themeName === 'dark' ? 'rgba(1,251,128,0.16)' : 'rgba(1,251,128,0.20)'} 0%, rgba(1,251,128,0) 40%)` },
    bgRef ? h('div', { position: 'absolute', left: 0, top: 0, width: W, height: H }, pic(bgRef, W, H)) : null,
    bgRef ? h('div', { position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundImage: layout === 'foto' ? 'linear-gradient(180deg, rgba(4,20,11,0.55) 0%, rgba(4,20,11,0.10) 22%, rgba(4,20,11,0.35) 48%, rgba(4,20,11,0.94) 78%, rgba(4,20,11,0.98) 100%)' : 'linear-gradient(180deg, rgba(6,20,13,0.80) 0%, rgba(6,20,13,0.70) 50%, rgba(6,20,13,0.88) 100%)' }) : null,
    bgRef ? null : blob(t, i % 2 === 0 ? 'br' : 'tl', W, H),
    h('div', { position: 'absolute', left: PX, top, width: CW, height: H - top - bottom, flexDirection: 'column', gap: 30 },
      header, h('div', { flex: 1, flexDirection: 'column' }, content), footer));
}

const outRoot = path.join(root, 'public');
fs.mkdirSync(outRoot, { recursive: true });
const index = [];
const only = process.argv[2];
for (const f of fs.readdirSync(path.join(root, 'posts')).filter(f => f.endsWith('.json')).sort()) {
  if (only && !f.includes(only)) continue;
  const spec = JSON.parse(fs.readFileSync(path.join(root, 'posts', f), 'utf8'));
  for (const g of spec.items) for (const s of g.slides) { await loadImg(s.img); await loadImg(s.mascote); await loadImg(s.bg); }
  const dir = path.join(outRoot, spec.folder);
  fs.mkdirSync(dir, { recursive: true });
  for (const group of spec.items) {
    const story = group.kind === 'story';
    const n = group.slides.length;
    for (let i = 0; i < n; i++) {
      const s = group.slides[i];
      const svgOut = await satori(frame(s, story ? (s.theme ? 0 : 0) : i, story ? 1 : n, story), { width: 1080, height: story ? 1920 : 1350, fonts });
      const name = `${group.id}-${i + 1}.jpg`;
      await sharp(Buffer.from(svgOut)).jpeg({ quality: 92 }).toFile(path.join(dir, name));
      index.push(`${spec.folder}/${name}`);
    }
  }
}
fs.writeFileSync(path.join(outRoot, 'index.html'), `<!doctype html><meta charset=utf-8><title>Launcher media</title><body style="background:#111;margin:0">${index.map(p => `<img src="${p}" style="width:270px;margin:4px">`).join('')}</body>`);
console.log(index.length + ' imagens');
