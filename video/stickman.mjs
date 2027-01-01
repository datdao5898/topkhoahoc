// Ráp project.json cho renderer Code Engine (B1/B2/B3) của skill directing-stickman-videos rồi render.
// video/stickman.py gọi file này sau khi đã có giọng đọc (<out>/assets/vo.mp3, <out>/.vo/timing.json).
//   node video/stickman.mjs <thư mục ra> [--peek]   (--peek: chỉ vẽ nhanh vài khung hình ra <thư mục>/peek.png)
// Toạ độ trong storyboard là "sân khấu" 1000×1400 (x trái→phải, y trên→dưới, tính tâm hình);
// file này đổi sang mặt phẳng thiết kế 1280×2275.56 của skill, tự tính vùng an toàn, phụ đề, chuyển động.
// Mã thoát 2 = lỗi do kịch bản (chữ quá dài, hình tràn…), 1 = lỗi khác.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL, fileURLToPath} from 'node:url';

const bail = e => { console.error(`LỖI render: ${e && e.message || e}`); process.exit(e && e.name === 'StoryError' || /portrait|principal picture|Text token|caption|safe area|frame edge|observable ink|hidden|glyph/i.test(String(e && e.message)) ? 2 : 1); };
process.on('uncaughtException', bail);
process.on('unhandledRejection', bail);

const SKILL = process.env.STICKMAN_SKILL || path.join(process.env.USERPROFILE || '', '.claude/skills/directing-stickman-videos');
const req = createRequire(path.join(SKILL, 'package.json'));
const sharp = req('sharp');
const {createCanvas, GlobalFonts} = req('@napi-rs/canvas');
const mod = f => import(pathToFileURL(path.join(SKILL, 'scripts', f)).href);
const {loadProject} = await mod('autopilot-core.mjs');
const {render} = await mod('autopilot-render.mjs');
const {keyState} = await mod('b3-graphics.mjs');
const {bStyleCaptionLayout} = await mod('b-style-portrait.mjs');
const {requireB4Glyphs} = await mod('b4-font-coverage.mjs');

const out = path.resolve(process.argv[2] || '');
const sb = JSON.parse(fs.readFileSync(path.join(out, 'storyboard.json'), 'utf8'));
const timing = JSON.parse(fs.readFileSync(path.join(out, '.vo', 'timing.json'), 'utf8'));
const style = sb.style;
const proj = path.join(out, 'project');
fs.mkdirSync(path.join(proj, 'art'), {recursive: true});
fs.mkdirSync(path.join(proj, 'fonts'), {recursive: true});

const W = 1080, H = 1920, PLANE_H = 1280 * H / W;
const LOCAL_FONTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
const LOOK = {
  B1: {ink: '#191916', accent: '#EC4338', font: path.join(LOCAL_FONTS, 'Mali-Bold.ttf'), textFamily: 'Hand', captionWeight: 400},
  B2: {ink: '#2b2622', accent: '#b9533b', font: path.join(LOCAL_FONTS, 'Mali-Bold.ttf'), textFamily: 'Hand', captionWeight: 500},
  B3: {ink: '#e9eaea', accent: '#e0383e', font: null, textFamily: 'Caption', captionWeight: 600},
}[style];
const NOTO = path.join(SKILL, 'assets/fonts/NotoSans.ttf');
// Chữ trên hình: B1/B2 dùng font viết tay (Mali, có dấu tiếng Việt; ComicNeue mặc định của skill thiếu dấu), B3 dùng Noto Sans.
const textFont = LOOK.font || NOTO;
GlobalFonts.registerFromPath(textFont, 'MeasureText');
const captionFont = style === 'B1' ? textFont : NOTO;
GlobalFonts.registerFromPath(captionFont, 'MeasureCaption');
const mctx = createCanvas(10, 10).getContext('2d');
// Font thiếu ký tự (≈, →, emoji…) thì renderer từ chối cả video: thay bằng ký tự gần nghĩa hoặc bỏ đi.
const SUBST = {'≈': '~', '→': '->', '←': '<-', '⇒': '=>', '≠': '=/=', '×': 'x', '÷': ':', '“': '"', '”': '"', '‘': "'", '’': "'", '–': '-', '—': '-', '…': '...', '•': '·'};
function clean(text, font, upper = false) {
  for (let i = 0; i < 20; i++) {
    try { requireB4Glyphs(font, upper ? text.toUpperCase() : text, 'x', style); return text; } catch (e) {
      const m = /lacks glyphs (.+?);/.exec(e.message);
      if (!m) throw e;
      for (const ch of m[1].split(' ')) text = text.split(ch).join(SUBST[ch] ?? (ch.toLowerCase() !== ch ? ch.toLowerCase() : ''));
      text = text.replace(/\s+/g, ' ').trim();
    }
  }
  return text;
}

class StoryError extends Error { constructor(m) { super(m); this.name = 'StoryError'; } }
const r2 = x => Math.round(x * 1000) / 1000;

