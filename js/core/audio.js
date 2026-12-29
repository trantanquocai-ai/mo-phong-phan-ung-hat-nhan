/* ---- Thuyết minh cho mục "Quy trình thực tế": mỗi bước một đoạn, luôn chạy khớp với hình; bước nào lời dài hơn thì hình chạy chậm lại cho vừa.
   Tệp mp3 nằm ở assets/audio/<giọng>/<bước>.mp3 và chỉ được tải khi người dùng bật thuyết minh. ---- */
/** Độ dài (giây) của từng đoạn. A, B: nhiệt hạch bằng từ trường, laser; P: phân hạch. nu, nam: giọng nữ, giọng nam; tt: lồng tiếng. */
const GIONG = {
  nu: { A0: 8.6, A1: 10.58, A2: 8.92, A3: 11.62, A4: 11.98, A5: 10.44, A6: 10.22, A7: 13.53, B0: 10.72, B1: 9.1, B2: 11.23, B3: 8.38, B4: 8.17, B5: 10.87, B6: 9.97, P0: 10.44, P1: 7.48, P2: 12.02, P3: 13.14, P4: 9.25, P5: 10.11, P6: 14.18 },
  nam: { A0: 8.35, A1: 11.16, A2: 9.03, A3: 11.7, A4: 12.06, A5: 9.9, A6: 10.87, A7: 13.03, B0: 10.72, B1: 8.82, B2: 12.09, B3: 8.67, B4: 8.2, B5: 10.04, B6: 9.72, P0: 10.33, P1: 7.52, P2: 11.98, P3: 12.81, P4: 9.32, P5: 10.87, P6: 14.4 },
  tt: { P0: 13.46, P1: 9.5, P2: 16.7, P3: 26.78, P4: 13.1, P5: 23.23, P6: 27.12 },
};
const Voice = {
  a: new Audio(), nx: new Audio(), key: '',
  now() { if (!cur?.vk || !UI.vo) return null; const [i, u] = cur.now(cur.S), k = cur.vk(cur.S) + i, c = this.clip(k); return c && { k: this.v(k) + '/' + k, n: cur.vk(cur.S) + (i + 1), c, u, r: this.rate() }; },
  v(k) { return UI.vt !== false && GIONG.tt[k] ? 'tt' : UI.vg; }, clip(k) { return GIONG[this.v(k)][k]; },
  rate() { if (!cur?.vk || !UI.vo) return 1; const [i] = cur.now(cur.S), c = this.clip(cur.vk(cur.S) + i), d = cur.steps(cur.S)[i][1]; return c ? Math.min(1, d / (c + .7)) : 1; },
  set(on) { UI.vo = on; if (!on) { this.a.pause(); this.key = ''; } for (const f of document.querySelectorAll('.fld.vo')) f.sync(); layout(); },
  tick() {
    const n = this.now(), a = this.a; if (!n || !run) { if (!a.paused) a.pause(); return; } if (n.k !== this.key) { this.key = n.k; a.src = `assets/audio/${n.k}.mp3`; if (this.clip(n.n)) { this.nx.preload = 'auto'; this.nx.src = `assets/audio/${this.v(n.n)}/${n.n}.mp3`; } }
    const t = n.u / n.r; if (t > n.c - .05) return; a.playbackRate = speed; if (a.readyState > 0 && Math.abs(a.currentTime - t) > .45 * Math.max(1, speed)) a.currentTime = t; if (a.paused && !this.w) { this.w = true; a.play().then(() => { this.w = false; }, () => { setTimeout(() => { this.w = false; }, 400); }); }
  },
  ui(el) { const f = document.createElement('div'); f.className = 'fld vo'; f.innerHTML = `<div class="lb">Thuyết minh</div><div class="vr"><button class="rv">${IG('<path d="M3 9v6h4l6 5V4L7 9z"/><path class="on ln" d="M16.500 9a4.500 4.500 0 0 1 0 6"/><path class="off ln" d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>')}<span></span></button><div class="seg" role="group" aria-label="Chọn giọng"><button data-v="nu">Giọng nữ</button><button data-v="nam">Giọng nam</button><button data-v="tt">Lồng tiếng</button></div></div>`; f.sync = () => { const r = $('.rv', f); r.setAttribute('aria-pressed', UI.vo); $('span', r).textContent = UI.vo ? 'Đang bật' : 'Đang tắt'; r.title = UI.vo ? 'Tắt thuyết minh' : 'Bật thuyết minh'; f.querySelectorAll('.seg button').forEach(b => { const k = cur?.vk ? cur.vk(cur.S) + 0 : ''; b.hidden = b.dataset.v === 'tt' && !GIONG.tt[k]; b.setAttribute('aria-pressed', UI.vo && b.dataset.v === Voice.v(k)); }); }; f.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { const v = b.dataset.v; if (v === 'tt') UI.vt = true; else { UI.vg = v; if (GIONG.tt[cur.vk(cur.S) + 0]) UI.vt = false; } this.set(true); } else this.set(!UI.vo); }; f.sync(); el.append(f); },
};

