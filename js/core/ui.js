/* ============================================================
   KHUNG ỨNG DỤNG: chọn mô phỏng, bảng điều khiển, thanh chạy
   Thêm mô phỏng mới bằng def({...}).
   ============================================================ */
const I = d => `<svg class="i" viewBox="0 0 24 24">${d}</svg>`;
const IG = d => `<svg class="g" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, IC = { play: IG('<path d="M6 4.300v15.400c0 1 1 1.500 1.800 1l12-7.700c.7-.5.7-1.500 0-2L7.800 3.300C7 2.800 6 3.300 6 4.300z"/>'), pause: IG('<rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/>') };
const MODS = [], byId = {}, def = m => { m.P ??= []; m.S = { p: Object.fromEntries(m.P.filter(p => p.k).map(p => [p.k, p.v])) }; MODS.push(m); byId[m.id] = m; };
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('phnhn1:' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('phnhn1:' + k, JSON.stringify(v)); } catch { /* trình duyệt chặn lưu */ } } };
const UI = { dim: '3d', scale: 1, panel: true, th: 'light', side: 'panel', names: true, intro: innerHeight > 480, snd: false, mu: 1, why: false, q: 'a', res: 'a', sha: 'a', fps: 'a', gl: 'a', fz: 1, sf: false, focus: false };
/* cài đặt đã lưu: chỉ nhận giá trị hợp lệ, gặp giá trị lạ thì dùng mặc định */ { const s = store.get('ui', {}), OK = { dim: ['2d', '3d'], th: ['light', 'dark'], mu: [0, 1, 2, 3, 4], q: ['a', 0, 1, 2, '0', '1', '2'], qb: [0, 1, 2], res: ['a', .75, 1, 'x'], sha: ['a', true, false], fps: ['a', 30, 60], gl: ['a', true, false], fz: [.9, 1, 1.15] }; if (s && typeof s === 'object') for (const k in s) if (k in OK ? OK[k].includes(s[k]) : (k in UI && k !== 'scale' && typeof s[k] === typeof UI[k])) UI[k] = s[k]; } UI.theme = UI.th;
const saveUI = () => store.set('ui', { dim: UI.dim, panel: UI.back ? false : UI.panel, th: UI.th, names: UI.names, intro: UI.intro, snd: UI.snd, mu: UI.mu, why: UI.why, q: UI.q, qb: UI.qb, res: UI.res, sha: UI.sha, fps: UI.fps, gl: UI.gl, fz: UI.fz, sf: UI.sf });
/** Điện thoại dựng đứng: các phần xếp chồng thay vì chia cột. */
const tall = () => innerWidth <= 760 && innerHeight > innerWidth;
/** Điện thoại nằm ngang: màn rất thấp, đầu trang và thanh chạy phải gọn trong một hàng. */
const wide1 = () => !tall() && innerHeight <= 480;
 let cur = null, run = false, speed = 1, stopAt = null, last = 0;

/** Bảng thông số và cột giới thiệu có đang mở không. Màn hẹp chỉ mở một bên mỗi lúc (UI.side), để cảnh ở giữa luôn đủ rộng. */
const remW = () => innerWidth / UI.fs, both = () => !tall() && remW() >= 72, sideL = () => !tall() && !!GT[cur?.id] && UI.intro && (both() || !UI.panel || UI.side === 'intro'), sideR = () => UI.panel && (tall() || both() || !sideL());
/** Đầu trang tự gọn dần: đo thật, chật tới đâu gập tới đó. Dòng trên: s1 tiêu đề nhỏ lại, s2 bỏ cân giữa, s3 nút MENU chỉ còn biểu tượng. Dòng dưới: k1 nút phụ chỉ còn biểu tượng, k2 bỏ tên nhóm, k3 thẻ sát nhau. */
function slim() {
  const c = document.body.classList, R = e => e.getBoundingClientRect(), g = UI.fs * .7, T = $('#tabs'); c.remove('s1', 's2', 's3', 's4', 'k1', 'k2', 'k3'); if (!tall()) for (const k of ['s1', 's2', 's3', 's4']) { const h = R($('h1')), m = R($('#mb')), s = R($('.school')); if (h.left >= m.right + g && h.right <= s.left - g || k === 's4' && !wide1()) break; c.add(k); }
  for (const k of ['k1', 'k2', 'k3']) { if (T.scrollWidth <= T.clientWidth + 1) break; c.add(k); } const e = $('[aria-selected=true]', T); if (e) T.scrollLeft += R(e).left + R(e).width / 2 - R(T).left - R(T).width / 2;
}
function layout() {
  { const c = document.body.classList; c.toggle('pt', tall()); c.toggle('ls', wide1()); c.toggle('hep', !tall() && !wide1() && !both()); } Music.sy(); Intro.draw(); slim(); { const r = document.documentElement.style; r.setProperty('--hd', $('header').offsetHeight + 'px'); } const b = document.body, on = sideR(), t = $('#pT'), P = (e, on, l) => { e.setAttribute('aria-pressed', on); if (l) { e.title = (on ? 'Tắt ' : 'Bật ') + l; e.setAttribute('aria-label', e.title); } };
  b.classList.toggle('no-panel', !on); b.classList.toggle('few', !tall() && (remW() < 62 || wide1())); b.classList.toggle('focus', UI.focus); b.classList.toggle('nn', !UI.names); t.title = on ? 'Thu gọn bảng thông số' : 'Mở bảng thông số'; t.setAttribute('aria-label', t.title); t.setAttribute('aria-expanded', on);
  P($('#names'), UI.names, 'chú thích'); { /* cột trái không có chỗ thì chú giải nằm trong bảng thông số */ const l = $('#leg'), h = tall() || b.classList.contains('few') && on ? $('.pb') : $('#left'); if (l.parentElement !== h) h.append(l); l.hidden = !UI.names; /* phần giới thiệu: điện thoại dọc thì nằm cuối bảng thông số */ const g = $('#intro'), H = tall() ? $('.pb') : $('#left'); if (g.parentElement !== H) tall() ? H.append(g) : H.prepend(g); } legPos(); saveUI();
}
/** Cỡ chữ gốc: 1366 × 768 là 15,5 px. Màn nhỏ hơn thì chữ dừng ở mức còn đọc được và giao diện tự gập bớt (slim, sideL, sideR); màn lớn hơn thì chữ tăng chậm hơn màn hình, phần dôi ra dành cho cảnh. */
function setFs() { const k = Math.min(innerWidth / 88, innerHeight / 46); UI.fs = tall() ? Math.round(clamp(innerWidth / 25.7, 14, 16.5) * UI.fz * 10) / 10 : wide1() ? Math.round(clamp(innerHeight / 25, 12.5, 14.5) * UI.fz * 10) / 10 : Math.round(clamp(k > 15.5 ? 15.5 + (k - 15.5) * .6 : k, innerHeight < 480 ? 11.5 : 12.5, 34) * UI.fz * 10) / 10; document.documentElement.style.setProperty('--fs', UI.fs + 'px'); UI.scale = UI.fs / 15; }
/** Phần trống giữa cột trái và bảng thông số: cảnh, tên phân hệ và thanh chạy đều nằm giữa phần này. Đổi độ rộng thì cảnh trượt êm theo. */
function legPos() {
  const wide = !tall() && !UI.focus && !cur?.doc, c = document.body.classList, run = $('#run'), px = r => r * UI.fs, sx = G3.lwT !== undefined;
  G3.lwT = !wide ? 0 : c.contains('it') ? px(18.6) : cur?.wr || !UI.names || c.contains('nl') || c.contains('few') && sideR() ? 0 : px(12.2); G3.pwT = !wide || !sideR() ? 0 : cur?.wr ? innerWidth / 2 : px(20); const hop = !sx || G3.jump; if (hop) { G3.lw = G3.lwT; G3.pw = G3.pwT; G3.jump = false; }
  const free = innerWidth - (tall() ? 0 : G3.lwT + G3.pwT) - px(1.8) - (c.contains('hep') && c.contains('no-panel') ? px(11.5) : 0); run.classList.remove('tight'); run.classList.toggle('tight', run.scrollWidth > free + 1); G3.ht = $('#hud').offsetHeight + px(1.2); G3.hb = $('#foot').offsetHeight + px(1.4); { const hud = $('#hud'), kl = cur?.verdict ? px(2.4) : 0, a = cur?.doc ? 0 : tall() ? hud.offsetTop + hud.offsetHeight + px(.3) : wide1() ? px(cur?.wr ? 4 : 1.1) : $('#mt').offsetHeight + px(1), b = run.offsetHeight + px(1.4) + (tall() || wide1() ? kl : 0); document.documentElement.style.setProperty('--hh', hud.offsetTop + hud.offsetHeight + 'px'); G3.vtT = Math.abs(a - G3.vt) > 1 ? a : G3.vt; G3.vbT = Math.abs(b - G3.vb) > 1 ? b : G3.vb; if (hop) { G3.vt = G3.vtT; G3.vb = G3.vbT; } if (hop && G3.w) G3.offset(); else wake(500); }
  document.documentElement.style.setProperty('--fh', $('#foot').offsetHeight + 'px');
}
/** Trượt khung nhìn khi mở, thu gọn bảng. */
function slide(raw) { const k = 1 - Math.exp(-raw * 11); let on = 0; for (const [q, T] of [['lw', 'lwT'], ['pw', 'pwT'], ['vt', 'vtT'], ['vb', 'vbT']]) { const d = (G3[T] ?? G3[q]) - G3[q]; if (!d) continue; on = 1; G3[q] = Math.abs(d) < .6 ? G3[T] : G3[q] + d * k; } if (on) G3.offset(); }
function paint() { document.documentElement.dataset.theme = UI.theme; setFs(); readColors(); G3.theme(); }
function theme(t) { UI.th = UI.theme = t; paint(); if (cur?.home) document.querySelectorAll('#doc img[src*="thi-nghiem/"]').forEach(i => { i.src = shot(byId[/([\w-]+)\.webp/.exec(i.src)[1]]); }); if (cur && !cur.doc) { rebuild(); buildCtl(); refresh(true); } legPos(); saveUI(); }

/* ---- Bảng điều khiển sinh từ khai báo P ---- */
const toPos = (p, v) => p.log ? Math.log10(v) : v, fromPos = (p, x) => p.log ? +(10 ** x).toPrecision(3) : x, val = p => { const v = cur.S.p[p.k]; return p.f ? p.f(v, cur.S) : num(v, p.step < 1 ? String(p.step).split('.')[1]?.length ?? 1 : 0) + (p.u ? ' ' + p.u : ''); };
function setParam(p, v) { G3.shT = performance.now() + 700; cur.S.p[p.k] = v; cur.on?.(cur.S, p.k); if (p.re !== false) { restart(false); if (p.t !== 'range') run = true; } if (p.build) rebuild(); p.t === 'range' ? syncCtl() : buildCtl(); refresh(true); }
function buildCtl() {
  const el = $('#ctl'), m = cur; el.replaceChildren();
  buildTray(); for (const p of m.P) {
    if (p.t === 'tray' || p.show && !p.show(m.S.p)) continue; const f = document.createElement('div'); f.className = p.row ? 'fld row' : 'fld';
    if (p.t === 'range') { f.innerHTML = `<label><span>${p.l}</span><output></output></label><div class="rng"><button aria-label="Giảm ${p.l}">−</button><input type="range" aria-label="${p.l}"><button aria-label="Tăng ${p.l}">+</button></div>`; const i = $('input', f), st = p.log ? .01 : p.step ?? 1, a = toPos(p, p.min), b = toPos(p, p.max); i.min = a; i.max = b; i.step = st; i.oninput = () => setParam(p, fromPos(p, +i.value)); const nud = s => setParam(p, fromPos(p, +clamp(toPos(p, m.S.p[p.k]) + s * (p.log ? .1 : p.nud ?? st), a, b).toFixed(6))), B = $('.rng', f).children; B[0].onclick = () => nud(-1); B[2].onclick = () => nud(1); f.sync = () => { const v = toPos(p, m.S.p[p.k]); i.value = v; i.style.setProperty('--f', (v - a) / (b - a) * 100 + '%'); $('output', f).innerHTML = val(p); }; }
    else if (p.t === 'sel') { f.innerHTML = `<label><span>${p.l}</span></label><select aria-label="${p.l}"></select>`; const s = $('select', f), o = typeof p.o === 'function' ? p.o(m.S.p) : p.o; s.innerHTML = o.map(([v, l]) => `<option value="${v}">${l}</option>`).join(''); s.value = m.S.p[p.k]; s.onchange = () => setParam(p, typeof p.v === 'number' ? +s.value : s.value); }
    else if (p.t === 'seg') { const O = typeof p.o === 'function' ? p.o(m.S.p) : p.o; f.innerHTML = `${p.l ? `<div class="lb">${p.l}</div>` : ''}<div class="seg${p.list ? ' list' : ''}" role="group" aria-label="${p.l ?? ''}">${O.map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div>`; f.sync = () => f.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(m.S.p[p.k]))); f.onclick = e => { const b = e.target.closest('button'); if (b) setParam(p, typeof p.v === 'number' ? +b.dataset.v : b.dataset.v); }; }
    else if (p.t === 'src') { f.innerHTML = `<div class="lb">${p.l}</div><div class="srcs" role="group" aria-label="${p.l}">${Object.entries(SRC).map(([k, s]) => `<button data-v="${k}" title="${s.s}"><b>${srcName(k)}</b><span>${RAY.filter(r => s[r]).map(r => `<i style="background:var(--${RC[r]})"></i>`).join('')}</span></button>`).join('')}</div>`; f.sync = () => f.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === m.S.p[p.k])); f.onclick = e => { const b = e.target.closest('button'); if (b) setParam(p, b.dataset.v); }; }
    else if (p.t === 'chk') { f.innerHTML = `<label class="chk"><input type="checkbox"><span>${p.l}</span></label>`; const i = $('input', f); i.checked = m.S.p[p.k]; i.onchange = () => setParam(p, i.checked); }
    else if (p.t === 'btn') { f.innerHTML = `<button class="act${p.red ? ' red' : ''}">${p.ic ? IG(p.ic) : ''}<span>${p.l}</span></button>`; $('button', f).onclick = () => { p.fn(m.S); refresh(true); }; }
    f.sync?.(); el.append(f);
  }
}
const syncCtl = () => { for (const f of $('#ctl').children) f.sync?.(); };
/** Ảnh nhỏ của một hạt nhân cho khay chọn. */
const thumbs = {}, pics = {}, pic = (k, px) => pics[k + px + UI.theme] ??= (() => { const s = sp(k), n = new Nucleus(Math.max(0, s.Z), s.A), c = document.createElement('canvas'), R = Math.max(radius(s.A) + 1.2, 2.6); c.width = c.height = px * 2; const g = c.getContext('2d'), u = px / R; [...Array(s.A).keys()].sort((a, b) => n.x[3 * a + 2] - n.x[3 * b + 2]).forEach(i => { const x = px + n.x[3 * i] * u * .94, y = px - n.x[3 * i + 1] * u * .94, r = u * 1.02, q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); q.addColorStop(0, n.t[i] ? '#D9686A' : '#6C8FD6'); q.addColorStop(.5, n.t[i] ? C.p : C.n); q.addColorStop(1, n.t[i] ? '#4A0C11' : '#0E1F4C'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); return c; })(), thumb = k => thumbs[k + UI.theme] ??= pic(k, 46).toDataURL();
function buildTray() {
  const el = $('#tray'), m = cur, T = m.P.filter(p => p.t === 'tray'); el.hidden = !T.length; el.replaceChildren(); for (const p of T) { const d = document.createElement('div'); d.className = 'tr'; d.innerHTML = `<div class="lb">${p.l}</div><div class="tg${p.one ? ' one' : p.two ? ' two' : ''}" role="group" aria-label="${p.l}">${p.o.map(([v, k, l, s]) => `<button data-v="${v}" aria-pressed="${v === m.S.p[p.k]}" ${p.dis?.(m.S.p, v) ? 'disabled' : ''}>${k ? `<img src="${thumb(k)}" alt="" style="width:${p.sz?.(k) ?? 100}%">` : ''}<b>${l}</b>${s ? `<small>${s}</small>` : ''}${p.bd?.(m.S.p, v) ?? ''}</button>`).join('')}</div>`; d.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) setParam(p, b.dataset.v); }; el.append(d); }
}
let lastInfo = '';
/** Chỉ thay những khối có nội dung mới, để nút và phần Giải thích không bị dựng lại giữa lúc đang bấm. */
function patch(el, html) { const t = document.createElement('template'); t.innerHTML = html; const N = [...t.content.children], O = [...el.children]; N.forEach((n, i) => { const s = n.outerHTML; n.src_ = s; if (!O[i]) el.append(n); else if (O[i].src_ !== s) O[i].replaceWith(n); }); O.slice(N.length).forEach(e => e.remove()); }
function refresh(force) { if (!cur) return; const a = cur.info?.(cur.S) ?? ''; if (a !== lastInfo || force) patch($('#info'), (lastInfo = a) && !cur.steps ? '<h3 class="hd">Số liệu</h3>' + a : a); const w = cur.big?.(cur.S) ?? '', W = $('#now'); W.hidden = !w; if (W.v !== w) W.innerHTML = W.v = w; const v = cur.verdict?.(cur.S), V = $('#vd'); V.hidden = !v; if (v && V.dataset.v !== v.join()) { V.dataset.v = v.join(); V.className = v[0]; V.innerHTML = `<i>${{ x: '✕', r: '!', i: 'i' }[v[0]] ?? '✓'}</i><span>${v[1]}<small>${v[2]}</small></span>`; } $('#chartw').hidden = !cur.chart || cur.useChart?.(cur.S) === false; bar(); }
const fit = cv => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, w, h]; };

/* ---- Thanh chạy ---- */
const phases = () => typeof cur.ph === 'function' ? cur.ph(cur.S) : cur.ph ?? null, total = ph => ph[ph.length - 1][0], SPD = [.25, .5, 1, 2, 4];
/** Mỗi lần chạy có một hạt giống ngẫu nhiên riêng: tua lui về giai đoạn trước vẫn ra đúng kết quả của lần chạy đó. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function reset0(keep) { const S = cur.S, R = Math.random; if (!keep) S.seed = R() * 4294967296 | 0; S.t = 0; S.end = false; Math.random = rng(S.seed); try { cur.reset(S); } finally { Math.random = R; } }
function restart(user = true) { if (user) run = false; stopAt = null; reset0(); refresh(true); }
/** Tới đầu giai đoạn i; lui thì chạy lại từ đầu lần đó. Đang chạy thì chạy tiếp, đang dừng thì đứng yên. */
function goPhase(i) { const S = cur.S, was = run, T = phases()[i][0] + (i ? .02 : 0); if (cur.steps) { jump(i); run = was; bar(); return; } if (S.end || T < S.t) reset0(true); for (let n = 0; S.t < T - 1e-4 && !S.end && n < 4000; n++) { stopAt = T; advance(.1); } stopAt = null; run = was; refresh(true); wake(); }
function toggle() { if (cur.S.end) restart(); stopAt = null; run = !run; bar(); }
function stepOnce() { if (cur.S.end) restart(); const ph = phases(); if (ph) { stopAt = ph.find(p => p[0] > cur.S.t + 1e-3)?.[0] ?? null; run = true; } else { stopAt = cur.S.t + (cur.dstep ?? .5); run = true; } bar(); }
const spd = d => { speed = SPD[clamp(SPD.indexOf(speed) + d, 0, 4)]; bar(); }, defaults = () => { for (const p of cur.P) if (p.k) cur.S.p[p.k] = p.v; cur.on?.(cur.S, null); G3.place(); restart(); rebuild(); buildCtl(); run = true; };
function bar() {
  const m = cur, S = m.S, go = $('#go'), st = run ? ['pause', 'Tạm dừng'] : ['play', 'Chạy']; if (go.dataset.s !== st[1]) { go.dataset.s = st[1]; go.innerHTML = IC[st[0]] + st[1]; go.title = st[1] + ' (phím cách)'; } $('#spd').textContent = '×' + num(speed, speed < 1 ? speed === .5 ? 1 : 2 : 0); $('#spd').setAttribute('aria-label', 'Tốc độ ' + $('#spd').textContent + ', bấm để đổi'); $('#slow').disabled = speed === SPD[0]; $('#fast').disabled = speed === SPD[4];
  const ph = phases(); TL.draw(ph);
}

/* ---- Dòng diễn biến trên thanh chạy: mỗi giai đoạn một đoạn, bấm để tới thẳng đó. Mô phỏng tính được ở mọi thời điểm (seek) thì có thanh kéo ---- */
const TL = {
  k: '', i: -1,
  build(ph) {
    const e = $('#tl'), m = cur, k = m.seek ? 'k' + m.id : ph ? m.id + ph.map(p => p[0].toFixed(2) + (p[1] ?? '')).join('|') : ''; if (k === this.k) return; this.k = k; this.i = -1; e.hidden = !k; $('#run').classList.toggle('has', !!k); if (!k) { legPos(); return; }
    if (m.seek) { e.innerHTML = `<input type="range" class="sk" min="0" max="1000" aria-label="Kéo để xem theo thời gian"><div class="sm">${m.seek.l.map(x => `<span>${x}</span>`).join('')}</div>`; $('input', e).oninput = v => { stopAt = null; m.seek.set(m.S, +v.target.value / 1000); m.S.end = false; refresh(true); }; }
    else { e.innerHTML = `<div class="tn"></div><div class="tk">${ph.slice(0, -1).map((p, i) => `<button style="flex:${Math.max(.5, ph[i + 1][0] - p[0]).toFixed(2)}" title="${this.nm(p, i)}" aria-label="Tới: ${this.nm(p, i)}"><i></i></button>`).join('')}</div>`; const B = [...e.querySelectorAll('.tk button')]; B.forEach((b, i) => { b.onclick = () => goPhase(i); b.onpointerenter = () => this.name(i, ph); b.onpointerleave = () => this.name(this.i, ph); }); } legPos();
  },
  nm: (p, i) => p[1] || cur.steps?.(cur.S)[i]?.[0] || 'Giai đoạn ' + (i + 1),
  name(i, ph) { const n = ph.length - 1; $('#tl .tn').innerHTML = `<b>${i + 1}/${n}</b>${this.nm(ph[i], i)}`; },
  draw(ph) {
    this.build(ph); if (!this.k) return; const S = cur.S; if (cur.seek) { const i = $('#tl .sk'), f = cur.seek.get(S); if (document.activeElement !== i || run) i.value = f * 1000; i.style.setProperty('--f', f * 100 + '%'); return; }
    let i = ph.length - 2; while (i > 0 && S.t < ph[i][0] - 1e-3) i--; if (i !== this.i) { this.i = i; this.name(i, ph); document.querySelectorAll('#tl .tk button').forEach((b, j) => { b.setAttribute('aria-current', j === i); b.style.setProperty('--f', j < i ? 1 : 0); }); } $('#tl .tk').children[i].style.setProperty('--f', clamp((S.t - ph[i][0]) / (ph[i + 1][0] - ph[i][0]), 0, 1).toFixed(3));
  },
};

/* ---- Lời mời: một câu ngắn trên cảnh, tự mất ngay khi người dùng chạm vào bất cứ đâu ---- */
let hintT = 0; const hintOff = () => { const h = $('#hint'); if (!h.hidden) h.hidden = true; };
function hintOn(m) { hintOff(); if (m.wr && (tall() || innerHeight < 480)) return; let seen = []; try { seen = JSON.parse(sessionStorage.getItem('phnhn1:hint')) ?? []; } catch { /* không lưu được thì vẫn mời */ } if (!Array.isArray(seen)) seen = []; const k = HINT[m.id] ? m.id : flat() ? '' : 'xoay'; if (!k || seen.includes(k)) return hintOff(); try { sessionStorage.setItem('phnhn1:hint', JSON.stringify([...seen, k])); } catch { /* như trên */ } $('#hint').innerHTML = I('<path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V11M12 10.500a1.500 1.500 0 0 1 3 0V12M15 11.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6c-2.500 0-4-1-5.500-3.500L4.300 14a1.400 1.400 0 0 1 2.300-1.500L9 15"/>') + (HINT[m.id] ?? (matchMedia('(pointer: coarse)').matches ? 'Kéo để xoay, chụm hai ngón để phóng to' : 'Kéo để xoay, lăn chuột để phóng to')); $('#hint').hidden = false; clearTimeout(hintT); hintT = setTimeout(hintOff, tall() || wide1() ? 6000 : 9000); }

/* ---- Chế độ 2D, 3D: dây chuyền và nhà máy điện có hình vẽ riêng cho mỗi chế độ, các mục khác dùng chung cảnh, nhìn thẳng và tô phẳng ---- */
const flat = () => UI.dim === '2d', is2 = m => !!m.d2 && !(m.d3 && !flat()), PAIR = { 'the-he': '2d', 'day-2d': '3d' };
const dimBtn = () => $('#dim').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.d === UI.dim); b.disabled = !!cur?.doc; });
function setDim(d) { if (d === UI.dim || cur.doc) return; UI.dim = d; saveUI(); G3.setFlat(flat()); if (PAIR[cur.id]) return open(cur.id); $('#c2').hidden = !is2(cur); $('#cv').style.visibility = is2(cur) ? 'hidden' : ''; if (is2(cur)) { D2.zoom(0); G3.hideLabels(); } if (cur.S.si !== undefined) cur.S.si = -1; rebuild(); G3.place(); buildCtl(); refresh(true); dimBtn(); }

/* ---- Menu: mở một lần thấy đủ mọi mục, có ảnh nhỏ để nhận ra ngay ---- */
const PLACE = m => m.home ? '' : GRP.find(x => x[0] === m.g)[1].toLocaleUpperCase('vi');
const GRP = [['ph', 'Phản ứng phân hạch'], ['nh', 'Phản ứng nhiệt hạch'], ['px', 'Phóng xạ'], ['ud', 'Ứng dụng'], ['tq', 'Tổng quan']];
/** Biểu tượng của từng nhóm, cùng bộ nét với các nút: hạt nhân tách đôi, hai hạt nhân gặp nhau, tia phóng xạ, thiết bị, trang sách. */
const GIC = {
  ph: '<circle cx="7" cy="12" r="3.800"/><circle cx="17.200" cy="12" r="3"/><path d="M12.200 8.500V4M12.200 15.500V20M10.700 5.500L12.200 4l1.500 1.500M10.700 18.500l1.500 1.500 1.500-1.500"/>',
  nh: '<circle cx="12" cy="12" r="3.600"/><path d="M2.500 12h4M17.500 12h4M5 10.300L6.700 12 5 13.700M19 10.300L17.300 12l1.700 1.700"/>',
  px: '<circle cx="12" cy="12" r="2.600"/><path d="M12 6.500v-3M12 20.500v-3M6.500 12h-3M20.500 12h-3M8.100 8.100L6 6M18 18l-2.100-2.100M15.900 8.100L18 6M6 18l2.100-2.100"/>',
  ud: '<path d="M4 20.500V9.500l5 3v-3l5 3V4h4.500l1.500 16.500zM8 16.500h2M13.500 16.500h2"/>',
  tq: '<path d="M12 6.200C10 4.800 7.200 4.500 4 4.800v13.700c3.200-.3 6 0 8 1.500 2-1.500 4.800-1.800 8-1.500V4.800c-3.200-.3-6 0-8 1.400zM12 6.200V20"/>',
};
const inGrp = g => MODS.filter(m => m.g === g && PAIR[m.id] !== UI.dim).sort((a, b) => (a.o ?? 0) - (b.o ?? 0)), shot = m => `assets/images/thi-nghiem/${UI.theme === 'light' ? 'sang/' : ''}${m.id}.webp`;
const Menu = {
  draw() { const it = m => `<button data-k="${m.id}" aria-current="${m === cur}">${m.doc ? '' : `<img src="${shot(m)}" alt="" loading="lazy" decoding="async">`}<span>${m.n}</span></button>`, col = (...G) => `<div>${G.map(g => `<h3>${I(GIC[g])}${GRP.find(x => x[0] === g)[1]}</h3>${inGrp(g).map(it).join('')}`).join('')}</div>`; $('#menu').innerHTML = `<button class="hm0" data-k="trang-dau" aria-current="${!!cur.home}">${I('<path d="M4 11.500l8-7 8 7M6.500 10v9h11v-9"/>')}<span>Trang đầu</span></button><div class="mg">${col('ph', 'nh')}${col('px')}${col('ud')}${col('tq')}</div>`; },
  show(on) { const e = $('#menu'); if (on) this.draw(); e.hidden = !on; $('#mb').setAttribute('aria-expanded', on); if (on) $('[aria-current=true]', e)?.scrollIntoView({ block: 'nearest' }); },
  init() { $('#mb').onclick = () => this.show($('#menu').hidden); $('#mt').onclick = e => { if (wide1()) { e.stopPropagation(); this.show($('#menu').hidden); } }; $('#menu').onclick = e => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); open(b.dataset.k); } }; document.addEventListener('click', e => { if (!e.target.closest('#menu,#mb')) this.show(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#menu').hidden) { this.show(false); $('#mb').focus(); } }); },
};

/* ---- Bảng giới thiệu bên trái cho các ứng dụng: xếp vào, kéo ra được ---- */
const GT = {
  pet: ['Chụp PET', ['<b>Chụp PET</b> là chụp cắt lớp bằng phát xạ positron.', 'Máy ghi lại nơi thuốc phóng xạ tập trung, nhờ đó thấy được hoạt động trao đổi chất của tế bào chứ không chỉ hình dạng cơ quan.'],
    ['Ứng dụng', ['Tìm khối u, xem ung thư đã lan chưa', 'Theo dõi kết quả điều trị', 'Khảo sát não và cơ tim']], ['Hoạt động', ['Tiêm đường gắn ¹⁸F, chờ khoảng 60 phút', '¹⁸F phát positron; positron gặp electron, hủy thành hai photon γ', 'Vòng đầu dò ghi từng cặp photon, gửi tín hiệu theo dây về máy tính xử lí', 'Máy tính dựng ảnh rồi đưa lên màn hình']], ['Lưu ý', ['Mỗi photon γ: 511 keV', 'Chu kì bán rã ¹⁸F: 110 phút']], 'Máy thường ghép với CT (PET/CT) để biết chính xác vị trí trong cơ thể.'],
  'xa-tri': ['Xạ trị', ['<b>Xạ trị</b> là phương pháp dùng bức xạ ion hóa để phá hủy tế bào ung thư.', 'Hình mô phỏng xạ trị ngoài: nguồn tia đặt ngoài cơ thể người bệnh.'],
    ['Ứng dụng', ['Tiêu diệt hoặc thu nhỏ khối u', 'Phối hợp với phẫu thuật, hóa trị', 'Giảm đau, giảm chèn ép do khối u']], ['Hoạt động', ['Máy gia tốc tạo chùm tia X năng lượng cao', 'Chiếu từ nhiều hướng, các chùm giao nhau tại khối u', 'Tia làm đứt ADN, tế bào ung thư khó tự sửa chữa']], ['Lưu ý', ['Chùm photon 6 MV', 'Phác đồ thông thường: khoảng 2 Gy mỗi buổi']], 'Mô lành quanh khối u cũng nhận một phần liều, nên phải lập kế hoạch chiếu cẩn thận.'],
  tokamak: ['Lò tokamak', ['<b>Lò tokamak</b> là buồng hình xuyến dùng từ trường để giữ plasma nóng, tạo điều kiện cho phản ứng nhiệt hạch xảy ra.'],
    ['Ứng dụng', ['Nghiên cứu điện nhiệt hạch', 'Thử vật liệu chịu nhiệt và neutron']], ['Hoạt động', ['Cuộn dây và dòng điện trong plasma tạo từ trường xoắn', 'Hạt mang điện chạy xoắn theo đường sức nên không chạm thành', 'D và T hợp nhất, neutron mang 80% năng lượng ra vỏ lò']], ['Lưu ý', ['Nhiệt độ cần có: khoảng 150 triệu K', 'Mỗi phản ứng D–T tỏa 17,6 MeV']], 'Chưa có lò nhiệt hạch nào phát điện thương mại.'],
  'nha-may': ['Nhà máy điện hạt nhân', ['<b>Nhà máy điện hạt nhân</b> là nhà máy nhiệt điện lấy nhiệt từ phản ứng phân hạch dây chuyền có điều khiển.', 'Hình vẽ kiểu lò nước áp lực (PWR), loại phổ biến nhất.'],
    ['Ứng dụng', ['Phát điện ổn định ngày đêm (lúc vận hành không đốt nhiên liệu hóa thạch)']], ['Hoạt động', ['²³⁵U phân hạch, làm nóng nước vòng 1', 'Nước vòng 2 hóa hơi, quay tua-bin và máy phát', 'Vòng 3 mang nhiệt thừa ra tháp làm mát']], ['Lưu ý', ['Khoảng 200 MeV mỗi phân hạch', 'Hiệu suất khoảng 33%']], 'Nhiên liệu đã dùng còn phóng xạ mạnh, phải làm mát và cất giữ an toàn lâu dài.'],
  'danh-dau': ['Nguyên tử đánh dấu', ['<b>Nguyên tử đánh dấu</b> là đồng vị phóng xạ trộn vào một chất với lượng rất nhỏ.', 'Nó đi cùng đường với đồng vị bền, còn tia nó phát ra cho biết nó đang ở đâu.'],
    ['Ứng dụng', ['Y học: kiểm tra tuyến giáp, tim, thận', 'Nông nghiệp: xem cây hấp thụ phân bón', 'Công nghiệp: tìm chỗ rò rỉ đường ống']], ['Hoạt động', ['Đưa chất đánh dấu vào cơ thể hoặc vào đất', 'Đầu dò ghi tia phát ra, đổi thành tín hiệu điện', 'Máy tính xử lí nhận tín hiệu, đếm số xung theo từng vị trí', 'Màn hình hiện kết quả: nhiều xung là chỗ có nhiều chất đánh dấu']], ['Lưu ý', ['¹³¹I: T = 8,02 ngày, phát β⁻ và γ', '³²P: T = 14,3 ngày, phát β⁻']], ''],
  'tuoi-c14': ['Xác định tuổi bằng ¹⁴C', ['<b>Xác định tuổi bằng ¹⁴C</b> là phép tính tuổi của mẫu có nguồn gốc sinh vật (gỗ, xương, vải, than) dựa vào lượng ¹⁴C còn lại.'],
    ['Ứng dụng', ['Khảo cổ: tuổi di vật bằng gỗ, xương', 'Địa chất, khí hậu: tuổi than bùn, trầm tích']], ['Hoạt động', ['Khi còn sống, sinh vật liên tục nhận ¹⁴C', 'Khi chết, ¹⁴C chỉ phân rã mà không được bù', 'So tỉ lệ ¹⁴C với mẫu đang sống, suy ra tuổi']], ['Lưu ý', ['T = 5.730 năm (theo sách giáo khoa)', 'Dùng được tới khoảng 50.000 năm']], 'Số liệu đánh giá mới (NUBASE2020) là khoảng 5.700 năm.'],
};
/** Dính hai tiếng cuối câu và số với đơn vị hay danh từ đứng trước, để không rớt một chữ hoặc một con số xuống dòng riêng. */
const keep = s => s.replace(/ (\d[\d.,]*)(?= |$)/g, '\u00a0$1').replace(/(\d) (triệu|K\b|MeV|keV|eV|m\/s|barn|MV|Gy|ngày|năm|phút|buổi)/g, '$1\u00a0$2').replace(/ (?=[^ <>\u00a0]{1,7}$)/, '\u00a0');
const Intro = {
  flip() { UI.intro = !sideL(); UI.side = UI.intro ? 'intro' : 'panel'; layout(); },
  draw() {
    const g = GT[cur.id], e = $('#intro'); e.hidden = !g; const on = sideL() || tall(); document.body.classList.toggle('it', sideL()); document.body.classList.toggle('gt', !!g && !on); if (!g) return; e.classList.toggle('shut', !on);
    const tl = on ? 'Thu gọn phần giới thiệu' : 'Mở phần giới thiệu', sec = [g[2], g[3], [g[4][0], [...g[4][1], ...(g[5] ? [g[5]] : [])]]];
    e.innerHTML = (on ? `<b class="ih">${g[0]}</b><div class="ib"><ul class="gtd">${g[1].map(x => `<li>${keep(x)}</li>`).join('')}</ul>${sec.map(([t, L], i) => { const k = i === 1 ? 'ol' : 'ul'; return `<h4>${t}</h4><${k}>${L.map(x => `<li>${keep(x)}</li>`).join('')}</${k}>`; }).join('')}</div>` : '') + `<button class="pull" id="iT" aria-expanded="${on}" title="${tl}" aria-label="${tl}">${I(on ? '<path d="M15 5l-7 7 7 7"/>' : '<path d="M9 5l7 7-7 7"/>')}</button>`; $('#iT').onclick = () => this.flip(); const q = $('.ib', e); if (q) { q.onscroll = () => q.classList.toggle('more', q.scrollHeight - q.clientHeight - q.scrollTop > 6); requestAnimationFrame(q.onscroll); }
  },
};

/* ---- Chuyển mô phỏng, vòng lặp ---- */
function rebuild() { G3.clear(); cur.build?.(cur.S); G3.lean(); if (!cur.doc && !is2(cur) && !cur.nopack) pack(G3.root, cur); if (!cur.doc && !is2(cur)) G3.warm(); else G3.busy = false; Perf.rest(); wake(); }

/* ---- Chất lượng hình ----
   Đuối thì ĐO trước, chỉnh sau: vẽ vài khung có chờ card làm xong để biết card mất bao lâu cho một khung hình.
   Card rảnh mà hình vẫn thưa (màn hình khóa 30 hình/giây lúc tiết kiệm pin, máy bận việc khác) thì để nguyên độ nét, vì có hạ cũng không nhanh hơn.
   Card đuối thật thì nhường theo thứ tự: điểm ảnh dôi ra trên màn hình nét cao, rồi hiệu ứng, rồi số hình mỗi giây; chữ và nét vẽ là thứ nhường sau cùng. */
const Perf = {
  ema: 16, vis: 16, slow: 0, ok: 0, hush: 0, L: [], g: 0, half: false, soft: false, name: '', top: 2,
  init() {
    const gl = G3.r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); this.name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); this.soft = /swiftshader|llvmpipe|software|basic render/i.test(this.name);
    this.top = guessTier(gl); G3.tier(UI.q === 'a' ? Math.min(this.top, UI.qb ?? 2) : +UI.q); this.css(); Opts.init();
  },
  css() { document.documentElement.dataset.gl = UI.gl === 'a' ? +(G3.q0 > 1) : +UI.gl; },
  /** Khoảng cách tối thiểu giữa hai khung hình (ms). Màn hình 120, 144 Hz cũng chỉ cần khoảng 60 hình/giây. */
  gap() { return UI.fps === 30 || this.half ? 26 : 10.5; },
  /** Độ nét thấp nhất được phép: một điểm ảnh cho mỗi đơn vị màn hình; riêng tầng Thấp trên máy rất yếu mới xuống 0,8. */
  floor(k = 1) { return Math.min(1, k / G3.dpr); },
  pick(q) { UI.q = q; UI.qb = undefined; this.half = false; G3.rs = 1; G3.tier(q === 'a' ? this.top : q); this.done(); },
  done() { if (UI.q === 'a') UI.qb = G3.q0; this.css(); saveUI(); Opts.show(); this.rest(); if (cur && !cur.doc) rebuild(); },
  /** Bỏ qua một lúc sau khi đổi cảnh vì máy còn bận dựng hình, rồi đo cảnh mới. */
  rest() { this.slow = this.ok = 0; this.ema = 16; this.hush = performance.now() + 700; this.L.length = 0; this.ask(3); },
  drop(q) { G3.tier(q); this.done(); },
  /** Lúc sang mục khác: máy đang dư sức nhiều thì thử lên lại một tầng, mỗi lần mở trang chỉ thử một lần. */
  lift() { if (UI.q !== 'a' || this.up || G3.q0 >= this.top || !this.g || this.g / G3.rs ** 2 > 4.5) return; this.up = true; G3.rs = 1; G3.tier(G3.q0 + 1); UI.qb = G3.q0; this.css(); saveUI(); },
  ask(n) { G3.pr = n; this.L.length = 0; },
  /** Một lần đo: card mất ms để vẽ xong một khung hình ở độ nét hiện tại. Đủ số lần thì lấy trị giữa rồi quyết định. */
  seen(ms) { this.L.push(ms); if (G3.pr > 0) return; this.g = [...this.L].sort((a, b) => a - b)[this.L.length >> 1]; this.L.length = 0; this.plan(this.g); },
  /** g: ms cho một khung hình ở độ nét G3.rs. */
  plan(g) {
    const auto = UI.res === 'a', cap = UI.fps === 30 ? 28 : 14, at = (T, lo) => clamp(G3.rs * Math.sqrt(T / Math.max(.5, g)), lo, 1), need = k => g * (k / G3.rs) ** 2, lo = auto ? this.floor() : 1;
    if (need(lo) > cap * 1.25) { /* đã ở mức nét tối thiểu mà vẫn đuối */
      if (UI.q === 'a' && G3.q0 > 0) { this.half = false; if (auto) G3.sharp(lo); return this.drop(G3.q0 - 1); }
      if (UI.fps === 'a') this.half = true; const b = this.half || UI.fps === 30 ? 28 : cap; if (auto) this.set(at(b, need(lo) > b * 1.25 ? this.floor(.8) : lo)); return Opts.live();
    }
    if (this.half && need(lo) < 11) this.half = false; if (auto) this.set(at(this.half ? 28 : cap, lo)); Opts.live();
  },
  /** Chỉ đổi khi khác đáng kể, tránh nhấp nháy độ nét quanh một ngưỡng. */
  set(k) { if (k >= .999 ? G3.rs < .999 : Math.abs(k / G3.rs - 1) > .07) G3.sharp(k); },
  /** ms: thời gian giữa hai khung hình. */
  tick(ms, now) {
    if (ms < 1500) this.vis += (ms - this.vis) * .15; if (now < this.hush || ms > 400) return; this.ema += (ms - this.ema) * .1; const T = UI.fps === 30 || this.half ? 33.4 : 16.7;
    if (this.ema > T * 1.25) { this.slow += ms; this.ok = 0; } else { this.slow = Math.max(0, this.slow - 2 * ms); this.ok += ms; }
    if (this.slow > 600) { this.slow = 0; this.hush = now + 300; this.ask(3); /* vừa đo mà card vẫn rảnh thì lâu lâu mới đo lại */ if (this.g && this.g < this.ema * .6) this.hush = now + 8000; }
    else if (this.ok > 6000) { this.ok = 0; if (G3.rs < .99 || this.half) this.ask(3); }
  },
};
/* ---- Hộp Cài đặt: chất lượng hình, độ nét, bóng đổ, số hình mỗi giây, cỡ chữ. Đổi là thấy ngay trên cảnh phía sau ---- */
const Opts = {
  /* k: [tên, giải thích, các lựa chọn, thuộc nhóm nâng cao] */
  R: {
    th: ['Nền', '', [['light', 'Sáng'], ['dark', 'Tối']]], names: ['Tên bộ phận trên hình', '', [[true, 'Hiện'], [false, 'Ẩn']]], snd: ['Tiếng động', 'Tiếng va chạm, tiếng máy chạy', [[true, 'Bật'], [false, 'Tắt']]], mu: ['Nhạc nền', 'Ở trang đầu, Tổng quan, tuổi ¹⁴C', () => [...PIECES.map((p, i) => [i + 1, p[0]]), [0, 'Tắt']]], fz: ['Cỡ chữ', '', [[.9, 'Nhỏ'], [1, 'Vừa'], [1.15, 'Lớn']]],
    q: ['Chất lượng hình', 'Bị giật thì chọn Thấp', [['a', 'Tự động'], [2, 'Cao'], [1, 'Vừa'], [0, 'Thấp']], 1], res: ['Độ nét', 'Bị mờ thì chọn Nét nhất', [['a', 'Tự động'], ['x', 'Nét nhất'], [1, 'Vừa'], [.75, 'Nhẹ']], 1], fps: ['Số hình mỗi giây', 'Máy nóng thì chọn 30', [['a', 'Tự động'], [60, '60'], [30, '30']], 1], sha: ['Bóng đổ', '', [['a', 'Tự động'], [true, 'Bật'], [false, 'Tắt']], 1], gl: ['Nền bảng trong mờ', '', [['a', 'Tự động'], [true, 'Bật'], [false, 'Tắt']], 1], sf: ['Số đo tốc độ', 'Hiện ở góc dưới bên phải', [[false, 'Ẩn'], [true, 'Hiện']], 1],
  },
  opt(k) { const o = this.R[k][2]; return typeof o === 'function' ? o() : o; },
  init() {
    const d = $('#dSet'), row = k => { const [n, s] = this.R[k], O = this.opt(k); return `<div class="sr"><div><b>${n}</b>${s ? `<small>${s}</small>` : ''}</div>${O.length > 4 ? `<select data-k="${k}" aria-label="${n}">${O.map(([, l], i) => `<option value="${i}">${l}</option>`).join('')}</select>` : `<div class="seg" role="group" aria-label="${n}">${O.map(([, l], i) => `<button data-k="${k}" data-i="${i}">${l}</button>`).join('')}</div>`}</div>`; };
    for (const [id, a] of [['#sets', undefined], ['#sets2', 1]]) { $(id).innerHTML = Object.keys(this.R).filter(k => this.R[k][3] === a).map(row).join(''); $(id).onclick = e => { const t = e.target.closest('button'); if (t) this.put(t.dataset.k, this.opt(t.dataset.k)[t.dataset.i][0]); }; $(id).onchange = e => { const t = e.target; if (t.dataset.k) this.put(t.dataset.k, this.opt(t.dataset.k)[t.value][0]); }; }
    $('#set').onclick = () => { d.showModal(); d.scrollTop = 0; $('#sadv').open = Perf.soft; this.show(); clearInterval(this.it); this.it = setInterval(() => d.open ? this.live() : clearInterval(this.it), 600); }; d.onclick = e => { if (e.target === d || e.target.closest('.close')) d.close(); };
    $('#sreset').onclick = () => { Object.assign(UI, { res: 'a', sha: 'a', fps: 'a', gl: 'a', sf: false }); Perf.pick('a'); }; this.show();
  },
  size() { setFs(); G3.jump = true; layout(); G3.size(); },
  put(k, v) {
    if (k === 'q') return Perf.pick(v); if (k === 'th') { theme(v); return this.show(); } if (k === 'mu') { Music.pick(v); return this.show(); } UI[k] = v; if (k === 'names') { layout(); return this.show(); } if (k === 'snd') { if (v) Snd.wake(); Snd.mix(); layout(); return this.show(); } if (k === 'fz') this.size(); if (k === 'fps') Perf.half = false; if (k === 'res' || k === 'sha') { G3.rs = 1; G3.rz = true; G3.tier(G3.q0); if (k === 'sha') rebuild(); } Perf.css(); Perf.rest(); saveUI(); this.show(); wake(); },
  show() { const val = k => k === 'q' && UI.q !== 'a' ? +UI.q : UI[k]; for (const b of document.querySelectorAll('#dSet [data-i]')) b.setAttribute('aria-pressed', this.opt(b.dataset.k)[b.dataset.i][0] === val(b.dataset.k)); for (const e of document.querySelectorAll('#dSet select')) e.value = this.opt(e.dataset.k).findIndex(o => o[0] === val(e.dataset.k)); $('#soft').hidden = !Perf.soft; this.live(); },
  /** Dòng trạng thái: đang vẽ thế nào, máy có theo kịp không. */
  live() { const f = Math.min(60, Math.round(1000 / Math.max(1, Perf.vis))), on = cur && !cur.doc && !is2(cur), s = on ? `${TIER[G3.q0].n} · ${int(G3.cv.width)} × ${int(G3.cv.height)} điểm ảnh${run ? ` · ${f} hình/giây` : ''}` : `Mức ${TIER[G3.q0].n.toLowerCase()}`; $('#qn').textContent = 'Đang dùng: ' + s; const e = $('#fps'); e.hidden = !UI.sf || !on; if (!e.hidden) e.textContent = run ? `${f} hình/giây · ${Math.round(G3.dpr * G3.rs * 100)}%` : `Tạm dừng · ${Math.round(G3.dpr * G3.rs * 100)}%`; },
};
function open(id, push = true) {
  Perf.lift(); if (PAIR[id] === UI.dim) id = id === 'the-he' ? 'day-2d' : 'the-he'; const m = Object.hasOwn(byId, id) ? byId[id] : byId['trang-dau'], b = document.body.classList; if (cur) cur.S.spd = speed; UI.side = 'panel'; const re = !cur; cur = m; if (re) paint(); speed = m.S.spd ?? 1; stopAt = null; if (!m.S.init) { m.S.init = true; m.on?.(m.S, null); } G3.fit = m.fit; G3.view = m.view ?? {}; /* cảnh có sàn: không cho máy quay chui xuống dưới sàn */ G3.o.maxPolarAngle = m.san ? 1.53 : Math.PI;
  /* mục cần bảng thông số để đọc thì tạm mở bảng, rời đi thì trả lại như cũ */ if ((m.wide || m.wr) && !UI.panel) UI.panel = UI.back = true; else if (!m.wide && !m.wr && UI.back) UI.panel = UI.back = false;
  b.toggle('is-doc', !!m.doc); b.toggle('home', !!m.home); wake(); b.toggle('wr', !!m.wr); b.remove('nl'); $('#c2').hidden = !is2(m); $('#cv').style.visibility = is2(m) || m.doc ? 'hidden' : ''; dimBtn(); Intro.draw(); G3.hideLabels(); $('#doc').hidden = !m.doc;
  document.title = (m.home ? '' : m.n + ' · ') + 'Mô phỏng phản ứng hạt nhân'; Menu.show(false);
  { /* đang ở phần nào: dòng chữ đỏ nhỏ ở góc trên bên trái */ const w = $('#where'); w.hidden = !!m.home || !!m.doc; w.textContent = PLACE(m); } if (!m.home) { const T = $('#tabs'); $('#crumb').innerHTML = `<button data-go="trang-dau" title="Về trang đầu" aria-label="Về trang đầu">${I('<path d="M4 11.500l8-7 8 7M6.500 10v9h11v-9"/>')}</button>`; T.innerHTML = inGrp(m.g).map(x => `<button role="tab" data-id="${x.id}" aria-selected="${x === m}">${x.n}</button>`).join(''); } else { $('#crumb').innerHTML = '<span>Bấm vào một thí nghiệm để mở</span>'; $('#tabs').innerHTML = ''; }
  if (m.doc) { UI.focus = false; $('#doc').innerHTML = `<div>${m.home ? '' : `<p class="wh">${PLACE(m)}</p>`}${m.doc()}</div>`; docTab(m.S.b ?? 0); } else store.set('last', m.id); $('#mt').innerHTML = `<b>${m.n}<i></i></b>${ASK[m.id] ? `<small>${ASK[m.id]}</small>` : ''}`;
  $('#leg').innerHTML = (m.leg ? '<b>Kí hiệu</b>' : '') + (m.leg ?? []).map(([c, l]) => `<span><i ${c === 'he' ? 'class="he"' : `style="background:${c[0] === '#' ? c : `var(--${c})`}"`}></i>${l}</span>`).join(''); $('#panel').classList.toggle('ct', !!m.ct); $('.pb').scrollTop = 0;
  D2.z = 1; D2.x = D2.y = 0; rebuild(); reset0(); run = true; buildCtl(); refresh(true); G3.jump = true; layout(); Music.enter(); G3.place(); m.doc ? hintOff() : hintOn(m); if (push && location.hash !== '#' + m.id) history.pushState(null, '', '#' + m.id);
}
let nextUI = 0, raf = 0, hot = 0;
/** Vẽ theo nhu cầu: vòng lặp chỉ chạy khi mô phỏng đang chạy, hoặc trong ms mili giây sau một thao tác; tạm dừng, đọc Tổng quan hay ẩn tab thì dừng hẳn. */
function wake(ms = 900) { hot = Math.max(hot, performance.now() + ms); if (!raf && cur && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
function advance(dt) { const m = cur, S = m.S, ph = phases(), lim = Math.min(stopAt ?? 1e9, ph ? total(ph) : 1e9); let d = Math.min(dt, Math.max(0, lim - S.t)); while (d > 1e-9 && !S.end) { const h = Math.min(d, .034); m.tick?.(S, h); S.t += h; d -= h; } if (ph && S.t >= total(ph) - 1e-6) S.end = true; if (S.end || S.t >= lim - 1e-6) { run = false; stopAt = null; refresh(true); } }
function frame(now) {
  raf = 0; if (last && now - last < Perf.gap() && !(!run && now >= hot)) { raf = requestAnimationFrame(frame); return; } const ms = last ? now - last : 16, raw = Math.min(.05, ms / 1000), two = is2(cur); last = now; if (run && !cur.doc) hot = Math.max(hot, now + 900); if (!cur.doc && !two && !G3.busy && ms > 1) Perf.tick(ms, now); const still = !run && now >= hot;
  if (run && !(G3.busy && !two)) { const m = cur, a = SFX.before(); advance(raw * speed); SFX.after(m, a); } Amb.upd();
  if (!cur.doc) { slide(raw); if (two) { G3.lb = 0; cur.draw(cur.S, raw); G3.labels(); G3.grips(); } else { const k = G3.rs; if (still && k < .99) G3.sharp(1); /* đứng yên thì vẽ khung cuối ở độ nét cao nhất */ G3.glide(raw); G3.begin(); cur.draw(cur.S, raw); G3.end(); if (still && k < .99) { G3.rs = k; G3.rz = true; } }
    /* bảng số và đồ thị: khoảng 12 lần mỗi giây là đủ */ if (now > nextUI) { nextUI = now + 80; if (UI.sf && (Perf.nf = (Perf.nf ?? 0) + 1) % 6 === 0) Opts.live(); if (run) refresh(); { const a = $('#hud').offsetHeight + 1.2 * UI.fs, b = $('#foot').offsetHeight + 1.4 * UI.fs, z = cur.wr && (a !== G3.ht || b !== G3.hb); if (b !== G3.hb) document.documentElement.style.setProperty('--fh', $('#foot').offsetHeight + 'px'); G3.ht = a; G3.hb = b; if (z) G3.offset(); } if (cur.chart && sideR() && !UI.focus && !$('#chartw').hidden) { const [g, w, h] = fit($('#chart')); if (w > 30) cur.chart(g, w, h, cur.S, $('#chart').hv); } } }
  if (!document.hidden && (run && !cur.doc || now < hot)) raf ||= requestAnimationFrame(frame);
}
/* ---- Toàn màn hình: nút cố định ở góc dưới phải; lần đầu mở thì nút hiện thêm chữ, sau 12 giây thu lại còn biểu tượng ---- */
const Full = {
  on: () => document.fullscreenElement ?? document.webkitFullscreenElement,
  flip() { const d = document, e = d.documentElement; try { (this.on() ? d.exitFullscreen ?? d.webkitExitFullscreen : e.requestFullscreen ?? e.webkitRequestFullscreen).call(this.on() ? d : e)?.catch?.(() => { }); } catch { /* trình duyệt không cho phép */ } },
  init() {
    const b = $('#full'), can = document.fullscreenEnabled ?? document.webkitFullscreenEnabled; if (!can) { b.hidden = true; return; } const hide = () => b.classList.remove('moi'), upd = () => { const on = !!this.on(); b.title = on ? 'Thoát toàn màn hình' : 'Toàn màn hình'; b.setAttribute('aria-label', b.title); b.innerHTML = I(on ? '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>' : '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') + '<span>Toàn màn hình</span>'; hide(); };
    upd(); b.onclick = () => { hide(); this.flip(); }; for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, upd);
    let seen = false; try { seen = sessionStorage.getItem('phnhn1:fs'); sessionStorage.setItem('phnhn1:fs', '1'); } catch { /* không lưu được thì vẫn hỏi */ } if (!seen && !this.on() && !matchMedia('(display-mode: fullscreen)').matches) { b.classList.add('moi'); setTimeout(hide, 12000); }
  },
};
function start() {
  const fail = e => { $('#stage').insertAdjacentHTML('beforeend', '<p class="err">Máy này chưa bật WebGL nên không dựng được cảnh 3D. Hãy cập nhật Chrome hoặc Edge và bật tăng tốc phần cứng.</p>'); console.warn(e); }; readColors(); try { G3.init($('#cv')); } catch (e) { return fail(e); }
  for (const k of ['pointerdown', 'pointerup', 'wheel', 'keydown', 'input', 'click', 'touchmove']) document.addEventListener(k, () => wake(), { capture: true, passive: true }); document.addEventListener('pointermove', e => { if (e.buttons || e.target.id === 'chart') wake(); }, { capture: true, passive: true });
  Menu.init(); document.addEventListener('pointerdown', e => { if (e.target.closest('#stage')) hintOff(); }, true); document.addEventListener('toggle', e => { if (e.target.matches?.('.why')) { UI.why = e.target.open; saveUI(); } }, true); $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) open(b.dataset.id); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) open(b.dataset.go); }); $('#pT').onclick = () => { UI.back = false; UI.panel = !sideR(); UI.side = UI.panel ? 'panel' : 'intro'; layout(); };
  const only = () => { if (cur.doc) return; UI.focus = !UI.focus; layout(); }; $('#exit').onclick = only; $('#focus').onclick = () => { $('#dSet').close(); only(); }; $('#names').onclick = () => { UI.names = !UI.names; layout(); }; $('#theme').onclick = () => theme(UI.theme === 'dark' ? 'light' : 'dark');
  $('#snd').onclick = () => { if (Music.here()) { Music.menu(); return; } UI.snd = !UI.snd; if (UI.snd) Snd.wake(); Snd.mix(); layout(); }; Music.init();
  /* màn cảm ứng chỉ cho phát tiếng khi nhấc ngón tay, nên nghe cả touchend và click */ for (const k of ['pointerdown', 'keydown', 'touchend', 'click']) document.addEventListener(k, e => { if (UI.snd || Music.want()) { Snd.wake(); Snd.c?.addEventListener('statechange', () => Music.tick(), { once: true }); } }, true); document.addEventListener('visibilitychange', () => { if (document.hidden) { Music.tick(); setTimeout(() => { if (document.hidden) Snd.c?.suspend(); }, 700); } else { if (UI.snd || Music.want()) Snd.wake(); wake(); } });
  Full.init(); $('#help').onclick = () => { $('#dSet').close(); const d = $('#dHelp'); d.showModal(); d.scrollTop = 0; for (const e of d.children) e.scrollTop = 0; }; $('#dHelp').onclick = e => { if (e.target === e.currentTarget || e.target.closest('.close')) e.currentTarget.close(); };
  $('#go').onclick = toggle; $('#step').onclick = stepOnce; $('#again').onclick = () => { restart(); run = true; bar(); }; $('#slow').onclick = () => spd(-1); $('#fast').onclick = () => spd(1); $('#spd').onclick = () => { speed = SPD[(SPD.indexOf(speed) + 1) % SPD.length]; bar(); }; $('#zoom').onclick = e => { const b = e.target.closest('button'); if (b) { const k = +b.dataset.z; is2(cur) ? D2.zoom(k) : k ? G3.zoom(k) : G3.place(); } }; D2.init($('#c2')); const ch = $('#chart'); ch.onpointermove = e => { ch.hv = [e.offsetX, e.offsetY]; }; ch.onpointerleave = () => { ch.hv = null; };
  addEventListener('keydown', e => { if (e.target.closest('select,dialog') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'escape' && UI.focus) { UI.focus = false; layout(); } else if (k === ' ' && !e.target.closest('button,input')) { e.preventDefault(); toggle(); } else if (k === 'f') $('#focus').click(); else if (k === 'r') $('#again').click(); else if (k === 'n') stepOnce(); else if (k === '2' || k === '3') setDim(k + 'd'); });
  addEventListener('popstate', () => open(location.hash.slice(1), false)); addEventListener('resize', () => { setFs(); G3.jump = true; layout(); wake(); }); $('#dim').onclick = e => { const b = e.target.closest('button'); if (b) setDim(b.dataset.d); }; G3.view = {}; Perf.init(); if (flat()) G3.setFlat(true); paint(); G3.size(); open(location.hash.slice(1), false); wake();
}
