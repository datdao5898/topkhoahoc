// Vẽ video kiểu B9 "bảng trắng" từ lịch nét <out>/.vo/plan.json (do video/whiteboard.py tạo) -> <out>/video.mp4.
//   node video/whiteboard.mjs <thư mục ra> [--peek]   (--peek: ghép vài khung hình mỗi cảnh thành <out>/peek.png)
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';

const SKILL = process.env.STICKMAN_SKILL || path.join(process.env.USERPROFILE || '', '.claude/skills/directing-stickman-videos');
const {createCanvas} = createRequire(path.join(SKILL, 'package.json'))('@napi-rs/canvas');
const out = path.resolve(process.argv[2] || '');
const P = JSON.parse(fs.readFileSync(path.join(out, '.vo', 'plan.json'), 'utf8'));
const {w: W, h: H, fps} = P;
const BLUE = '#4A86E8';
const smooth = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

function line(ctx, pts, a, b, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]);
  for (let i = a + 1; i <= b; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}
function paintFill(ctx, f) {
  ctx.save();
  for (const h of f.holes) { ctx.beginPath(); ctx.rect(0, 0, W, H); h.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip('evenodd'); }
  ctx.globalCompositeOperation = 'multiply'; // không lấp mất nét mực đã vẽ
  ctx.beginPath();
  for (const p of f.polys) { p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  ctx.fillStyle = f.color; ctx.fill(); ctx.restore();
}

// Một cảnh = lớp nền (0) + mỗi hình bị kéo / xoá một lớp riêng. Chỉ vẽ thêm phần nét mới ở từng khung hình.
class Scene {
  constructor(s) {
    this.s = s; this.layers = [];
    const n = Math.max(0, ...s.strokes.map(k => k.layer));
    for (let i = 0; i <= n; i++) this.layers.push(createCanvas(W, H));
    this.ctx = this.layers.map(c => c.getContext('2d'));
    for (const k of s.still) line(this.ctx[0], k.pts, 0, k.pts.length - 1, k.color, k.width);
    this.done = s.strokes.map(() => 0); this.next = 0; this.fill = 0;
  }
  // vẽ tới thời điểm t; trả về true nếu có nét mới
  advance(t) {
    let changed = false;
    for (let i = this.next; i < this.s.strokes.length; i++) {
      const k = this.s.strokes[i];
      if (k.t[0] > t) break;
      while (this.fill < this.s.fills.length && this.s.fills[this.fill].t <= k.t[0] + 1e-6) { paintFill(this.ctx[this.s.fills[this.fill].layer], this.s.fills[this.fill]); this.fill++; }
      const n = k.pts.length - 1, u = smooth((t - k.t[0]) / (k.t[1] - k.t[0])), to = Math.max(1, Math.round(n * (0.35 * (t - k.t[0]) / (k.t[1] - k.t[0]) + 0.65 * u))), b = t >= k.t[1] ? n : Math.min(n, to);
      if (b > this.done[i]) { line(this.ctx[k.layer], k.pts, this.done[i], b, k.color, k.width); this.done[i] = b; changed = true; }
      if (t >= k.t[1] && i === this.next) this.next++;
    }
    while (this.fill < this.s.fills.length && this.s.fills[this.fill].t <= t) { paintFill(this.ctx[this.s.fills[this.fill].layer], this.s.fills[this.fill]); this.fill++; changed = true; }
    return changed;
  }
  busy(t) { return this.s.ops.some(o => t >= o.t[0] - 0.05 && t <= o.t.at(-1) + 0.05); }
  paint(ctx, t) {
    const off = {}, gone = {}; let ui = null;
    for (const o of this.s.ops) {
      if (t < o.t[0]) continue;
      if (o.kind === 'delete') { if (t >= o.t[1]) gone[o.layer] = true; else ui = {box: o.box, d: off[o.layer] || [0, 0]}; continue; }
      const u = smooth((t - o.t[1]) / (o.t[2] - o.t[1]));
      const d = [o.d[0] * u, o.d[1] * u];
      off[o.layer] = d;
      if (t < o.t[3]) ui = {box: o.box, d, cursor: true, come: Math.min(1, (t - o.t[0]) / 0.18)};
    }
    this.layers.forEach((c, i) => { if (!gone[i]) ctx.drawImage(c, ...(off[i] || [0, 0]).map(Math.round)); });
    if (!ui) return;
    const [x0, y0, x1, y1] = ui.box.map((v, i) => v + ui.d[i % 2]);
    ctx.strokeStyle = BLUE; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = '#ffffff';
    for (const x of [x0, (x0 + x1) / 2, x1]) for (const y of [y0, (y0 + y1) / 2, y1]) {
      if (x === (x0 + x1) / 2 && y === (y0 + y1) / 2) continue;
      ctx.fillRect(x - 8, y - 8, 16, 16); ctx.strokeRect(x - 8, y - 8, 16, 16);
    }
    if (ui.cursor) {
      const k = 1 - smooth(ui.come), cx = (x0 + x1) / 2 + 90 * k, cy = (y0 + y1) / 2 + 120 * k;
      ctx.beginPath(); [[0, 0], [0, 50], [12, 39], [21, 59], [31, 54], [22, 35], [38, 34]].forEach(([x, y], i) => i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)); ctx.closePath();
      ctx.fillStyle = '#161616'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill();
    }
  }
}
const caps = P.captions.map(c => { // vẽ sẵn từng dòng phụ đề
  const cv = createCanvas(W, 170), x = cv.getContext('2d'); x.translate(0, -1440);
  for (const p of c.strokes) line(x, p, 0, p.length - 1, P.cap.color, P.cap.width);
  return cv;
});
const frame = createCanvas(W, H), fx = frame.getContext('2d');
function compose(sc, t) {
  fx.fillStyle = P.bg; fx.fillRect(0, 0, W, H);
  sc.paint(fx, t);
  const i = P.captions.findIndex(c => t >= c.start && t < c.end);
  if (i >= 0) fx.drawImage(caps[i], 0, 1440);
  return i;
}