/* ============================================================
   ÂM THANH: tổng hợp trực tiếp bằng Web Audio, không cần tệp ngoài
   SFX: tiếng bắn phá, va chạm, bùng nổ. Amb: tiếng máy chạy. Không có nhạc nền.
   ============================================================ */
const Snd = {
  c: null, V: .5, on: () => UI.snd === true,
  /** Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm lần đầu. */
  wake() {
    if (!this.c) {
      const K = window.AudioContext || window.webkitAudioContext; if (!K) return; const c = this.c = new K(); this.build(c, c.destination);
    }
    if (this.c.state === 'suspended' && !document.hidden) this.c.resume().catch(() => { });
  },
  mix() { if (this.c) this.fx.gain.setTargetAtTime(this.on() ? this.V : 0, this.c.currentTime, .05); },
  build(c, out) {
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = .002; lim.release.value = .2; lim.connect(out);
    this.fx = c.createGain(); this.fx.gain.value = this.on() ? this.V : 0; this.fx.connect(lim); this.am = c.createGain(); this.am.gain.value = .5; this.am.connect(lim);
    const n = this.nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    /* vang phòng */ const L = Math.round(c.sampleRate * 2.4), r = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += (Math.random() * 2 - 1 - lp) * (.55 - .45 * t); q[i] = lp * (1 - t) ** 3.2; } }
    const f = c.createGain(); f.gain.value = .22; this.rx = c.createConvolver(); this.rx.buffer = r; this.rx.connect(f); f.connect(this.fx);
  },
  ready() { return this.c && this.c.state === 'running' && this.on(); },
};
/** Tiếng động: mỗi hàm nhận độ mạnh v (0 đến 1). */
const SFX = {
  last: {}, env(v, t, a, d) { const g = Snd.c.createGain(); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(Math.max(2e-4, v), t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + a + d); g.connect(Snd.fx); return g; },
  tone(ty, f0, f1, v, t, a, d, wet) { const o = Snd.c.createOscillator(), g = this.env(v, t, a, d); o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(g); if (wet) g.connect(Snd.rx); o.start(t); o.stop(t + a + d + .05); },
  noise(ty, f0, f1, q, v, t, a, d, wet) { const s = Snd.c.createBufferSource(), b = Snd.c.createBiquadFilter(), g = this.env(v, t, a, d); s.buffer = Snd.nz; s.loop = true; b.type = ty; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + a + d); s.connect(b); b.connect(g); if (wet) g.connect(Snd.rx); s.start(t, Math.random()); s.stop(t + a + d + .05); },
  /* hạt lao tới */ whoosh(v, t, d = 1.7) { this.noise('bandpass', 260, 1900, 1.6, .34 * v, t, d * .88, d * .16); },
  /* va chạm */ hit(v, t) { this.tone('sine', 210, 62, .75 * v, t, .003, .22, 1); this.tone('triangle', 920, 380, .2 * v, t, .002, .07); this.noise('bandpass', 2400, 700, .8, .55 * v, t, .002, .09, 1); },
  /* bật ra */ ping(v, t) { this.tone('triangle', 640, 520, .32 * v, t, .002, .2, 1); this.noise('highpass', 2600, 2000, .7, .22 * v, t, .001, .05); },
  /* hạt nhỏ bật ra hoặc chạm vào vật chắn */ tick(v, t) { const f = 900 + Math.random() * 900; this.tone('sine', f, f * .55, .2 * v, t, .001, .05); this.noise('highpass', 3200, 2600, .7, .1 * v, t, .001, .025); },
  /* tia γ, xung laser */ zap(v, t) { this.tone('sawtooth', 2300, 190, .12 * v, t, .004, .3, 1); this.tone('sine', 3100, 420, .2 * v, t, .004, .34, 1); },
  /* nổ */ boom(v, t) { this.tone('sine', 128, 30, 1 * v, t, .005, 1.05, 1); this.tone('triangle', 74, 26, .5 * v, t, .01, 1.3); this.noise('lowpass', 3800, 120, .5, .95 * v, t, .004, 1.1, 1); this.noise('bandpass', 1500, 500, .7, .4 * v, t, .001, .13); },
  /* bùng nổ lớn: tiếng nổ, đợt rền kéo dài, tàn lửa lách tách */ blast(v, t) { this.boom(v, t); this.tone('sine', 62, 21, 1 * v, t + .05, .12, 3.6); this.noise('lowpass', 900, 60, .6, 1.1 * v, t + .1, .25, 4, 1); this.noise('lowpass', 2400, 200, .5, .5 * v, t + .25, .1, 1.6, 1); for (let i = 0; i < 26; i++) this.noise('bandpass', 1200 + Math.random() * 2600, 900, 3, .16 * v * (1 - i / 30), t + .5 + i * .11 + Math.random() * .1, .001, .04); },
  /* nén vào trong */ rise(v, t, d) { this.noise('bandpass', 180, 2600, 2, .4 * v, t, d * .95, .12); this.tone('sawtooth', 48, 330, .1 * v, t, d * .95, .1); },
  /** Phát một tiếng; gap là khoảng cách tối thiểu (giây) giữa hai tiếng cùng loại để không bị dồn. */
  play(k, v = 1, dly = 0, x) { if (!Snd.ready()) return; const t = Snd.c.currentTime + dly, gap = { tick: .085, hit: .05, boom: .07, zap: .06 }[k] ?? .02; if (t - (this.last[k] ?? -9) < gap) return; this.last[k] = t; this[k](v * (cur.vk && UI.vo ? .5 : 1), t + .005, x); },
  /** Mốc thời gian có tiếng của từng mô phỏng: [giây, loại, độ mạnh]. */
  cue: {
    'phan-hach': S => [[.15, 'whoosh', .8], [2, S.mode === 's' ? 'ping' : 'hit', 1], ...(S.mode === 'f' ? [[7, 'boom', 1], ...Array.from({ length: S.nf }, (_, i) => [TE + i * .09, 'tick', 1]), [TE + .5, 'zap', .6]] : S.mode === 'g' ? [[5.4, 'zap', .9]] : [])],
    'nhiet-hach': S => [[.5, 'whoosh', .8], ...(S.fus ? [[3.2, 'hit', 1], [4.4, 'boom', 1]] : [[2.4, 'ping', 1]])],
    'day-2d': S => G2[S.p.n].flatMap((c, g) => [[g * T2 + .05, 'whoosh', .5], [g * T2 + F2, 'hit', .7], ...Array.from({ length: Math.min(4, c) }, (_, i) => [(g + 1) * T2 + i * .08, 'boom', Math.min(1, .5 + c * .06) * (1 - i * .15)])]),
    alpha: S => [[S.w + 1.6, 'hit', .7]], 'beta-tru': S => [[S.w + 1.4, 'tick', 1.6]], 'beta-cong': S => [[S.w + 1.4, 'tick', 1.6], [S.w + 3.5, 'hit', .6], [S.w + 3.52, 'zap', 1]], gamma: S => GAM[S.p.q].u.map((_, i) => [S.w + i * 1.7, 'zap', 1]),
    'quy-trinh': S => {
      const L = QTX[S.p.m], a = stStart(L), z = a[a.length - 1], o = [[z + .5, 'whoosh', .8], [z + 3.2, 'hit', 1], [z + 4.4, 'boom', 1]];
      if (S.p.m === 'A') return [...o, ...[0, 1, 2].map(i => [a[3] + 1.5 + i * 3, 'tick', 1.4]), ...S.fu.filter(f => f.t < L[6][1]).map(f => [a[6] + f.t, 'boom', .35])];
      return [...o, ...[0, 5.4].flatMap(d => [[a[2] + d + .05, 'zap', 1], [a[2] + d + 1, 'zap', .7], [a[2] + d + 1.6, 'zap', .8], [a[2] + d + 2.2, 'zap', .9], [a[2] + d + 3.6, 'hit', .8]]), [a[3] + .05, 'zap', 1], [a[3] + 1.1, 'hit', .9], [a[4] + 1.2, 'rise', 1, 5.9], [a[5], 'blast', 1]];
    },
    'quy-trinh-ph': S => { const a = stStart(QPH), w = S.W[0]; return [[a[1] + .2, 'whoosh', .6], ...Array.from({ length: 18 }, (_, i) => [a[2] + .1 + i * .5, 'hit', .45]), ...w.P.slice(1, w.n + 1).map(p => [a[3] + p[0], 'ping', .7]), [a[5] + .15, 'whoosh', .8], [a[5] + 2, 'hit', 1], [a[6], 'boom', 1], ...[0, 1, 2].map(i => [a[6] + 1 + i * .09, 'tick', 1]), [a[6] + 1.5, 'zap', .6]]; },
  },
  /** Mô phỏng chạy ngẫu nhiên: so số sự kiện trước và sau mỗi khung hình. */
  watch: { 'the-he': S => S.c, tokamak: S => S.n, 'ion-hoa': S => S.nI, 'dam-xuyen': S => S.L.reduce((n, q) => n + (q.dn === undefined ? 0 : 1), 0), 'ban-ra': S => S.N - byId['ban-ra'].left(S, S.u) },
  /** Số tín hiệu đầu dò vừa ghi được trong khung hình này. */
  det: { pet: (S, t) => S.E.some(e => e.done >= t && !e.s1 && !e.s2), 'danh-dau': (S, t) => (S.p.v === 'y' ? S.G : S.B).some(g => g.t >= t && (S.p.v === 'y' ? g.up : g.h)) },
  was: 0, tb: 0,
  before() { const w = this.watch[cur.id]; this.was = w ? w(cur.S) : 0; this.tb = cur.S.tb; return cur.S.t; },
  after(m, t0) {
    const S = m.S; if (!Snd.ready()) return; const L = this.cue[m.id]; if (L) for (const [t, k, v, x] of L(S)) if (t >= t0 && t < S.t) this.play(k, v, 0, x && x / (speed * Voice.rate()));
    if (this.det[m.id]?.(S, t0)) this.play('tick', .45); const w = this.watch[m.id]; if (!w) return; const n = w(S) - this.was; if (m.id === 'the-he') { if (S.tb && !this.tb) return this.play('blast', 1); if (S.tb) return; }
    if (n > 0) m.id === 'the-he' ? this.play('boom', S.g < 3 ? .75 : S.g < 6 ? .5 : .38) : m.id === 'tokamak' ? this.play('boom', .28) : this.play('tick', m.id === 'ban-ra' ? 1 : m.id === 'ion-hoa' ? .5 : .8);
  },
};
/** Tiếng máy chạy liên tục. Mỗi lớp là một nguồn âm; mức to nhỏ tính lại theo trạng thái của mô phỏng ở từng khung hình. */
const Amb = {
  G: {}, lv: {},
  /** Vị trí trái phải của từng nguồn âm trong nhà máy điện. */
  pan: { reactor: -.6, pump: -.4, steam: -.25, turbine: .05, gen: .25, tower: .7 },
  kit(name) {
    const c = Snd.c, out = c.createGain(), p = c.createStereoPanner(); out.gain.value = 0; p.pan.value = this.pan[name] ?? 0; out.connect(p); p.connect(Snd.am);
    const R = { out, f: [] }, G = (v, to = out) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, F = (ty, f, q, to) => { const b = c.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const osc = (ty, f, v, to = out, sp = 0) => { const o = c.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(G(v, to)); o.start(); if (sp) R.f.push([o.frequency, f]); return o; }, noi = (ty, f, q, v, to = out, sp = 0) => { const s = c.createBufferSource(), b = F(ty, f, q, G(v, to)); s.buffer = Snd.nz; s.loop = true; s.connect(b); s.start(0, Math.random()); if (sp) R.f.push([b.frequency, f]); return b; };
    /* bộ điều biến: làm to nhỏ theo nhịp f, sâu d */ const trem = (f, d, ty = 'sine') => { const g = G(1 - d / 2), o = c.createOscillator(), k = c.createGain(); o.type = ty; o.frequency.value = f; k.gain.value = d / 2; o.connect(k); k.connect(g.gain); o.start(); return g; };
    ({
      /* lò phản ứng: nước vòng 1 chảy xiết trong thùng lò */ reactor() { noi('lowpass', 150, .7, 1.5); osc('sine', 46, .32); noi('bandpass', 420, .8, .22, trem(.7, .4)); },
      /* bơm: động cơ và cánh bơm */ pump() { const g = trem(12.5, .5); osc('triangle', 49, .5, g); osc('sine', 98, .3, g); osc('sine', 294, .07, g); noi('bandpass', 620, 1, .28, g); },
      /* hơi nước áp suất cao trong ống */ steam() { noi('highpass', 2600, .5, .3, trem(.35, .25)); noi('bandpass', 1500, .7, .3); },
      /* tua-bin: tiếng rít tăng dần theo tốc độ quay */ turbine() { const l = F('lowpass', 1100, .6, G(.4)); osc('sawtooth', 100, .16, l, 1); osc('sawtooth', 201, .12, l, 1); osc('sine', 640, .07, out, 1); osc('sine', 1283, .035, out, 1); noi('bandpass', 900, 1.4, .5, out, 1); },
      /* máy phát, máy biến áp: tiếng ù điện 50 Hz và họa âm */ gen() { osc('sine', 100, .34); osc('sine', 200, .16); osc('sine', 300, .09); osc('triangle', 400, .03); },
      /* nước rơi trong tháp làm mát */ tower() { noi('bandpass', 850, .4, .45, trem(.22, .3)); noi('highpass', 3200, .5, .14, trem(.31, .4)); },
      /* quạt làm mát của máy */ fan() { noi('bandpass', 480, .6, .55); noi('highpass', 2400, .4, .05); osc('sine', 118, .16); osc('sine', 236, .06); },
      /* động cơ điện kéo bàn trượt, quay cần máy */ servo() { const l = F('lowpass', 1500, 1.2, G(.5, trem(23, .3))); osc('sawtooth', 146, .3, l); osc('triangle', 439, .22, l); noi('bandpass', 1900, 2, .16); },
      /* máy gia tốc phát tia: xung lặp đều nghe thành tiếng rè */ beam() { const g = trem(30, .9, 'square'), l = F('bandpass', 900, .8, g); osc('sawtooth', 180, .5, l); osc('square', 360, .14, l); noi('bandpass', 2300, 1.2, .3, g); },
      /* bơm chân không */ vac() { const g = trem(7.5, .55); osc('triangle', 58, .5, g); noi('lowpass', 420, 1, .7, g); osc('sine', 610, .045); osc('sine', 1224, .02); },
      /* nguồn điện cao áp */ hv() { const l = F('lowpass', 900, .8, G(.55)); osc('sawtooth', 100, .26, l); osc('sawtooth', 100.6, .2, l); osc('sine', 300, .1); noi('highpass', 5200, .7, .08, trem(50, .9, 'square')); },
      /* phóng điện trong khí loãng, plasma */ plasma() { noi('bandpass', 260, 1.6, .9, trem(1.3, .5)); noi('bandpass', 1250, 3, .3, trem(3.7, .8)); osc('sine', 72, .3, trem(.6, .5)); },
      /* cuộn dây từ trường */ coil() { osc('sine', 60, .4); osc('sine', 120, .24); osc('triangle', 241, .06, trem(.5, .6)); },
      /* khí phun qua van */ gas() { noi('highpass', 1900, .6, .5, trem(.9, .5)); },
      /* chuông báo dập lò */ alarm() { const g = trem(2, 1, 'square'); osc('square', 740, .08, g); osc('sine', 740, .2, g); osc('sine', 988, .12, g); },
    })[name](); return R;
  },
  /** Mức của từng lớp; r là tốc độ quay tương đối của máy. */
  map: {
    'nha-may': S => ({ reactor: .35 + .5 * S.q, pump: .5, steam: S.q > .12 ? .15 + .5 * S.q : 0, turbine: [S.el * 2.1, clamp(S.el * 3, .25, 1)], gen: S.el * 2.4, tower: S.q > .12 ? .5 : .2, alarm: S.p.rod >= 100 && S.f > .03 ? .8 : 0 }),
    tokamak: S => ({ vac: .3, coil: .7, plasma: .35 + .35 * clamp(Math.log(S.p.T) / 4.4, 0, 1) }),
    pet: S => ({ fan: S.p.v === 'm' ? .8 : .35, servo: S.p.v === 'm' && S.t > .1 && S.t < 2.9 ? .6 : 0 }),
    'xa-tri': S => { const q = byId['xa-tri'].now(S), s = S.p.N > 12; return { fan: .5, servo: s || !q.on && S.p.N > 1 ? .55 : 0, beam: q.on ? .6 : 0 }; },
    'danh-dau': S => S.p.v === 'y' ? { fan: .45 } : {},
    'quy-trinh-ph': S => { const i = byId['quy-trinh-ph'].now(S)[0]; return i > 4 ? {} : { vac: i < 2 ? .7 : .35, hv: i ? .7 : .45, plasma: i === 0 ? .7 : i < 3 ? .3 : 0, fan: .2 }; },
    'quy-trinh': S => { const [i, u] = byId['quy-trinh'].now(S); if (i === QTX[S.p.m].length - 1) return {}; return S.p.m === 'A' ? { vac: i ? .25 : .9, coil: i ? .7 : 0, gas: i === 2 ? .5 : 0, plasma: i < 3 ? 0 : i === 3 ? .35 : .65, hv: i === 3 || i === 5 ? .5 : 0, beam: i === 5 && u > 1.5 ? .22 : 0 } : i < 3 ? { fan: .4, servo: i === 1 ? .35 : 0, hv: i === 2 ? .5 : 0 } : {}; },
  },
  upd() {
    const c = Snd.c; if (!c || c.state !== 'running') return; const f = Snd.on() && run && !cur.doc && this.map[cur.id], L = f ? f(cur.S) : {}, k = cur.vk && UI.vo ? .45 : 1;
    for (const n of new Set([...Object.keys(L), ...Object.keys(this.lv)])) {
      const [v, r = 1] = [L[n] ?? 0].flat(), x = v * k, o = this.lv[n]; if (!o && x < .01) continue; const g = this.G[n] ??= this.kit(n); if (!o || Math.abs(o[0] - x) > .004) g.out.gain.setTargetAtTime(x, c.currentTime, x < .01 ? .12 : .25); if (!o || Math.abs(o[1] - r) > .004) for (const [p, f0] of g.f) p.setTargetAtTime(f0 * r, c.currentTime, 1.2); if (x < .01) delete this.lv[n]; else this.lv[n] = [x, r];
    }
  },
};
