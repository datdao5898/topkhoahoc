// Thư viện dựng video thuật ngữ kiểu "Vox" (mặc định từ 2026-12-01): giấy nhám, ảnh thật đen trắng cắt dán có băng keo,
// mẩu báo / mục từ điển có dải highlight vàng quét qua, timeline, con số chạy, khoanh đỏ, mũi tên vẽ tay.
// video/vox.py chèn nguyên file này vào compositions/vox.html rồi gọi VOX.build(tl, spec).
// Khung 1080×1920: thẻ chữ y 140–540, sân khấu #stage y 560–1420 (cao 860), phụ đề từ y 1450.
// Mọi chuyển động nằm trong một timeline GSAP (tua tới đâu cũng ra đúng hình), không dùng Math.random.
window.VOX = (function () {
  const SH = 860; // chiều cao sân khấu

  function build(tl, spec) {
    const stage = document.getElementById("stage");
    const txt = document.getElementById("txt");
    const END = spec.total;
    let seed = 11 + (spec.seed || 0);
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const tilt = (m) => (rnd() * 2 - 1) * (m || 2.5);

    // ---------- tiện ích ----------
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function div(cls, parent, html, css) {
      const e = document.createElement("div");
      e.className = cls;
      e.setAttribute("data-layout-allow-overlap", "");
      if (html !== undefined) e.innerHTML = html;
      if (css) Object.assign(e.style, css);
      (parent || stage).appendChild(e);
      return e;
    }
    // chữ có đoạn `mark` được bọc <span class="mk"> (dải highlight vàng quét qua)
    function marked(text, mark) {
      text = String(text || "");
      if (!mark) return esc(text);
      const i = text.toLowerCase().indexOf(String(mark).toLowerCase());
      if (i < 0) return esc(text);
      return esc(text.slice(0, i)) + `<span class="mk">${esc(text.slice(i, i + mark.length))}</span>` + esc(text.slice(i + mark.length));
    }
    function sweep(scope, t, d) {
      const els = scope.querySelectorAll(".mk");
      if (els.length) tl.fromTo(els, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: d || 0.6, ease: "power2.inOut", stagger: 0.25 }, t);
    }
    const src = (pid) => (spec.files || {})[pid] || `assets/photos/${pid}.jpg`;
    const isSvg = (pid) => src(pid).endsWith(".svg");
    function photo(parent, pid, w, h, o) {
      o = o || {};
      const c = div("ph" + (o.plain ? " plain" : ""), parent, "", { left: o.x + "px", top: o.y + "px", width: w + "px", height: h + "px", transform: `rotate(${o.rot ?? tilt()}deg)` });
      const img = document.createElement("img");
      img.src = src(pid); img.className = "im" + (isSvg(pid) ? " svg" : ""); img.alt = "";
      const fr = div("fr", c);
      fr.appendChild(img);
      div("ht", fr);
      if (!o.plain && o.tape !== false) {
        div("tape", c, "", { left: "-34px", top: "-18px", transform: `rotate(${-38 + tilt(6)}deg)` });
        div("tape", c, "", { right: "-34px", top: "-18px", transform: `rotate(${38 + tilt(6)}deg)` });
      }
      return { box: c, img };
    }
    function enter(el, t, kind) {
      const k = kind || "drop";
      if (t <= 0.01) { tl.set(el, { opacity: 1 }, 0); return; } // cảnh hook: hiện ngay từ khung hình đầu
      if (k === "drop") tl.fromTo(el, { opacity: 0, scale: 1.18, y: -30 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: "power3.out" }, t);
      else if (k === "left") tl.fromTo(el, { opacity: 0, x: -260 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t);
      else if (k === "right") tl.fromTo(el, { opacity: 0, x: 260 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t);
      else if (k === "up") tl.fromTo(el, { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t);
      else tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t);
    }
    function kenburns(img, t0, t1) {
      const z = rnd() > 0.5;
      tl.fromTo(img, { scale: z ? 1.02 : 1.14, xPercent: 0 }, { scale: z ? 1.14 : 1.02, xPercent: tilt(2), duration: Math.max(0.5, t1 - t0), ease: "none" }, t0);
    }
    const NS = "http://www.w3.org/2000/svg";
    function svg(parent, w, h, x, y) {
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", `0 0 ${w} ${h}`); s.setAttribute("width", w); s.setAttribute("height", h);
      s.setAttribute("data-layout-allow-overlap", "");
      Object.assign(s.style, { position: "absolute", left: x + "px", top: y + "px", overflow: "visible" });
      parent.appendChild(s);
      return s;
    }
    function stroke(s, d, o) {
      o = o || {};
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", o.c || "#e0331f");
      p.setAttribute("stroke-width", o.w || 9); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
      p.setAttribute("pathLength", 1); p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1;
      s.appendChild(p);
      return p;
    }
    function draw(p, t, d) { tl.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d || 0.5, ease: "power2.inOut" }, t); }
    // vòng khoanh tay đỏ (hơi lệch, vẽ chồng 1,15 vòng)
    function ring(parent, cx, cy, rx, ry, t) {
      const s = svg(parent, rx * 2 + 60, ry * 2 + 60, cx - rx - 30, cy - ry - 30);
      const a = rx + 30, b = ry + 30;
      const pts = [];
      for (let k = 0; k <= 46; k++) {
        const th = -0.6 + k / 40 * Math.PI * 2, wob = 1 + 0.05 * Math.sin(k * 1.7) + (k > 40 ? 0.06 : 0);
        pts.push(`${(a + Math.cos(th) * rx * wob).toFixed(1)} ${(b + Math.sin(th) * ry * wob).toFixed(1)}`);
      }
      draw(stroke(s, "M" + pts.join(" L"), { w: 10 }), t, 0.7);
    }
    function arrow(parent, x1, y1, x2, y2, t) {
      const s = svg(parent, 1080, SH, 0, 0);
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25, my = (y1 + y2) / 2 - (x2 - x1) * 0.25;
      draw(stroke(s, `M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`), t, 0.45);
      const ang = Math.atan2(y2 - my, x2 - mx), L = 34;
      const h = (da) => `${x2 + Math.cos(ang + Math.PI + da) * L} ${y2 + Math.sin(ang + Math.PI + da) * L}`;
      draw(stroke(s, `M${h(0.5)} L${x2} ${y2} L${h(-0.5)}`), t + 0.4, 0.2);
    }
    function sticker(parent, text, x, y, o) {
      o = o || {};
      const e = div("stk" + (o.red ? " red" : ""), parent, esc(text), { left: x + "px", top: y + "px", transform: `rotate(${o.rot ?? tilt(4)}deg)` });
      return e;
    }
    function stamp(parent, text, x, y, t, color) {
      const e = div("stamp", parent, esc(text), { left: x + "px", top: y + "px", color: color || "#e0331f", borderColor: color || "#e0331f" });
      tl.fromTo(e, { opacity: 0, scale: 2.2, rotation: -24 }, { opacity: 0.92, scale: 1, rotation: -10, duration: 0.28, ease: "power4.in" }, t);
      return e;
    }
    // con số chạy tăng dần: "25.000+", "70%", "1978"
    function counter(el, v, t, isYear) {
      const digits = v.replace(/\D/g, "");
      const ok = /^[^\d]*[\d.,]+[^\d]*$/.test(v) && digits.length > 0 && digits.length <= 7 && !isYear;
      if (!ok) { el.textContent = v; return; }
      const pre = v.match(/^[^\d]*/)[0], suf = v.match(/[^\d]*$/)[0], dots = /\d[.,]\d{3}/.test(v);
      const target = parseInt(digits, 10);
      const fmt = (n) => pre + (dots ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") : String(n)) + suf;
      const steps = 16;
      for (let k = 0; k <= steps; k++) tl.set(el, { textContent: fmt(Math.round(target * (k === steps ? 1 : 1 - Math.pow(1 - k / steps, 2)))) }, t + k * 0.055);
    }

    // ---------- thẻ chữ phía trên ----------
    // thẻ chữ của cảnh hook: tên thuật ngữ chữ Anton to hết bề ngang, nảy lên lúc giọng đọc tới tên
    function hookHeader(d, c, t1) {
      d.className = "hd hk " + c.color;
      let rows = String(c.title).split("\n"), pre = "";
      if (rows.length > 1 && /^từ hôm nay/i.test(rows[0].trim())) pre = rows.shift().trim();
      rows = rows.map((x) => x.toUpperCase());
      d.innerHTML = `<div class="k">${esc(c.kicker.toUpperCase())}</div>` + (pre ? `<div class="pre">${esc(pre)}</div>` : "") + `<div class="tm">${rows.map(esc).join("<br>")}</div>`;
      const em = Math.max(...rows.map((x) => [...x].reduce((a, ch) => a + (ch === " " ? 0.2 : /[MWƯƠ]/.test(ch.normalize("NFD")[0]) ? 0.62 : 0.48), 0)));
      const tm = d.querySelector(".tm");
      tm.style.fontSize = Math.floor(Math.min([290, 156, 106][rows.length - 1] || 100, 900 / em)) + "px";
      tl.set(d, { opacity: 1 }, 0);
      tl.fromTo(tm, { scale: 1 }, { scale: 1.12, duration: 0.12, ease: "power2.out" }, c.hit);
      tl.to(tm, { scale: 1, duration: 0.4, ease: "back.out(3)" }, c.hit + 0.12);
      tl.to(d, { opacity: 0, duration: 0.18 }, t1 - 0.18);
    }
    function header(id, c, t0, t1, hook) {
      const d = div("hd", txt); d.id = id;
      if (c.color) { hookHeader(d, c, t1); return; }
      const lines = String(c.title || "").split("\n");
      // chữ hoa hai dấu (Ố, Ấ, Ể…) cao hơn khung dòng: chừa thêm chỗ phía trên
      const tl_ = (s) => "tl" + (/[ẤẦẨẪẮẰẲẴẾỀỂỄỐỒỔỖ]/.test(String(s).normalize("NFC")) ? " hi" : "");
      let title;
      if (c.big) title = `<div class="t big" style="font-size:${c.size}px"><div class="${tl_(c.title)}"><div class="tli"><span class="mk">${esc(c.title)}</span></div></div></div>`;
      else title = `<div class="t" style="font-size:${c.size}px">${lines.map((l, i) => `<div class="${tl_(l)}"><div class="tli">${i === lines.length - 1 && lines.length > 1 ? `<span class="mk">${esc(l)}</span>` : esc(l)}</div></div>`).join("")}</div>`;
      d.innerHTML = (c.kicker ? `<div class="k"><i></i>${esc(c.kicker.toUpperCase())}</div>` : "") + title + (c.sub ? `<div class="s">${esc(c.sub)}</div>` : "") +
        (c.subs || []).map((x, i) => `<div class="s2">${esc(x.text)}</div>`).join("");
      if (hook) {
        tl.set(d, { opacity: 1 }, 0);
        tl.set(d.querySelectorAll(".mk"), { backgroundSize: "100% 100%" }, 0);
      } else {
        tl.set(d, { opacity: 1 }, t0);
        if (c.kicker) tl.fromTo(d.querySelector(".k"), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, t0);
        tl.fromTo(d.querySelectorAll(".tli"), { yPercent: 135 }, { yPercent: 0, duration: 0.55, ease: "power4.out", stagger: 0.08 }, t0 + 0.05);
        sweep(d, t0 + (c.big ? 0.45 : 0.5), c.big ? 0.5 : 0.45);
        if (c.sub) tl.fromTo(d.querySelector(".s"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, t0 + 0.35);
      }
      (c.subs || []).forEach((x, i) => tl.fromTo(d.querySelectorAll(".s2")[i], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, x.t));
      if (t1 < END) tl.to(d, { opacity: 0, duration: 0.18 }, t1 - 0.18);
    }

    // ---------- các loại cảnh ----------
    // Mỗi hàm nhận (g, sc, t0, t1): g là khung cảnh (1080×860, toạ độ tính từ đỉnh sân khấu).
    const S = {};
    // Mở đầu: nền màu phủ kín có tia xoay, nhân vật cắt dán to, vật lạ bay vào va trúng ở giây 0,5, cả khung rung.
    S.hook = (g, sc, t0, t1) => {
      const HIT = 0.5, left = sc.side === "left", s = left ? -1 : 1;
      const bg = div("hkbg " + sc.color, g);
      const ray = div("ray", bg);
      div("hkdot", bg);
      tl.fromTo(ray, { rotation: 0 }, { rotation: 30, duration: t1, ease: "none" }, 0);
      const all = div("hkall", g, "", { position: "absolute", inset: 0 });
      const cut = (pid, w, x, y) => {
        const c = div("cut", all, "", { left: x + "px", top: y + "px", width: w + "px", height: w + "px" });
        const img = document.createElement("img");
        img.src = src(pid); img.alt = ""; c.appendChild(img);
        return c;
      };
      const PX = left ? 20 : 620, PY = 330, PW = 440;
      // tên thuật ngữ nhiều dòng thì nhân vật nhỏ và thấp xuống để không đè chữ
      const [HW, HY] = [[860, 45], [780, 110], [740, 140]][(sc.rows || 1) - 1];
      const hero = cut(sc.photo, HW, left ? 1040 - HW : 40, HY);
      // tia va chạm nằm giữa nhân vật và vật bay vào
      const b = svg(all, 620, 620, PX + PW / 2 - 310, PY + PW / 2 - 310), pts = [];
      for (let k = 0; k < 28; k++) { const R = k % 2 ? 190 : 270 + rnd() * 40, a = k / 28 * Math.PI * 2; pts.push(`${(310 + Math.cos(a) * R).toFixed(1)},${(310 + Math.sin(a) * R).toFixed(1)}`); }
      const star = document.createElementNS(NS, "polygon");
      star.setAttribute("points", pts.join(" ")); star.setAttribute("fill", sc.color === "red" ? "#ffd23f" : "#d9321e");
      star.setAttribute("stroke", "#16130f"); star.setAttribute("stroke-width", 10); star.setAttribute("stroke-linejoin", "round");
      b.appendChild(star);
      const pop = cut(sc.pop, PW, PX, PY);
      // nhân vật có mặt từ khung hình đầu, dập nhẹ vào khung
      tl.fromTo(hero, { scale: 1.12, rotation: -3 * s, transformOrigin: "50% 0%" }, { scale: 1, rotation: 0, duration: 0.35, ease: "power3.out" }, 0);
      tl.set(hero, { transformOrigin: "50% 80%" }, 0.36);
      tl.fromTo(pop, { opacity: 0, x: 620 * s, y: -420, scale: 1.9, rotation: 70 * s }, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 8 * s, duration: 0.3, ease: "power3.in" }, HIT - 0.3);
      tl.fromTo(b, { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2.5)" }, HIT);
      tl.to(hero, { rotation: -7 * s, x: -30 * s, duration: 0.1, ease: "power3.out" }, HIT);
      tl.to(hero, { rotation: 0, x: 0, duration: 0.5, ease: "elastic.out(1,0.4)" }, HIT + 0.1);
      [[26, -18], [-22, 16], [16, 10], [-10, -8], [5, 4], [0, 0]].forEach(([x, y], k) => tl.to(all, { x, y, duration: 0.05, ease: "none" }, HIT + k * 0.05));
      // sau cú va: nhúc nhích kiểu hoạt hình giấy cho tới hết cảnh
      for (let t = HIT + 0.7, k = 0; t < t1 - 0.1; t += 0.22, k++) {
        tl.set(hero, { rotation: k % 2 ? 1.1 : -1.1 }, t);
        tl.set(pop, { rotation: 8 * s + (k % 2 ? -4 : 4) }, t);
        tl.set(b, { rotation: k % 2 ? 5 : -5 }, t);
      }
      const lab = div("hklab", g, esc(sc.label), { left: "540px", top: "752px" });
      tl.set(lab, { xPercent: -50 }, 0);
      tl.fromTo(lab, { opacity: 0, scale: 2, rotation: 8 }, { opacity: 1, scale: 1, rotation: -2.5, duration: 0.22, ease: "power4.in" }, 0.85);
    };
    S.photo = (g, sc, t0, t1) => {
      const W = 840, H = sc.label ? 660 : 720, x = 120, y = 40;
      const p = photo(g, sc.photo, W, H, { x, y });
      enter(p.box, t0, "drop");
      kenburns(p.img, t0, t1);
      if (sc.circle) ring(g, x + W / 2, y + H * 0.45, W * 0.27, H * 0.27, t0 + 0.6);
      if (sc.label) {
        const s = sticker(g, sc.label, 70, y + H - 10);
        enter(s, t0 + 0.55, "left");
        if (!sc.circle) arrow(g, 520, y + H + 40, 640, y + H * 0.62, t0 + 0.8);
      }
    };
    S.clip = (g, sc, t0, t1) => {
      const c = div("clip", g, "", { transform: `rotate(${tilt(1.6)}deg)` });
      const pts = [];
      for (let k = 0; k <= 25; k++) pts.push(`${k * 4}% ${(rnd() * 1.3).toFixed(2)}%`);
      for (let k = 25; k >= 0; k--) pts.push(`${k * 4}% ${(98.7 + rnd() * 1.3).toFixed(2)}%`);
      const cin = div("cin", c, "", { clipPath: `polygon(${pts.join(",")})` });
      cin.innerHTML = `<div class="src"><b></b>${esc((sc.source || "GHI CHÉP").toUpperCase())}</div>` +
        (sc.photo ? `<div class="cimg"><img class="im${isSvg(sc.photo) ? " svg" : ""}" src="${src(sc.photo)}" alt=""><div class="ht"></div></div>` : "") +
        (sc.head ? `<div class="chd">${esc(sc.head)}</div>` : "") + `<div class="cb">${marked(sc.text, sc.mark)}</div>`;
      enter(c, t0, "up");
      tl.fromTo(c, { scale: 1 }, { scale: 1.05, duration: Math.max(0.5, t1 - t0), ease: "none" }, t0 + 0.45);
      const im = c.querySelector(".im");
      if (im) kenburns(im, t0, t1);
      sweep(c, t0 + Math.min(1.4, (t1 - t0) * 0.35), 0.8);
    };
    S.word = (g, sc, t0, t1) => {
      if (sc.photo) { const p = photo(g, sc.photo, 330, 330, { x: 660, y: 0, rot: 6 }); enter(p.box, t0 + 0.2, "right"); kenburns(p.img, t0, t1); }
      const w = String(sc.word || "");
      const fs = Math.min(118, Math.floor(1500 / Math.max(6, w.length)));
      const c = div("dict", g, `<div class="dw" style="font-size:${fs}px">${esc(w)}</div>` +
        `<div class="dp">${sc.pron ? `<span class="pr">${esc(sc.pron)}</span>` : ""}${sc.kind ? `<span class="kd">${esc(sc.kind)}</span>` : ""}</div>` +
        `<div class="dr"></div><div class="dd"><b>1.</b> ${marked(sc.def, sc.mark)}</div>`, { transform: `rotate(${tilt(1.5)}deg)`, top: sc.photo ? "250px" : "90px" });
      enter(c, t0, "drop");
      sweep(c, t0 + Math.min(1.3, (t1 - t0) * 0.4), 0.8);
    };
    S.quote = (g, sc, t0, t1) => {
      if (sc.photo) { const p = photo(g, sc.photo, 300, 300, { x: 700, y: 0, rot: 5 }); enter(p.box, t0 + 0.15, "right"); kenburns(p.img, t0, t1); }
      const q = div("quote", g, `<div class="qm">“</div><div class="qt">${marked(sc.text, sc.mark)}</div>` + (sc.by ? `<div class="qb">— ${esc(sc.by)}</div>` : ""), { top: sc.photo ? "230px" : "60px" });
      enter(q, t0, "left");
      sweep(q, t0 + Math.min(1.4, (t1 - t0) * 0.4), 0.8);
    };
    S.stat = (g, sc, t0, t1) => {
      if (sc.photo) {
        const p = photo(g, sc.photo, 1000, 820, { x: 40, y: 20, rot: 0, plain: true });
        p.box.classList.add("dim");
        enter(p.box, t0, "fade"); kenburns(p.img, t0, t1);
      }
      const v = String(sc.value || "");
      const fs = Math.min(300, Math.floor(1500 / Math.max(3, v.length)));
      const n = div("num", g, `<span class="nb"></span><span class="nv"></span>`, { fontSize: fs + "px" });
      const nv = n.querySelector(".nv");
      nv.textContent = v;
      enter(n, t0 + 0.1, "drop");
      counter(nv, v, t0 + 0.15, /^(1[89]|20)\d\d$/.test(v));
      tl.fromTo(n.querySelector(".nb"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, t0 + 1.0);
      if (sc.label) { const l = div("nlab", g, marked(sc.label, sc.mark)); enter(l, t0 + 0.6, "up"); sweep(l, t0 + 1.3, 0.6); }
    };
    S.timeline = (g, sc, t0, t1) => {
      const items = sc.items || [], n = items.length, D = t1 - t0;
      const gap = Math.min(250, (SH - 80) / n), top = 40 + (SH - 80 - gap * n) / 2;
      const ln = div("tln", g, "", { top: top + 30 + "px", height: gap * (n - 1) + "px" });
      tl.fromTo(ln, { scaleY: 0 }, { scaleY: 1, duration: Math.max(0.6, D * 0.75), ease: "none" }, t0 + 0.2);
      items.forEach((it, k) => {
        const tk = t0 + 0.2 + Math.max(0.5, D - 0.8) * k / n;
        const y = top + gap * k;
        const row = div("tlr", g, `<div class="tld"></div><div class="tly">${esc(it.year)}</div><div class="tll">${marked(it.label, it.mark)}</div>`, { top: y + "px", width: it.photo ? "560px" : "800px" });
        enter(row, tk, "left");
        sweep(row, tk + 0.4, 0.5);
        if (it.photo) { const p = photo(g, it.photo, Math.min(240, gap - 20), Math.min(240, gap - 20), { x: 780, y: y - 6, rot: tilt(5) }); enter(p.box, tk + 0.15, "right"); kenburns(p.img, tk, t1); }
        if (k < n - 1) tl.to(row, { opacity: 0.45, duration: 0.3 }, t0 + 0.2 + Math.max(0.5, D - 0.8) * (k + 1) / n);
      });
    };
    S.versus = (g, sc, t0, t1) => {
      const D = t1 - t0;
      [["left", 50, 30, -3.5, 0], ["right", 570, 80, 3.5, 0.3]].forEach(([side, x, y, rot, delay]) => {
        const o = sc[side] || {};
        const card = div("vcard", g, "", { left: x + "px", top: y + "px", transform: `rotate(${rot}deg)` });
        if (o.photo) {
          const p = photo(card, o.photo, 440, 500, { x: 0, y: 0, rot: 0, plain: true });
          kenburns(p.img, t0, t1);
        } else div("vtxt", card, esc(o.big || o.label));
        div("vlab", card, esc(o.label));
        enter(card, t0 + D * delay, side);
        if (sc.win) {
          const won = sc.win === side, tw = t0 + D * 0.62;
          const s = svg(card, 440, 500, 0, 0);
          if (won) draw(stroke(s, "M110 270 L190 350 L340 170", { c: "#1f9d55", w: 26 }), tw, 0.35);
          else { draw(stroke(s, "M120 140 L320 360", { w: 26 }), tw, 0.2); draw(stroke(s, "M320 140 L120 360", { w: 26 }), tw + 0.2, 0.2); }
        }
      });
      const vs = div("vs", g, "VS");
      tl.fromTo(vs, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, t0 + D * 0.3 + 0.2);
    };
    S.chat = (g, sc, t0, t1) => {
      const msgs = sc.msgs || [], D = t1 - t0;
      const ph = div("phone", g, `<div class="pn"><i></i>${esc(sc.name || "Tin nhắn")}</div><div class="pm"></div>`, { transform: `rotate(${tilt(2)}deg)` });
      enter(ph, t0, "up");
      const box = ph.querySelector(".pm");
      msgs.forEach((m, k) => {
        const me = typeof m === "object" && m.me, text = typeof m === "object" ? m.text : m;
        const b = div("bub" + (me ? " me" : ""), box, esc(text));
        if (k === 0 && t0 <= 0.01) { tl.set(b, { opacity: 1 }, 0); return; }
        tl.fromTo(b, { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" }, t0 + 0.35 + Math.max(0.6, D - 1.0) * k / msgs.length);
      });
    };
    S.search = (g, sc, t0, t1) => {
      const q = String(sc.query || ""), D = t1 - t0;
      const bar = div("sbar", g, `<svg viewBox="0 0 48 48" width="56" height="56"><circle cx="20" cy="20" r="13" fill="none" stroke="#1d1a16" stroke-width="5"/><path d="M30 30 L43 43" stroke="#1d1a16" stroke-width="6" stroke-linecap="round"/></svg><span class="sq"></span><span class="caret"></span>`);
      enter(bar, t0, "drop");
      const sq = bar.querySelector(".sq"), typeEnd = Math.min(1.6, D * 0.4);
      const chars = [...q];
      chars.forEach((_, k) => tl.set(sq, { textContent: chars.slice(0, k + 1).join("") }, t0 + 0.3 + typeEnd * (k + 1) / chars.length));
      const caret = bar.querySelector(".caret");
      for (let t = t0 + 0.3; t < t1 - 0.2; t += 0.5) { tl.set(caret, { opacity: 1 }, t); tl.set(caret, { opacity: 0 }, t + 0.25); }
      (sc.results || []).forEach((r, k) => {
        const e = div("sres", g, `<div class="sl"></div><div class="st">${marked(r, sc.mark)}</div>`, { top: 210 + k * 200 + "px" });
        enter(e, t0 + 0.4 + typeEnd + k * 0.3, "up");
        if (k === 0) sweep(e, t0 + 1.0 + typeEnd, 0.6);
      });
    };
    S.list = (g, sc, t0, t1) => {
      const items = sc.items || [], n = items.length, D = t1 - t0;
      const gap = Math.min(205, (SH - 40) / n), top = 20 + (SH - 40 - gap * n) / 2;
      items.forEach((it, k) => {
        const tk = t0 + 0.2 + Math.max(0.5, D - 0.8) * k / n;
        const text = typeof it === "object" ? it.text : it;
        const row = div("note", g, `<div class="nn">${k + 1}</div><div class="nt">${marked(text, it.mark)}</div>`, { top: top + gap * k + "px", height: gap - 30 + "px", transform: `rotate(${k % 2 ? 1.2 : -1.2}deg)`, paddingRight: it.photo ? "230px" : "40px" });
        if (it.photo) { const p = photo(row, it.photo, gap - 50, gap - 50, { x: 860 - (gap - 50) - 20, y: 10, rot: 4, tape: false }); kenburns(p.img, tk, t1); }
        enter(row, tk, k % 2 ? "right" : "left");
        sweep(row, tk + 0.35, 0.45);
      });
    };
    S.outro = (g, sc, t0, t1) => {
      const ps = (spec.photos || []).slice(0, 3);
      const spots = [[50, 50, -8], [375, 20, 3], [700, 60, 8]];
      ps.forEach((pid, k) => {
        const [x, y, rot] = spots[k];
        const p = photo(g, pid, 330, 330, { x, y, rot });
        enter(p.box, t0 + 0.1 + k * 0.12, "drop");
        kenburns(p.img, t0, t1);
      });
      const s = div("osite", g, `<span class="mk">topkhoahoc.online</span>`);
      enter(s, t0 + 0.6, "up");
      sweep(s, t0 + 0.9, 0.6);
      stamp(g, "MỖI NGÀY\nMỘT THUẬT NGỮ", 290, 560, t0 + 1.3, "#c22a17");
    };

    // Vân giấy đứng yên: cho vân nhảy từng khung thì file mp4 nặng gấp ~25 lần (nhiễu toàn khung khó nén).

    // ---------- dựng ----------
    spec.cards.forEach((c, i) => header("h" + i, c, c.t0, c.t1, c.hook));
    spec.visuals.forEach((v, i) => {
      const g = div("sc", stage); g.id = "v" + i;
      const inner = div("sci", g);
      if (v.t0 <= 0) tl.set(g, { opacity: 1 }, 0);
      else {
        // chuyển cảnh: lướt ngang (whip) xen kẽ với vồ vào gần
        if (i % 2) tl.fromTo(g, { opacity: 1, x: 1080 }, { x: 0, duration: 0.38, ease: "power3.out" }, v.t0);
        else tl.fromTo(g, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }, v.t0);
      }
      if (v.t1 < END) tl.to(g, { opacity: 0, x: (i + 1) % 2 ? -420 : 0, duration: 0.3, ease: "power2.in" }, v.t1 - 0.05);
      tl.fromTo(inner, { scale: 1 }, { scale: 1.035, duration: Math.max(0.5, v.t1 - v.t0), ease: "none" }, Math.max(0, v.t0));
      (S[v.scene.type] || S.photo)(inner, v.scene, Math.max(0, v.t0), v.t1);
    });
    tl.set({}, {}, END);
    return tl;
  }
  return { build };
})();