if (process.argv.includes('--peek')) {
  const cols = 8, tw = 270, th = 480, at = [0.3, 0.97], n = P.scenes.length * at.length;
  const sheet = createCanvas(cols * tw, Math.ceil(n / cols) * th), sx = sheet.getContext('2d');
  P.scenes.forEach((s, si) => { const sc = new Scene(s); at.forEach((f, j) => { const t = s.start + (s.end - s.start) * f, k = si * at.length + j; sc.advance(t); compose(sc, t); sx.drawImage(frame, (k % cols) * tw, Math.floor(k / cols) * th, tw - 2, th - 2); }); });
  fs.writeFileSync(path.join(out, 'peek.png'), sheet.toBuffer('image/png'));
  console.log(`Xem nhanh: ${path.join(out, 'peek.png')}`);
  process.exit(0);
}

const tmp = path.join(out, '.vo', 'render.mp4');
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-',
  '-i', path.join(out, 'assets', 'vo.mp3'), '-i', path.join(out, '.vo', 'sfx.wav'),
  '-filter_complex', `[1:a]apad,aresample=48000[v];[2:a]aresample=48000[s];[v][s]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89,pan=stereo|c0=c0|c1=c0[a]`,
  '-map', '0:v', '-map', '[a]', '-t', String(P.total), '-vf', 'scale=out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp], {stdio: ['pipe', 'inherit', 'inherit']});
const closed = once(ff, 'close');
ff.stdin.on('error', () => {});
const frames = Math.round(P.total * fps);
let cur = -1, sc = null, last = -2, buf = null;
for (let i = 0; i < frames; i++) {
  const t = i / fps;
  let si = P.scenes.findIndex(s => t < s.end); if (si < 0) si = P.scenes.length - 1;
  const fresh = si !== cur;
  if (fresh) { cur = si; sc = new Scene(P.scenes[si]); }
  const moved = sc.advance(t), cap = P.captions.findIndex(c => t >= c.start && t < c.end);
  if (fresh || moved || sc.busy(t) || cap !== last || !buf) { last = compose(sc, t); buf = Buffer.from(frame.data()); }
  if (!ff.stdin.write(buf)) await Promise.race([once(ff.stdin, 'drain'), closed]);
  if (ff.exitCode !== null) break;
}
ff.stdin.end();
const [code] = await closed;
if (code !== 0) { console.error(`LỖI render: ffmpeg mã ${code}`); process.exit(1); }
fs.renameSync(tmp, path.join(out, 'video.mp4'));
console.log(`Đã render: ${path.join(out, 'video.mp4')} (${frames} khung hình)`);
