/* ============================================================
   ÂM THANH: tổng hợp trực tiếp bằng Web Audio, không cần tệp ngoài
   SFX: tiếng bắn phá, va chạm, bùng nổ. Amb: tiếng máy chạy.
   Piano, Music: nhạc nền êm, chỉ có ở nhóm Tổng quan và mục Xác định tuổi ¹⁴C.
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
    this.fx = c.createGain(); this.fx.gain.value = this.on() ? this.V : 0; this.fx.connect(lim); this.mu = c.createGain(); this.mu.gain.value = 1.5; this.mu.connect(lim); this.am = c.createGain(); this.am.gain.value = .5; this.am.connect(lim);
    const n = this.nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    /* vang phòng */ const L = Math.round(c.sampleRate * 2.4), r = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += (Math.random() * 2 - 1 - lp) * (.55 - .45 * t); q[i] = lp * (1 - t) ** 3.2; } }
    const f = c.createGain(); f.gain.value = .22; this.rx = c.createConvolver(); this.rx.buffer = r; this.rx.connect(f); f.connect(this.fx); const w = c.createGain(); w.gain.value = .3; this.rv = c.createConvolver(); this.rv.buffer = r; this.rv.connect(w); w.connect(this.mu);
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
  play(k, v = 1, dly = 0, x) { if (!Snd.ready()) return; const t = Snd.c.currentTime + dly, gap = { tick: .085, hit: .05, boom: .07, zap: .06 }[k] ?? .02; if (t - (this.last[k] ?? -9) < gap) return; this.last[k] = t; this[k](v, t + .005, x); },
  /** Mốc thời gian có tiếng của từng mô phỏng: [giây, loại, độ mạnh]. */
  cue: {
    'phan-hach': S => [[.15, 'whoosh', .8], [2, S.mode === 's' ? 'ping' : 'hit', 1], ...(S.mode === 'f' ? [[7, 'boom', 1], ...Array.from({ length: S.nf }, (_, i) => [TE + i * .09, 'tick', 1]), [TE + .5, 'zap', .6]] : S.mode === 'g' ? [[5.4, 'zap', .9]] : [])],
    'nhiet-hach': S => [[.5, 'whoosh', .8], ...(S.fus ? [[3.2, 'hit', 1], [4.4, 'boom', 1]] : [[2.4, 'ping', 1]])],
    'day-2d': S => G2[S.p.n].flatMap((c, g) => [[g * T2 + .05, 'whoosh', .5], [g * T2 + F2, 'hit', .7], ...Array.from({ length: Math.min(4, c) }, (_, i) => [(g + 1) * T2 + i * .08, 'boom', Math.min(1, .5 + c * .06) * (1 - i * .15)])]),
    alpha: S => [[S.w + 1.6, 'hit', .7]], 'beta-tru': S => [[S.w + 1.4, 'tick', 1.6]], 'beta-cong': S => [[S.w + 1.4, 'tick', 1.6], [S.w + 3.5, 'hit', .6], [S.w + 3.52, 'zap', 1]], gamma: S => GAM[S.p.q].u.map((_, i) => [S.w + i * GT2, 'zap', 1]),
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
    const S = m.S; if (!Snd.ready()) return; const L = this.cue[m.id]; if (L) for (const [t, k, v, x] of L(S)) if (t >= t0 && t < S.t) this.play(k, v, 0, x && x / speed);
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
    const c = Snd.c; if (!c || c.state !== 'running') return; const f = Snd.on() && run && !cur.doc && this.map[cur.id], L = f ? f(cur.S) : {};
    for (const n of new Set([...Object.keys(L), ...Object.keys(this.lv)])) {
      const [v, r = 1] = [L[n] ?? 0].flat(), x = v, o = this.lv[n]; if (!o && x < .01) continue; const g = this.G[n] ??= this.kit(n); if (!o || Math.abs(o[0] - x) > .004) g.out.gain.setTargetAtTime(x, c.currentTime, x < .01 ? .12 : .25); if (!o || Math.abs(o[1] - r) > .004) for (const [p, f0] of g.f) p.setTargetAtTime(f0 * r, c.currentTime, 1.2); if (x < .01) delete this.lv[n]; else this.lv[n] = [x, r];
    }
  },
};
/** Đàn piano: mỗi phím dựng một lần bằng cách cộng các họa âm của dây đàn rồi giữ lại để dùng tiếp. Phần tính nằm ở luồng riêng để cảnh 3D không bị khựng. */
const pianoWave = (m, SR) => {
  const lim = (x, a, b) => Math.min(b, Math.max(a, x)), f0 = 440 * 2 ** ((m - 69) / 12), T = lim(6.2 - (m - 36) * .07, 2.2, 6.2), N = Math.round(T * SR), d = new Float32Array(N), iB = 1.1e-4 * 2 ** ((m - 48) / 11), tau = 2.6 * 2 ** (-(m - 48) / 21), H = Math.min(22, Math.floor(8500 / f0));
  for (let n = 1; n <= H; n++) {
    const fn = n * f0 * Math.sqrt(1 + iB * n * n), a = (.25 + Math.abs(Math.sin(n * Math.PI * .122))) / n ** (.75 + (m - 36) * .012) * Math.exp(-fn / 2600), t1 = tau / (1 + .28 * (n - 1)), dt = 1 / SR;
    for (const s of [-1, 1]) { const w = 2 * Math.PI * fn * (1 + s * 1.7e-4) * dt, c = 2 * Math.cos(w); let y1 = Math.sin(-w + n), y2 = Math.sin(-2 * w + n), e1 = a * .36, e2 = a * .14; const k1 = Math.exp(-dt / (t1 * .32)), k2 = Math.exp(-dt / (t1 * 1.5)); for (let i = 0; i < N; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * (e1 + e2); e1 *= k1; e2 *= k2; } }
  }
  /* tiếng búa gõ, vào nốt và tắt nốt êm */ let lp = 0; for (let i = 0; i < SR * .05; i++) { lp += (Math.random() * 2 - 1 - lp) * .12; d[i] += lp * .22 * Math.exp(-i / (SR * .009)); } const A = SR * .003, Z = SR * .25; for (let i = 0; i < A; i++) d[i] *= i / A; for (let i = 0; i < Z; i++) d[N - 1 - i] *= i / Z; let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < N; i++) d[i] *= .8 / pk; return d;
};
const Piano = {
  B: {}, SR: 24000, w: null, asked: {},
  put(m, d) { const b = Snd.c.createBuffer(1, d.length, this.SR); b.copyToChannel(d, 0); return this.B[m] = b; },
  key(m) { return this.B[m] ?? this.put(m, pianoWave(m, this.SR)); },
  /** Nhờ luồng riêng dựng sẵn các phím theo thứ tự sẽ dùng. Trình duyệt không cho thì phím nào tới lượt mới dựng. */
  ready(L) {
    if (this.w === null) try { this.w = new Worker(URL.createObjectURL(new Blob([`const f = ${pianoWave}; onmessage = e => { const d = f(e.data, ${this.SR}); postMessage([e.data, d], [d.buffer]); };`], { type: 'text/javascript' }))); this.w.onmessage = e => { this.B[e.data[0]] ??= this.put(...e.data); }; this.w.onerror = () => { this.w = false; }; } catch { this.w = false; }
    if (this.w) for (const m of L) if (!this.B[m] && !this.asked[m]) { this.asked[m] = 1; this.w.postMessage(m); }
  },
  /** Gõ phím m lúc t, lực v, giữ trong h giây rồi nhả bàn đạp. */
  hit(m, t, v, h, out) { const c = Snd.c, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(); s.buffer = this.key(m); f.type = 'lowpass'; f.frequency.value = 900 + 5200 * v ** 1.3; p.pan.value = clamp((m - 64) / 60, -.45, .45); g.gain.setValueAtTime(v * .5, t); g.gain.setTargetAtTime(0, t + h, .16); s.connect(f); f.connect(g); g.connect(p); p.connect(out); s.start(t); s.stop(t + h + 1.2); },
};
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, mid = s => { const q = s.match(/^([A-G])([#b]?)(\d)$/); return NOTE[q[1]] + (q[2] === '#' ? 1 : q[2] === 'b' ? -1 : 0) + 12 * (+q[3] + 1); };
/** Các bản nhạc, đều thuộc phạm vi công cộng. Mỗi nốt: [lúc gõ (giây), phím, lực, thời gian giữ]. */
const PIECES = [
  /* Passacaglia: chủ đề và vòng hòa âm tám hợp âm của Handel (HWV 432, 1720), các biến khúc soạn riêng cho ứng dụng này */
  ['Passacaglia', 'chủ đề của G. F. Handel', () => {
    const o = [], q = .74, CH = [['G2', 'G4 Bb4 D5'], ['C3', 'G4 C5 Eb5'], ['F2', 'F4 A4 C5'], ['Bb2', 'F4 Bb4 D5'], ['Eb2', 'Eb4 G4 Bb4'], ['A2', 'Eb4 A4 C5'], ['D2', 'D4 F#4 A4'], ['G2', 'D4 G4 Bb4']].map(([b, r]) => [mid(b), r.split(' ').map(mid)]); let t = .2;
    const put = (b, m, v, h) => o.push([t + b * q, m, v * (.94 + Math.random() * .1), h * q]), SC = [7, 9, 10, 0, 2, 3, 5].map(x => x % 12), dn = (m, k, fs) => { /* k bậc xuống trong thang âm Sol thứ */ while (k > 0) { m--; const p = m % 12; if (SC.includes(p) && !(fs && p === 5) || fs && p === 6) k--; } return m; };
    const L = { lo: (b, v) => { put(0, b, v, 2); put(0, b + 12, v * .7, 2); }, arp: (b, r, v) => [b, b + (b === 45 ? 6 : 7), b + 12, b + ([43, 48, 45].includes(b) ? 15 : 16)].forEach((x, j) => put(j * .5, x, v * (j ? .7 : 1), 2 - j * .5)) };
    const V = [
      /* 1: chủ đề, hợp âm chấm dôi */ (b, r, i) => { L.lo(b, .4); r.forEach(x => put(0, x, x === r[2] ? .52 : .3, 1.5)); put(1.5, r[2], .4, .5); },
      /* 2: tay trái rải */ (b, r, i) => { L.arp(b, r, .38); put(0, r[2], .56, 1.5); put(0, r[0], .28, 1.5); put(1.5, r[2], .42, .5); },
      /* 3: tay phải rải hợp âm móc đơn từ trên xuống */ (b, r, i) => { L.lo(b, .38); [r[2], r[1], r[0], r[1]].forEach((x, j) => put(j * .5, x, j ? .4 : .56, 1.2)); },
      /* 4: chạy thang âm đi xuống */ (b, r, i) => { L.arp(b, r, .36); const f = i === 6; [0, 1, 2, 1].forEach((k, j) => put(j * .5, dn(r[2], k, f) + 12, j ? .42 : .56, .7)); put(0, r[1], .26, 2); },
      /* 5: móc kép, bè cao nhấn giai điệu */ (b, r, i) => { L.arp(b, r, .4); for (let j = 0; j < 8; j++) put(j * .25, [r[2] + 12, r[1], r[2], r[1], r[2] + 12, r[0], r[2], r[1]][j], j % 4 ? .32 : .6, .9); },
      /* 6: móc kép rải rộng hai quãng tám */ (b, r, i) => { L.lo(b, .48); [r[0], r[1], r[2], r[0] + 12, r[1] + 12, r[0] + 12, r[2], r[1]].forEach((x, j) => put(j * .25, x, j === 4 ? .62 : .42, 1)); },
      /* 7: quãng tám, mạnh nhất */ (b, r, i) => { L.arp(b, r, .5); put(0, r[2] + 12, .7, 1.5); put(0, r[2], .52, 1.5); put(0, r[1], .36, 1.5); put(1.5, r[2] + 12, .56, .5); put(1.5, r[2], .42, .5); },
      /* 8: chủ đề trở lại, nhẹ dần */ (b, r, i) => { L.arp(b, r, .28); put(0, r[2], .42, 1.5); put(0, r[0], .2, 1.5); put(1.5, r[2], .3, .5); },
    ];
    V.forEach((f, n) => CH.forEach(([b, r], i) => { f(b, r, i); t += 2 * q * (n === 7 && i > 5 ? 1.35 : 1); })); [31, 43, 55, 58, 62, 67].forEach((m, j) => o.push([t + j * .07, m, .34, 4])); return [o, t + 6];
  }],
  /* Für Elise: đoạn A – A – B – A */
  ['Für Elise', 'L. van Beethoven', () => {
    const o = [], s = .215; let t = .3; const bar = (r, l, v = 1, k = 1) => { const R = r.split(' '), G = l ? l.split(' ') : [], z = s * k; R.forEach((x, i) => { if (x === '.') return; let h = 1; while (R[i + h] === '.') h++; o.push([t + i * z, mid(x), (i ? .42 : .5) * v * (.95 + Math.random() * .1), Math.max(h, 2) * z]); }); G.forEach((x, i) => { if (x !== '.') o.push([t + i * z, mid(x), (i ? .27 : .36) * v, (6 - i) * z]); }); t += R.length * z; };
    const Am = 'A2 E3 A3', E = 'E2 E3 G#3', up = 'E5 D#5', A = (end, v) => { bar('E5 D#5 E5 B4 D5 C5', '', v); bar('A4 . . C4 E4 A4', Am, v); bar('B4 . . E4 G#4 B4', E, v); bar('C5 . . E4 E5 D#5', Am, v); bar('E5 D#5 E5 B4 D5 C5', '', v); bar('A4 . . C4 E4 A4', Am, v); bar('B4 . . E4 C5 B4', E, v); end(); };
    const B = () => { bar('E5 . . G4 F5 E5', 'C3 G3 C4', 1.12); bar('D5 . . F4 E5 D5', 'G2 G3 B3', 1.08); bar('C5 . . E4 D5 C5', Am, 1.02); bar('B4 . . E4 E5 .', 'E2 E3', .95); bar('. E5 E6 . . D#5', '', .9); bar('E5 . . D#5 E5 D#5', '', .82, 1.12); };
    bar(up, '', .9); A(() => bar('A4 . . . ' + up, Am), 1); A(() => bar('A4 . . B4 C5 D5', Am), .86); B(); A(() => bar('A4 . . B4 C5 D5', Am), 1); B(); A(() => { bar('A4 . . . . .', 'A2 E3 A3 C4 E4 .', .8, 1.5); }, .85); return [o, t + 3.5];
  }],
];
/** Nhạc nền: phát ở nhóm Tổng quan và mục Xác định tuổi ¹⁴C, nối liền mạch giữa hai nơi; sang mục khác thì nhỏ dần rồi dừng, quay lại thì chơi tiếp từ chỗ cũ.
    UI.mu: 1, 2 là bản đang chọn, 0 là tắt; trình duyệt nhớ lựa chọn. */
const Music = {
  on: false, L: null, k: 0, n: 0, t0: 0, end: 0, pos: 0, bus: null,
  here: () => !!cur && (cur.g === 'tq' || cur.id === 'tuoi-c14'),
  want() { return this.here() && UI.mu > 0 && !document.hidden; },
  /** Thử phát ngay khi vào trang; trình duyệt chặn thì cú bấm hoặc phím đầu tiên sẽ bật. */
  enter() { this.sy(); if (this.want()) Snd.wake(); this.tick(); },
  /** Gọi đều mỗi 0,2 giây: xếp trước các nốt trong 1,6 giây tới. */
  tick() {
    const c = Snd.c; if (!this.want()) { if (this.on) this.halt(); return; } if (!c || c.state !== 'running') return; if (this.k !== UI.mu) this.load();
    if (!this.on) { if (Piano.w && !this.L.slice(this.n, this.n + 14).every(x => Piano.B[x[1]])) return; this.on = true; const b = this.bus = c.createGain(); b.gain.setValueAtTime(1e-4, c.currentTime); b.gain.setTargetAtTime(.6, c.currentTime, .35); b.connect(Snd.mu); b.connect(Snd.rv); this.t0 = c.currentTime + .25 - this.pos; }
    let k = 0; const t = c.currentTime - this.t0; while (this.n < this.L.length && this.L[this.n][0] < t + 1.6 && k < 24) { const [a, m, v, h] = this.L[this.n], late = a - t; if (!Piano.B[m] && late > .5) { if (Piano.w) break; if (k) { Piano.key(m); break; } } if (late > -.08) Piano.hit(m, Math.max(c.currentTime, this.t0 + a), v, h, this.bus); this.n++; k++; }
    if (t > this.end) { this.halt(); this.seek(0); }
  },
  load() { const [L, e] = PIECES[UI.mu - 1][2](); this.L = L.sort((a, b) => a[0] - b[0]); this.end = e; this.k = UI.mu; this.seek(0); Piano.ready([...new Set(this.L.map(x => x[1]))]); },
  seek(p) { this.pos = p; this.n = this.L.findIndex(x => x[0] >= p); if (this.n < 0) this.n = this.L.length; },
  halt() { const c = Snd.c, b = this.bus; this.on = false; this.seek(Math.max(0, c.currentTime - this.t0)); b.gain.cancelScheduledValues(c.currentTime); b.gain.setTargetAtTime(0, c.currentTime, .35); setTimeout(() => b.disconnect(), 2600); this.bus = null; },
  /** Bấm nút loa: bản thứ nhất, bản thứ hai, tắt. Đang chờ trình duyệt cho phép thì cú bấm đầu chỉ để phát. */
  press() { if (UI.mu && Snd.c?.state !== 'running' && !this.on) Snd.wake(); else { if (this.on) this.halt(); UI.mu = (UI.mu + 1) % (PIECES.length + 1); this.k = 0; this.pos = 0; if (UI.mu) Snd.wake(); saveUI(); } this.sy(); this.tick(); },
  /** Nút loa đổi vai theo trang: chỉnh nhạc ở nơi có nhạc, chỉnh tiếng mô phỏng ở các mục khác. */
  sy() { const e = $('#snd'), h = this.here(), on = h ? UI.mu > 0 : UI.snd, n = PIECES.length; e.hidden = !!cur?.home; e.setAttribute('aria-pressed', on); $('span', e).textContent = !h ? 'Âm thanh' : UI.mu ? PIECES[UI.mu - 1][0] : 'Nhạc'; e.title = !h ? (on ? 'Tắt âm thanh' : 'Bật âm thanh') : !UI.mu ? 'Phát nhạc: ' + PIECES[0][0] : UI.mu < n ? 'Chuyển sang: ' + PIECES[UI.mu][0] : 'Tắt nhạc'; e.setAttribute('aria-label', e.title); },
  init() { setInterval(() => this.tick(), 200); },
};