// ---------- thời gian ----------
const beats = [];
let k = 0;
sb.scenes.forEach((sc, si) => sc.beats.forEach((b, bi) => {
  const [start, dur, segs] = timing.beats[k++];
  beats.push({si, bi, b, start, dur, segs});
}));
const probe = JSON.parse((await import('node:child_process')).execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', path.join(out, 'assets', 'vo.mp3')]).toString());
const voiceDur = Number(probe.format.duration);
const TAIL = 2.2;
const total = voiceDur + TAIL;
const sceneStart = sb.scenes.map((_, si) => si === 0 ? 0 : beats.find(x => x.si === si).start - 0.12);
const sceneEnd = sb.scenes.map((_, si) => si + 1 < sb.scenes.length ? sceneStart[si + 1] : total);
const beatAt = (si, bi) => Math.max(0, beats.find(x => x.si === si && x.bi === bi).start - 0.1 - sceneStart[si]);

// ---------- phụ đề: chia theo vế và theo bề rộng thật của chữ ----------
const capLayout = bStyleCaptionLayout({style, width: W, height: H});
mctx.font = `${LOOK.captionWeight} ${capLayout.font_size}px MeasureCaption`;
const fits = s => mctx.measureText(style === 'B3' ? s.toUpperCase() : s).width <= capLayout.max_width - 24;
const syl = s => Math.max(1, s.split(/\s+/).filter(Boolean).length);
function wordTimes(bt) {
  const shown = (bt.b.cap || bt.b.say).trim().split(/\s+/);
  const segs = bt.segs && bt.segs.length ? bt.segs : [[bt.b.say, bt.start, bt.dur]];
  const total = segs.reduce((a, s) => a + syl(s[0]), 0);
  const clock = frac => { // tỉ lệ chữ đã đọc → thời điểm, bỏ qua khoảng lặng giữa các vế
    let x = frac * total;
    for (const [txt, st, du] of segs) { const n = syl(txt); if (x <= n) return st + du * x / n; x -= n; }
    const l = segs.at(-1); return l[1] + l[2];
  };
  return shown.map((w, i) => ({w, s: clock(i / shown.length), e: clock((i + 1) / shown.length)}));
}
const captions = [];
for (const bt of beats) {
  if (sb.scenes[bt.si].opener) continue; // câu hook đã là chữ to trên khung hình
  const words = wordTimes(bt);
  let group = [];
  const flush = () => { if (group.length) captions.push({start: group[0].s, end: group.at(-1).e, text: group.map(g => g.w).join(' ')}); group = []; };
  for (const [i, wd] of words.entries()) {
    const next = [...group, wd].map(g => g.w).join(' ');
    if (group.length && (!fits(next) || group.length >= 7)) flush();
    group.push(wd);
    if (!fits(group.map(g => g.w).join(' '))) throw new StoryError(`từ quá dài cho phụ đề: ${wd.w}`);
    const restWords = words.length - i - 1;
    if (/[,.;:!?…]$/.test(wd.w) && group.length >= 3 && restWords >= 2) flush();
  }
  flush();
}
for (let i = 0; i < captions.length; i++) {
  const c = captions[i], n = captions[i + 1];
  c.start = r2(Math.max(c.start, i ? captions[i - 1].end : 0));
  c.end = r2(Math.min(n ? n.start : total, Math.max(c.end + 0.25, c.start + 0.5)));
  if (c.end <= c.start) c.end = r2(c.start + 0.05);
  c.text = clean(c.text.replace(/\s+/g, ' '), captionFont, style === 'B3');
}

// ---------- hình: SVG → PNG ----------
const maxW = {};
const need = (id, w) => { maxW[id] = Math.max(maxW[id] || 0, w); };
const bgIds = new Set(sb.scenes.map(s => s.bg).filter(Boolean));
for (const sc of sb.scenes) for (const it of sc.items || []) if (it.draw) need(it.draw, it.w);
const HOOK = sb.scenes.find(s => s.hook).hook;
need(HOOK.actor, 700); need(HOOK.pop, 380);
for (const s of sb.scenes) {
  if (s.opener) { need(s.opener.actor, 900); if (s.opener.prop) need(s.opener.prop, 560); }
  if (s.outro && s.actor) need(s.actor, 500);
}
const art = {};
for (const [id, svg] of Object.entries(sb.drawings)) {
  const file = path.join(proj, 'art', `${id}.png`);
  try {
    if (bgIds.has(id)) {
      await sharp(Buffer.from(svg), {density: 144}).resize(W, H, {fit: 'cover'}).flatten({background: style === 'B3' ? '#111316' : '#f4f0e5'}).png().toFile(file);
    } else {
      const px = Math.min(1400, Math.round((maxW[id] || 400) * 1.15));
      const buf = await sharp(Buffer.from(svg), {density: 288}).resize({width: px * 2, withoutEnlargement: false}).png().toBuffer();
      await sharp(buf).trim({threshold: 1}).resize({width: px, withoutEnlargement: false}).png().toFile(file);
    }
  } catch (e) { throw new StoryError(`hình ${id} không vẽ được (SVG lỗi): ${e.message}`); }
  const m = await sharp(file).metadata();
  art[id] = {path: `art/${id}.png`, aspect: m.height / m.width};
}

// ---------- nền rực của cảnh hook 3 giây ----------
// vang / do: tia nắng; xanh: vệt tốc độ; toi: đèn sân khấu rọi. [nền, vệt, màu chữ]
const BACKDROP = style === 'B3'
  ? {toi: ['#0f1113', '#24282d', '#ffffff'], do: ['#7d161b', '#96232a', '#ffffff']}
  : {vang: ['#f0c04f', '#f8dd8f', LOOK.ink], do: ['#c8634a', '#d9795d', '#fff6e2'], xanh: ['#9fbfca', '#b9d3db', LOOK.ink], toi: ['#2f3e4e', '#46586a', '#fff6e2']};
async function drawBackdrop(name) {
  const [base, line] = BACKDROP[name];
  let body = '';
  if (name === 'xanh') body = [[760, 420, 110], [1180, 860, 60], [1520, 1200, 150]].map(([a, b, h]) => `<path d='M-60 ${a} L1140 ${b} V${b + h} L-60 ${a + h} Z' fill='${line}'/>`).join('')
    + `<path d='M40 700 L260 640 M820 560 L1040 500 M30 1330 L200 1284 M860 1240 L1050 1190 M60 1000 L170 970 M900 860 L1040 822' stroke='#ffffff' stroke-width='12' stroke-linecap='round'/>`;
  else if (name === 'toi') body = `<path d='${style === 'B3' ? 'M540 -100 L-20 1400 H1100 Z' : 'M540 -100 L-80 1560 H1160 Z'}' fill='${line}'/>` + (style === 'B3' ? `<ellipse cx='540' cy='1400' rx='560' ry='130' fill='#343a41'/>`
    : `<ellipse cx='540' cy='1330' rx='620' ry='230' fill='#e8d9b5'/><ellipse cx='540' cy='1130' rx='500' ry='400' fill='#e8d9b5'/>`);
  else for (let i = 0; i < 16; i++) {
    const p = a => `${Math.round(540 + 1900 * Math.cos(a))} ${Math.round(1000 + 1900 * Math.sin(a))}`, a = 2 * Math.PI * i / 16;
    body += `<path d='M540 1000 L${p(a)} L${p(a + Math.PI / 16)} Z' fill='${line}'/>`;
  }
  await sharp(Buffer.from(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 1920'><rect width='1080' height='1920' fill='${base}'/>${body}</svg>`)).resize(W, H).png().toFile(path.join(proj, 'art', 'backdrop.png'));
}
if (sb.scenes[0].opener) await drawBackdrop(sb.scenes[0].opener.backdrop);

// ---------- bố cục ----------
// Sân khấu 1000×1400 → mặt phẳng thiết kế, chừa lề trong vùng an toàn dọc của skill
// (an toàn: x 77–1126, y 182 – trên dải phụ đề ~1680).
const SX = 0.95, SY = 0.98, OX = 125, OY = 235;
const STAGE = {x0: 125, y0: 235, x1: 125 + 1000 * SX, y1: 235 + 1400 * SY};
const SAFE = {x0: 1280 * 0.06 + 1, y0: PLANE_H * 0.08 + 1, x1: 1280 * 0.88 - 1, y1: capLayout.band_top - 26};
const mx = x => OX + x * SX, my = y => OY + y * SY;
let uid = 0;
const nid = p => `${p}-${++uid}`;

function corners(l, t) {
  const s = keyState(l, t), w = s.w, h = l.h || w * l.aspect;
  const px = l.pivotX ?? 0, py = l.pivotY ?? 0, a = s.angle || 0, sx = s.scaleX ?? 1, sy = s.scaleY ?? 1;
  return [[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => {
    const dx = (x - px) * sx, dy = (y - py) * sy;
    return [s.x + px + dx * Math.cos(a) - dy * Math.sin(a), s.y + py + dx * Math.sin(a) + dy * Math.cos(a)];
  });
}
function envelope(l, span) {
  const b = {x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity};
  const from = l.from ?? 0, to = l.to ?? span;
  for (let t = from; t <= to + 1e-9; t += 0.05) for (const [x, y] of corners(l, t)) {
    b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y);
  }
  return b;
}
// Dời / thu nhỏ hình để cả đường chuyển động nằm trong sân khấu.
function fitStage(l, span, top = STAGE.y0) {
  for (let pass = 0; pass < 4; pass++) {
    const e = envelope(l, span), ew = e.x1 - e.x0, eh = e.y1 - e.y0;
    const f = Math.min(1, (STAGE.x1 - STAGE.x0) / ew, (STAGE.y1 - top) / eh);
    let dx = 0, dy = 0;
    if (e.x0 < STAGE.x0) dx = STAGE.x0 - e.x0; else if (e.x1 > STAGE.x1) dx = STAGE.x1 - e.x1;
    if (e.y0 < top) dy = top - e.y0; else if (e.y1 > STAGE.y1) dy = STAGE.y1 - e.y1;
    if (f >= 0.999 && Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
    const cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
    const adj = o => {
      if (o.w !== undefined) o.w *= f;
      if (o.h !== undefined) o.h *= f; // thiếu dòng này thì hình quá khổ bị thu nhỏ lặp lại 4 lần
      if (o.x !== undefined) o.x = cx + (o.x - cx) * f + dx;
      if (o.y !== undefined) o.y = cy + (o.y - cy) * f + dy;
    };
    adj(l); (l.keys || []).forEach(adj);
    if (l.pivotX !== undefined) { l.pivotX *= f; l.pivotY *= f; }
  }
}
function region(b, pad = 10) {
  const r = {x: Math.max(SAFE.x0, b.x0 - pad), y: Math.max(SAFE.y0, b.y0 - pad)};
  r.w = Math.min(SAFE.x1, b.x1 + pad) - r.x; r.h = Math.min(SAFE.y1, b.y1 + pad) - r.y;
  return {x: r2(r.x), y: r2(r.y), w: r2(Math.max(8, r.w)), h: r2(Math.max(8, r.h))};
}

// Chuyển động có thật (nhún, lắc, đi…) để mỗi cảnh luôn có người/vật cử động, như renderer yêu cầu.
function motionKeys(base, enter, move, from, to) {
  const keys = [];
  const add = (t, props) => {
    t = r2(t);
    if (t < from - 1e-9 || t > to + 1e-9) return;
    const prev = keys.at(-1);
    if (prev && t <= prev.t) { if (t === prev.t) Object.assign(prev, props); return; }
    keys.push({t, ...props});
  };
  const {x, y} = base;
  let t0 = from;
  const D = 0.38;
  if (enter === 'pop') { add(from, {scaleX: 0.4, scaleY: 0.4}); add(from + D * 0.6, {scaleX: 1.07, scaleY: 1.07}); add(from + D, {scaleX: 1, scaleY: 1}); t0 = from + D; }
  else if (enter === 'fade') { add(from, {alpha: 0.3}); add(from + D, {alpha: 1}); t0 = from + D; }
  else if (enter === 'drop') { add(from, {y: y - 70, alpha: 0.5}); add(from + D, {y, alpha: 1}); t0 = from + D; }
  else if (enter === 'rise') { add(from, {y: y + 70, alpha: 0.5}); add(from + D, {y, alpha: 1}); t0 = from + D; }
  else if (enter === 'from-left') { add(from, {x: x - 130, alpha: 0.5}); add(from + D, {x, alpha: 1}); t0 = from + D; }
  else if (enter === 'from-right') { add(from, {x: x + 130, alpha: 0.5}); add(from + D, {x, alpha: 1}); t0 = from + D; }
  if (move === 'none') return keys;
  const span = to - t0;
  const wave = (period, f) => { let i = 0; for (let t = t0; t <= to - 0.02; t += period / 2, i++) add(t + (i === 0 ? 0.001 : 0), f(i, t)); };
  if (move === 'bob') wave(0.7, i => ({y: y + (i % 2 ? -10 : 0)}));
  else if (move === 'float') wave(1.5, i => ({y: y + (i % 2 ? -18 : 0)}));
  else if (move === 'sway') wave(1.1, i => ({angle: i % 2 ? 0.05 : -0.05}));
  else if (move === 'nod') wave(0.55, i => ({angle: i % 2 ? 0.04 : -0.01}));
  else if (move === 'spin') wave(2.2, i => ({angle: i % 2 ? 0.14 : -0.14}));
  else if (move === 'pulse') wave(0.9, i => ({scaleX: i % 2 ? 1.05 : 1, scaleY: i % 2 ? 1.05 : 1}));
  else if (move === 'shake') {
    let i = 0;
    for (let t = t0; t <= Math.min(to, t0 + 0.9) - 0.02; t += 0.08, i++) add(t + (i === 0 ? 0.001 : 0), {x: x + (i % 2 ? 9 : -9)});
    add(Math.min(to, t0 + 0.98), {x});
    const rest = Math.min(to, t0 + 0.98);
    let j = 0; for (let t = rest + 0.35; t <= to - 0.02; t += 0.35, j++) add(t, {y: y + (j % 2 ? 0 : -9)});
  } else if (move === 'walk-left' || move === 'walk-right') {
    const dir = move === 'walk-left' ? -1 : 1, dist = Math.min(220, 60 * span);
    let i = 0; for (let t = t0; t <= to - 0.02; t += 0.3, i++) add(t + (i === 0 ? 0.001 : 0), {x: x + dir * dist * (t - t0) / Math.max(0.1, span), y: y + (i % 2 ? -8 : 0)});
  }
  return keys;
}

function imageLayer(id, drawId, cx, cy, w, from, to, enter, move, role, reason) {
  const a = art[drawId];
  if (!a) throw new StoryError(`không có hình ${drawId}`);
  const h = w * a.aspect;
  const l = {id, type: 'image', path: a.path, x: cx - w / 2, y: cy - h / 2, w, h, aspect: a.aspect, pivotX: w / 2, pivotY: h / 2, from: r2(from), to: r2(to)};
  const keys = motionKeys({x: l.x, y: l.y}, enter, move, from, to);
  if (keys.length) l.keys = keys;
  if (move !== 'none') l.motion = {role, reason};
  return l;
}
function textLayer(id, text, cx, topY, size, color, from, to, maxW = STAGE.x1 - STAGE.x0) {
  if (style === 'B3') text = text.toUpperCase();
  text = clean(text, textFont);
  mctx.font = `700 ${size}px MeasureText`;
  const words = text.split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (mctx.measureText(next).width > maxW && line) { lines.push(line); line = w; } else line = next;
    if (mctx.measureText(line).width > maxW) throw new StoryError(`chữ "${text}" quá to so với khung; viết ngắn lại`);
  }
  if (line) lines.push(line);
  const bw = Math.max(...lines.map(s => mctx.measureText(s).width));
  const x = Math.min(STAGE.x1 - bw, Math.max(STAGE.x0, cx - bw / 2));
  const l = {id, type: 'text', text, x: r2(x), y: r2(topY), w: r2(maxW), size, bold: true, color, from: r2(from), to: r2(to)};
  // chữ trái-canh-lề trong khung maxW; dời x để khối chữ nằm giữa quanh cx
  l.x = r2(x);
  l.w = r2(Math.ceil(bw) + 2);
  const box = {x0: x - 4, y0: topY - size * 0.38, x1: x + bw + 6, y1: topY + lines.length * size * 1.15 + size * 0.15};
  if (box.y1 > SAFE.y1) throw new StoryError(`chữ "${text}" tràn xuống vùng phụ đề; đặt cao hơn hoặc ngắn lại`);
  return {layer: l, box, lines: lines.length};
}
function fitText(text, cx, topY, size, color, from, to, maxLines = 2) {
  for (let s = size; s >= 40; s -= 6) {
    try { const t = textLayer(nid('t'), text, cx, topY, s, color, from, to); if (t.lines <= maxLines) return t; } catch (e) { if (!(e instanceof StoryError)) throw e; }
  }
  return textLayer(nid('t'), text, cx, topY, 40, color, from, to);
}
function arrowLayer(id, [x1, y1, x2, y2], from, to, color) {
  const X1 = mx(x1), Y1 = my(y1), X2 = mx(x2), Y2 = my(y2);
  const w = Math.max(40, Math.hypot(X2 - X1, Y2 - Y1)), angle = Math.atan2(Y2 - Y1, X2 - X1);
  const l = {id, type: 'arrow', x: r2(X1), y: r2(Y1), w: r2(w), angle: r2(angle), lineWidth: 6, color, from: r2(from), to: r2(to),
    keys: [{t: r2(from), progress: 0.12}, {t: r2(Math.min(to, from + 0.5)), progress: 1}]};
  const pts = [[0, 0], [w, 0], [w / 2, -30], [w, 14], [w, -14]].map(([x, y]) => [X1 + x * Math.cos(angle) - y * Math.sin(angle), Y1 + x * Math.sin(angle) + y * Math.cos(angle)]);
  const box = {x0: Math.min(...pts.map(p => p[0])) - 8, y0: Math.min(...pts.map(p => p[1])) - 8, x1: Math.max(...pts.map(p => p[0])) + 8, y1: Math.max(...pts.map(p => p[1])) + 8};
  return {layer: l, box};
}
function underlineLayer(id, [x, y, len], from, to, color) {
  const X = mx(x), Y = my(y), w = Math.max(40, len * SX);
  const l = {id, type: 'underline', x: r2(X), y: r2(Y), w: r2(w), color, lineWidth: 7, from: r2(from), to: r2(to),
    keys: [{t: r2(from), progress: 0.12}, {t: r2(Math.min(to, from + 0.4)), progress: 1}]};
  return {layer: l, box: {x0: X - 8, y0: Y - 10, x1: X + w + 8, y1: Y + 10}};
}

const shots = [], sfx = [];
const addSfx = (time, kind, gain) => { if (time < total - 0.2 && !sfx.some(s => Math.abs(s.time - time) < 0.25)) sfx.push({time: r2(time), kind, gain}); };
const firstText = sc => (sc.beats[0].cap || sc.beats[0].say).slice(0, 80);

for (const [si, sc] of sb.scenes.entries()) {
  const start = r2(sceneStart[si]), end = si + 1 === sb.scenes.length ? r2(total) : r2(sceneEnd[si]), span = r2(end - start);
  const layers = [], regions = [], background = [];
  const place = (l, box, role, intent) => { layers.push(l); regions.push({id: `r-${l.id}`, role, layer_ids: [l.id], region: region(box), intent}); };
  let top = STAGE.y0; // dưới tiêu đề cảnh (nếu có): hình và chữ không được đè lên tiêu đề
  const placeImage = (l, role, intent) => { fitStage(l, span, top); place(l, envelope(l, span), role, intent); };
  if (sc.bg) {
    const id = nid('bg');
    layers.push({id, type: 'image', path: art[sc.bg].path, x: 0, y: 0, w: 1280, h: PLANE_H, from: 0, to: r2(span)});
    background.push(id);
  }
  if (sc.opener) {
    // Hook 3 giây: nền rực phủ kín, cả câu hook chữ thật to ngay khung hình đầu, nhân vật phóng đại đập vào khung.
    const o = sc.opener, id = nid('bg'), why = 'Hình minh hoạ câu hook, đập vào khung rồi nhún';
    layers.push({id, type: 'image', path: 'art/backdrop.png', x: 0, y: 0, w: 1280, h: PLANE_H, from: 0, to: r2(span)});
    background.push(id);
    const t = fitText(o.text, 640, my(0) + 40, 168, BACKDROP[o.backdrop][2], 0, span, 3);
    place(t.layer, t.box, 'information', 'Câu hook đọc được khi tắt tiếng');
    top = t.box.y1 + 20;
    const mid = ((top + STAGE.y1) / 2 - OY) / SY;
    const slam = (l, at) => {
      l.keys = [{t: r2(at), scaleX: 0.7, scaleY: 0.7}, {t: r2(at + 0.12), scaleX: 1.08, scaleY: 1.08}, {t: r2(at + 0.24), scaleX: 1, scaleY: 1}];
      let i = 0;
      for (let k = at + 0.28; k < Math.min(span - 0.1, at + 0.7); k += 0.07, i++) l.keys.push({t: r2(k), x: l.x + (i % 2 ? 12 : -12)});
      l.keys.push({t: r2(Math.min(span - 0.05, at + 0.76)), x: l.x});
      for (let k = at + 1.1, j = 0; k < span - 0.05; k += 0.35, j++) l.keys.push({t: r2(k), y: l.y + (j % 2 ? 0 : -14)});
      l.motion = {role: 'actor', reason: why};
    };
    const a = imageLayer(nid('actor'), o.actor, mx(o.prop ? 280 : 500), my(mid), (o.prop ? 540 : 860) * SX, 0, span, 'none', 'none', 'actor', why);
    if (o.prop) { const cap = (STAGE.y1 - top) * 0.92 / art[o.actor].aspect; if (a.w > cap) Object.assign(a, {x: a.x + (a.w - cap) / 2, w: cap, h: cap * art[o.actor].aspect, pivotX: cap / 2, pivotY: cap * art[o.actor].aspect / 2, y: my(mid) - cap * art[o.actor].aspect / 2}); }
    slam(a, 0);
    placeImage(a, 'actor', 'Nhân vật phóng đại diễn câu hook');
    addSfx(start + 0.05, 'pop', 0.3);
    if (o.prop) {
      const at = Math.min(0.9, span * 0.35), p = imageLayer(nid('prop'), o.prop, mx(745), my(mid), 470 * SX, at, span, 'none', 'none', 'prop', why);
      slam(p, at);
      placeImage(p, 'prop', 'Vế thứ hai của câu hook');
      addSfx(start + at + 0.03, 'tap', 0.3);
    }
  } else if (sc.hook) {
    // Cảnh hook: dòng cố định + tên thuật ngữ to + nhân vật phản ứng mạnh + vật lạ bay vào (giây 0,5) + câu chọc tò mò.
    const h = sc.hook, side = h.side || 'right', dir = side === 'right' ? 1 : -1;
    const kick = fitText(style === 'B3' ? 'MỖI NGÀY MỘT THUẬT NGỮ TRENDING' : 'Mỗi ngày một thuật ngữ trending', 640, my(0), 52, LOOK.accent, 0, span, 1);
    place(kick.layer, kick.box, 'information', 'Dòng cố định của kênh, đọc được khi tắt tiếng');
    const name = fitText(sb.term.toUpperCase(), 640, kick.box.y1 + 18, 168, LOOK.ink, 0, span, 2);
    place(name.layer, name.box, 'information', 'Tên thuật ngữ to ngay khung hình đầu');
    top = name.box.y1 + 16;
    const actor = imageLayer(nid('actor'), h.actor, mx(500 - dir * 110), my(820), 540 * SX, 0, span, 'pop', 'none', 'actor', 'Nhân vật phản ứng với vật lạ');
    // nhân vật: hiện ngay, bị đập trúng thì rung, sau đó nhún nhẹ
    actor.keys = [{t: 0, scaleX: 0.9, scaleY: 0.9}, {t: 0.25, scaleX: 1.04, scaleY: 1.04}, {t: 0.4, scaleX: 1, scaleY: 1}];
    let i = 0;
    for (let t = 0.62; t < Math.min(span, 1.4); t += 0.07, i++) actor.keys.push({t: r2(t), x: actor.x + (i % 2 ? 10 : -10)});
    actor.keys.push({t: r2(Math.min(span, 1.48)), x: actor.x});
    for (let t = 1.85, j = 0; t < span - 0.05; t += 0.4, j++) actor.keys.push({t: r2(t), y: actor.y + (j % 2 ? 0 : -9)});
    actor.motion = {role: 'actor', reason: 'Phản ứng sốc khi vật lạ đập trúng, rồi thở dốc'};
    placeImage(actor, 'actor', 'Nhân vật mở đầu phóng to, phản ứng mạnh');
    const pop = imageLayer(nid('pop'), h.pop, mx(500 + dir * 260), my(1010), 400 * SX, 0.5, span, 'none', 'none', 'prop', 'Vật lạ bay vào');
    pop.keys = [{t: 0.5, x: pop.x + dir * 120, scaleX: 0.5, scaleY: 0.5, angle: dir * 0.5}, {t: 0.66, x: pop.x - dir * 30, scaleX: 1.12, scaleY: 1.12, angle: -dir * 0.12}, {t: 0.82, x: pop.x, scaleX: 1, scaleY: 1, angle: 0}];
    for (let t = 1.2, j = 0; t < span - 0.05; t += 0.55, j++) pop.keys.push({t: r2(t), angle: j % 2 ? 0.06 : -0.06});
    pop.motion = {role: 'prop', reason: 'Vật lạ bay vào đập trúng nhân vật'};
    placeImage(pop, 'prop', 'Vật lạ gây tò mò');
    const actorBottom = Math.max(...layers.filter(l => l.type === 'image').map(l => envelope({...l, aspect: l.h / l.w}, span).y1));
    const label = fitText(h.label, 640, Math.min(actorBottom + 18 + 76 * 0.38, SAFE.y1 - 76 * 1.3), 76, LOOK.accent, Math.min(span - 0.3, 1.0), span, 1);
    place(label.layer, label.box, 'information', 'Câu chọc tò mò');
    addSfx(start + 0.05, 'pop', 0.2); addSfx(start + 0.55, 'tap', 0.3); addSfx(start + 0.68, 'pop', 0.28); addSfx(start + 1.0, 'paper', 0.18);
  } else if (sc.outro) {
    const kick = fitText(style === 'B3' ? 'MỖI NGÀY MỘT THUẬT NGỮ TRENDING' : 'Mỗi ngày một thuật ngữ trending', 640, my(0), 52, LOOK.accent, 0, span, 1);
    place(kick.layer, kick.box, 'information', 'Dòng cố định của kênh');
    const name = fitText(sb.term.toUpperCase(), 640, kick.box.y1 + 18, 150, LOOK.ink, 0, span, 2);
    place(name.layer, name.box, 'information', 'Nhắc lại tên thuật ngữ');
    top = name.box.y1 + 16;
    // Vừa khít giữa tên thuật ngữ và địa chỉ web, không che chữ.
    const who = sc.actor || HOOK.actor, room = my(1170) - 40 - top, w = Math.min(500 * SX, (room - 24) / art[who].aspect);
    const actor = imageLayer(nid('actor'), who, mx(500), top + room / 2, w, 0, span, 'pop', 'bob', 'actor', 'Nhân vật chào tạm biệt');
    placeImage(actor, 'actor', 'Nhân vật mở đầu quay lại ở cảnh cuối');
    const site = fitText('topkhoahoc.online', 640, my(1170), 84, LOOK.accent, 0.3, span, 1);
    place(site.layer, site.box, 'information', 'Địa chỉ đọc bài đầy đủ');
    const ul = underlineLayer(nid('ul'), [(site.box.x0 - OX) / SX, (site.box.y1 - OY) / SY + 4, (site.box.x1 - site.box.x0) / SX], 0.6, span, LOOK.accent);
    place(ul.layer, ul.box, 'information', 'Gạch chân địa chỉ');
    addSfx(start + 0.05, 'chime', 0.18);
  } else {
    let lastSfxBeat = -1;
    if (sc.title) {
      const t = fitText(sc.title, 640, my(0), 84, sc.title_color === 'accent' ? LOOK.accent : LOOK.ink, 0, span, 2);
      place(t.layer, t.box, 'information', `Tiêu đề cảnh: ${sc.title}`);
      top = t.box.y1 + 24;
    }
    // Hình trước, chữ sau: chữ nhãn đè lên hình thì dời xuống dưới (hoặc lên trên) hình đó.
    const order = [...sc.items].sort((a, b) => (a.draw ? 0 : 1) - (b.draw ? 0 : 1));
    const shown = [];
    const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    const together = (a, b) => (a.from ?? 0) < (b.to ?? span) && (b.from ?? 0) < (a.to ?? span);
    for (const it of order) {
      const from = beatAt(si, it.beat ?? 0);
      const to = it.until !== undefined && it.until + 1 < sc.beats.length ? beatAt(si, it.until + 1) : span;
      const color = it.color === 'accent' ? LOOK.accent : LOOK.ink;
      const intent = `${firstText(sc)}`.slice(0, 90).padEnd(14, '.');
      if (it.draw) {
        const l = imageLayer(nid(it.draw), it.draw, mx(it.x), my(it.y), it.w * SX, from, to, it.enter || 'pop', it.move || 'none', it.role || 'actor', (it.why || `Minh hoạ: ${firstText(sc)}`).slice(0, 140));
        placeImage(l, it.role === 'prop' ? 'prop' : 'actor', intent);
        shown.push({layer: l, box: envelope(l, span)});
      } else if (it.text !== undefined) {
        const size = Math.round((it.size || 64) * SX);
        const y0 = Math.max(top + Math.round(size * 0.38), my(it.y));
        let t = fitText(it.text, mx(it.x), y0, size, color, from, to, 3);
        // Chỉ dời khi chữ che đáng kể một hình hay chữ khác đang hiện cùng lúc; thử dưới / trên vật bị che.
        const area = b => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
        const cover = (a, b) => area({x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1)}) / Math.max(1, area(a));
        const bad = c => shown.some(o => together(c.layer, o.layer) && cover(c.box, o.box) > (o.text ? 0.02 : 0.15));
        if (bad(t)) {
          const h = t.box.y1 - t.box.y0, tries = [];
          for (const o of shown) if (together(t.layer, o.layer) && cover(t.box, o.box) > 0.02) tries.push(o.box.y1 + 18 + size * 0.38, o.box.y0 - 18 - h + size * 0.38);
          for (let d = 50; d <= 700; d += 50) tries.push(y0 + d, y0 - d);
          // không chỗ nào trống hẳn thì chọn chỗ ít che nhất (che chữ khác tệ hơn che hình)
          const score = c => shown.reduce((a, o) => a + (together(c.layer, o.layer) ? cover(c.box, o.box) * (o.text ? 5 : 1) : 0), 0);
          let best = t, bestScore = score(t);
          for (const y of tries) {
            if (y - size * 0.38 < top || y - size * 0.38 + h > SAFE.y1 - 4) continue;
            const c = fitText(it.text, mx(it.x), y, t.layer.size, color, from, to, 3);
            if (!bad(c)) { best = c; break; }
            const sc = score(c);
            if (sc < bestScore - 1e-6) { best = c; bestScore = sc; }
          }
          t = best;
        }
        shown.push({layer: t.layer, box: t.box, text: true});
        place(t.layer, t.box, 'information', intent);
      } else if (it.arrow) {
        const a = arrowLayer(nid('arrow'), it.arrow, from, to, it.color === 'ink' ? LOOK.ink : LOOK.accent);
        place(a.layer, a.box, 'information', intent);
      } else if (it.underline) {
        const u = underlineLayer(nid('ul'), it.underline, from, to, it.color === 'ink' ? LOOK.ink : LOOK.accent);
        place(u.layer, u.box, 'information', intent);
      }
      if ((it.beat ?? 0) > 0 && it.beat !== lastSfxBeat) { addSfx(start + from + 0.02, it.draw ? 'pop' : 'paper', it.draw ? 0.14 : 0.12); lastSfxBeat = it.beat; }
    }
    addSfx(start + 0.03, 'paper', 0.12);
  }
  for (const l of layers) { delete l.aspect; if (l.to >= span - 0.01) delete l.to; else if (l.to !== undefined && l.to <= (l.from || 0)) throw new StoryError(`hình ${l.id} hiện 0 giây (beat/until sai)`); if (!l.from) delete l.from; }
  shots.push({id: `scene-${si + 1}`, start: r2(start), end: r2(end), layers,
    portrait: {intent: `Cảnh ${si + 1}: ${firstText(sc)}`.padEnd(14, '.'), ...(background.length ? {background_ids: background} : {}), regions}});
}
shots.at(-1).end = r2(total);

fs.copyFileSync(path.join(out, 'assets', 'vo.mp3'), path.join(proj, 'vo.mp3'));
fs.copyFileSync(path.join(SKILL, 'assets/b-audio-library/audio', style === 'B3' ? 'rubberduck-general-100-2/sfx100v2_loop_ambient_01.ogg' : 'kresiek-amb-outside/amb_outdoor1_loop.ogg'), path.join(proj, 'ambience.ogg'));
const project = {
  version: 1, style, width: W, height: H, fps: 30,
  voice: {path: 'vo.mp3', lead: 0, tail: TAIL},
  ...(LOOK.font ? {font: `fonts/${path.basename(LOOK.font)}`} : {}),
  captions, shots, sfx: sfx.sort((a, b) => a.time - b.time),
  // Renderer B1–B3 bắt buộc một lớp tiếng nền liên tục rất nhỏ (không phải nhạc nền), lấy từ thư viện CC0 của skill.
  ambience: [{path: 'ambience.ogg',
    start: 0, end: Math.floor(total * 1000) / 1000, gain: 0.035, loop: true, fadeIn: 0.5, fadeOut: 1}],
  metadata: {source: 'topkhoahoc video/stickman.mjs', term: sb.term, slug: sb.slug, style_reason: sb.style_reason || ''},
};
if (LOOK.font) fs.copyFileSync(LOOK.font, path.join(proj, 'fonts', path.basename(LOOK.font)));
const file = path.join(proj, 'project.json');
fs.writeFileSync(file, JSON.stringify(project, null, 1));
console.log(`project.json: ${style}, ${shots.length} cảnh, ${captions.length} dòng phụ đề, ${r2(total)} s`);

const STORY = /portrait|principal picture|Text token|caption|safe area|frame edge|observable ink|hidden|glyph/i;
try {
  const p = loadProject(file);
  if (process.argv.includes('--peek')) {
    // Xem nhanh bố cục: vẽ khung hình ở giữa và gần cuối mỗi cảnh thành <out>/peek.png, không render, không kiểm tra chuyển động.
    const {painter} = await mod('autopilot-render.mjs');
    const draw = await painter(p, {boundedAssets: true}), tiles = [];
    for (const s of p.shots) for (const f of [0.45, 0.92]) {
      const t = s.start + (s.end - s.start) * f;
      await draw.prepare([t]);
      const png = await draw(t).encode('png');
      tiles.push(await sharp(png).resize(270).png().toBuffer());
    }
    const cols = 8, rows = Math.ceil(tiles.length / cols), th = Math.round(270 * H / W);
    await sharp({create: {width: 270 * cols, height: th * rows, channels: 3, background: '#000'}})
      .composite(tiles.map((input, i) => ({input, left: (i % cols) * 270, top: Math.floor(i / cols) * th}))).png().toFile(path.join(out, 'peek.png'));
    console.log(`Xem nhanh: ${path.join(out, 'peek.png')}`);
    process.exit(0);
  }
  const res = await render(p, {full: true, replace: true});
  const film = res.output || path.join(proj, 'output', 'film.mp4');
  fs.copyFileSync(film, path.join(out, 'video.mp4'));
  console.log(`Đã render: ${path.join(out, 'video.mp4')}`);
} catch (e) {
  console.error(`LỖI render: ${e.message}`);
  process.exit(e instanceof StoryError || STORY.test(e.message) ? 2 : 1);
}
