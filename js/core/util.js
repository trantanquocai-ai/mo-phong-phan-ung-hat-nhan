/* ============================================================
   TIỆN ÍCH: định dạng số, kí hiệu hạt nhân, mô hình nucleon, biểu đồ
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t);
const num = (x, d = 2) => x === undefined || !isFinite(x) ? '–' : (Math.abs(x) < .5 * 10 ** -d ? 0 : x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const int = x => Math.round(x).toLocaleString('vi-VN');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).replace(/-/g, '⁻').replace(/\+/g, '⁺').replace(/\d/g, d => SUP[d]);
const sci = (x, d = 2) => { if (!x) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); return e >= -2 && e < 5 ? num(x, Math.max(0, d - e)) : `${num(x / 10 ** e, d)}·10${sup(e)}`; };
const eng = E => E < 1e-3 ? num(E * 1e6, E < 1e-6 ? 3 : 1) + ' eV' : E < 1 ? num(E * 1e3, 1) + ' keV' : num(E, 2) + ' MeV';
/** Kí hiệu hạt nhân dạng HTML có chỉ số A trên, Z dưới. */
const nu = (k, x = '') => { const s = sp(k); if (!s) return k; if (s.k === 'g') return 'γ'; const hh = NUE[s.k] ?? s.h; return `<span class="nu"><i><span>${s.A}</span><span>${s.Z < 0 ? '−' + -s.Z : s.Z > 0 && s.A === 0 ? '+' + s.Z : s.Z}</span></i>${s.k === 'e-' || s.k === 'e+' ? 'e' : s.k === 'n' || s.k === 'p' ? s.k : hh}${x}</span>`; };
const NUE = { nu: 'ν<sub>e</sub>', anu: '<span class="ov">ν</span><sub>e</sub>' };                         // neutrino và phản neutrino electron
const nuT = k => { const s = sp(k); return !s ? k : NUE[s.k] ? NUE[s.k] : s.A && s.k !== 'n' && s.k !== 'p' ? sup(s.A) + s.h : s.h; };       // dạng chữ, dùng trong ô chọn
const group = ks => { const o = []; for (const k of ks) { const l = o[o.length - 1]; if (l && l[0] === k) l[1]++; else o.push([k, 1]); } return o; };
/** Kí hiệu có số khối ở trên, số điện tích ở dưới. Mọi phương trình phản ứng đều viết đủ hai số này. */
const nz = k => { const s = sp(k); if (s.k === 'g') return 'γ'; return `<span class="nz" data-k="${s.k}"><i><u class="ma">${s.A}</u><br><u class="mz">${s.Z < 0 ? '−' + -s.Z : s.Z}</u></i>${{ ...NUE, 'e-': 'e⁻', 'e+': 'e⁺' }[s.k] ?? s.h}</span>`; };
const eqZ = (a, b) => { const f = L => group(L).map(([k, c]) => (c > 1 ? c : '') + nz(k)).join(' + '); return `<span class="eq">${f(a)} → ${f(b)}</span>`; };
const kv = o => `<dl class="kv">${o.filter(Boolean).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;

const C = {}, FONT = "'Inter VN','Segoe UI',Roboto,Arial,sans-serif";
const readColors = () => { const s = getComputedStyle(document.documentElement); for (const k of ['bg', 'panel2', 'line', 'line2', 'ink', 'mute', 'accent', 'touch', 'lit', 'gold', 'good', 'bad', 'p', 'n', 'e', 'po', 'g', 'gm', 'n2', 'nu', 'a', 'nh']) C[k] = s.getPropertyValue('--' + k).trim(); };
const hex = c => c, rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;
const line = (g, pts, col, w = 2, dash) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
const box = (g, x, y, w, h, r, f, s) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = 1; g.stroke(); } };


/* ---- Hạt nhân: tập nucleon chuyển động trong vùng giam giữ ---- */
class Nucleus {
  constructor(Z, A) { this.Z = Z; this.A = A; this.x = new Float32Array(A * 3); this.t = new Uint8Array(A); this.c = new Uint8Array(A); this.cen = [[0, 0, 0]]; this.off = [0, 0, 0]; this.vib = .05; for (let i = 0; i < A; i++) this.place(i, radius(A)); const id = [...Array(A).keys()]; for (let i = A - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[id[i], id[j]] = [id[j], id[i]]; } for (let i = 0; i < Z; i++) this.t[id[i]] = 1; for (let i = 0; i < (A > 80 ? 45 : 70); i++) this.step(.02); }
  place(i, R) { let a, b, c; do { a = Math.random() * 2 - 1; b = Math.random() * 2 - 1; c = Math.random() * 2 - 1; } while (a * a + b * b + c * c > 1); this.x[3 * i] = a * R; this.x[3 * i + 1] = b * R; this.x[3 * i + 2] = c * R; }
  /** Hai hướng ngang, dọc của màn hình và hướng nhìn; G3.eye cập nhật mỗi khung hình. */
  static eye = null;
  /** Hạt nhân có 3 hoặc 4 nucleon tự xoay mặt về phía người xem, nên lúc nào cũng đếm được đủ số hạt. */
  face() {
    const E = Nucleus.eye, { x, A, t, cen } = this, s = .68, T = A === 4 ? [[s, s, s], [-s, -s, s], [s, -s, -s], [-s, s, -s]] : [[0, 1.11, 0], [.96, -.55, 0], [-.96, -.55, 0]]; let p = 0, n = A === 4 ? 2 : 0;
    for (let i = 0; i < A; i++) { const q = T[A === 4 ? (t[i] ? p++ : n++) : i]; if (!q) return; for (let a = 0; a < 3; a++) x[3 * i + a] += (cen[0][a] + q[0] * E[0][a] + q[1] * E[1][a] + q[2] * E[2][a] - x[3 * i + a]) * .16; }
  }
  /** Một bước: lực hút về tâm vùng giam + đẩy khi hai nucleon chồng nhau + dao động lượng tử (minh họa bằng nhiễu). */
  step(vib = this.vib) {
    const { x, A, c, cen } = this, d0 = 1.92, pull = A < 5 ? .1 : .03; for (let i = 0; i < A; i++) { const k = cen[c[i]] ?? cen[0], q = 3 * i; for (let a = 0; a < 3; a++) x[q + a] += (k[a] - x[q + a]) * pull + (Math.random() - .5) * vib * 2; }
    for (let i = 0; i < A; i++) for (let j = i + 1; j < A; j++) { const p = 3 * i, q = 3 * j, dx = x[p] - x[q]; if (dx > d0 || dx < -d0) continue; const dy = x[p + 1] - x[q + 1], dz = x[p + 2] - x[q + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= d0 * d0 || d2 < 1e-9) continue; const d = Math.sqrt(d2), f = (d0 - d) / d * .42; x[p] += dx * f; x[p + 1] += dy * f; x[p + 2] += dz * f; x[q] -= dx * f; x[q + 1] -= dy * f; x[q + 2] -= dz * f; }
    if (Nucleus.eye && (A === 3 || A === 4 && this.Z === 2)) this.face();
  }
  /** Thêm hoặc bớt nucleon ở mặt ngoài để đổi Z, A mà không dựng lại từ đầu. */
  resize(Z, A) {
    this.last = this.A; this.lz = this.Z;
    const far = tp => { let b = -1, m = -1; for (let i = 0; i < this.A; i++) if (this.t[i] === tp) { const r = Math.hypot(this.x[3 * i], this.x[3 * i + 1], this.x[3 * i + 2]); if (r > m) { m = r; b = i; } } return b; };
    const cut = i => { const X = new Float32Array(this.A * 3 - 3), T = new Uint8Array(this.A - 1); for (let j = 0, k = 0; j < this.A; j++) if (j !== i) { X.set(this.x.subarray(3 * j, 3 * j + 3), 3 * k); T[k++] = this.t[j]; } this.x = X; this.t = T; this.A--; };
    const put = tp => { const X = new Float32Array(this.A * 3 + 3), T = new Uint8Array(this.A + 1), a = Math.random() * 6.28, b = Math.random() * 2 - 1, r = radius(this.A) + 2; X.set(this.x); T.set(this.t); X.set([r * Math.sqrt(1 - b * b) * Math.cos(a), r * Math.sqrt(1 - b * b) * Math.sin(a), r * b], this.A * 3); T[this.A] = tp; this.x = X; this.t = T; this.A++; };
    let dz = Z - this.Z, dn = A - Z - (this.A - this.Z); while (dz < 0) { cut(far(1)); dz++; } while (dn < 0) { cut(far(0)); dn++; } while (dz-- > 0) put(1); while (dn-- > 0) put(0); if (Math.abs(A - this.last) > 5 || Math.abs(Z - this.lz) > 5) for (let i = A - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[this.t[i], this.t[j]] = [this.t[j], this.t[i]]; } this.Z = Z; this.c = new Uint8Array(A);
  }
  /** Dựng từ các nucleon có sẵn (vị trí tuyệt đối), gốc tọa độ dời về tâm. */
  static of(list) { const n = Object.create(Nucleus.prototype), A = list.length, m = [0, 0, 0]; for (const q of list) for (let a = 0; a < 3; a++) m[a] += q[a] / A; n.A = A; n.Z = list.filter(q => q[3]).length; n.x = new Float32Array(A * 3); n.t = new Uint8Array(A); n.c = new Uint8Array(A); n.cen = [[0, 0, 0]]; n.vib = .05; list.forEach((q, i) => { n.x.set([q[0] - m[0], q[1] - m[1], q[2] - m[2]], 3 * i); n.t[i] = q[3]; }); n.pos = m; return n; }
  list(p = this.pos ?? [0, 0, 0]) { return Array.from({ length: this.A }, (_, i) => [this.x[3 * i] + p[0], this.x[3 * i + 1] + p[1], this.x[3 * i + 2] + p[2], this.t[i]]); }
  /** Tách Z proton, N neutron nằm xa nhất theo hướng d. Trả [phần tách ra, phần còn lại]. */
  split(Z, N, d, p) { const L = this.list(p), o = L.map((q, i) => [q[0] * d[0] + q[1] * d[1] + q[2] * d[2], i]).sort((a, b) => b[0] - a[0]), s = new Set(); let z = Z, n = N; for (const [, i] of o) if (L[i][3] ? z > 0 && z-- : n > 0 && n--) s.add(i); return [Nucleus.of(L.filter((_, i) => s.has(i))), Nucleus.of(L.filter((_, i) => !s.has(i)))]; }
}

/* ---- Biểu đồ ---- */
const nice = (a, b, n) => { const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), k = s / p, st = (k < 1.5 ? 1 : k < 3 ? 2 : k < 7 ? 5 : 10) * p, o = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + st * 1e-6; v += st) o.push(Math.abs(v) < st * 1e-9 ? 0 : v); return o; };
const tick = v => { const a = Math.abs(v); return a >= 1e5 || a && a < 1e-3 ? sci(v, 0).replace('1·', '') : v.toLocaleString('vi-VN', { maximumFractionDigits: a < .1 ? 3 : a < 10 ? 2 : 1 }).replace('-', '−'); };
/** o: {x:[a,b], y:[a,b], lx, ly, xl, yl, s:[{n,c,f|p,t:'line'|'bar'|'dot'|'step',d,fill,w}], v:[{x,c,n}], hv:{x}} */
function plot(g, w, h, o, hv) {
  const F = UI.scale * (o.z ?? 1), L = 46 * F, R = 22, T = 24 * F + 12 + (o.s.some(s => s.n) ? 16 * F : 0), B = 34 * F, W = w - L - R, H = h - T - B; g.clearRect(0, 0, w, h); if (W < 20 || H < 20) return;
  const fx = o.lx ? Math.log10 : x => x, fy = o.ly ? Math.log10 : x => x, [x0, x1] = o.x.map(fx), [y0, y1] = o.y.map(fy), X = x => L + (fx(x) - x0) / (x1 - x0 || 1) * W, Y = y => T + H - (fy(o.ly ? Math.max(y, o.y[0] * .01) : y) - y0) / (y1 - y0 || 1) * H;
  const tk = (a, b, lg, n) => lg ? (() => { const r = [], st = Math.max(1, Math.ceil((b - a) / n)); for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e += st) r.push(10 ** e); return r; })() : nice(a, b, n);
  g.font = `400 ${11.5 * F}px ${FONT}`; g.lineWidth = 1; g.fillStyle = C.mute; g.strokeStyle = C.line;
  g.textAlign = 'right'; g.textBaseline = 'middle'; for (const v of tk(y0, y1, o.ly, Math.max(2, H / 34))) { const y = Math.round(Y(v)) + .5; g.beginPath(); g.moveTo(L, y); g.lineTo(L + W, y); g.stroke(); g.fillText(tick(v), L - 5, y); }
  g.textAlign = 'center'; g.textBaseline = 'top'; for (const v of tk(x0, x1, o.lx, Math.max(2, W / 62))) { const x = Math.round(X(v)) + .5; g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + H); g.stroke(); g.fillText(tick(v), x, T + H + 4); }
  /* hai trục có đầu mũi tên nhô hẳn ra ngoài lưới */ { const a = 4.2 * F, e = 13; g.strokeStyle = g.fillStyle = C.ink; g.lineWidth = 1.3; g.beginPath(); g.moveTo(L + .5, T - e); g.lineTo(L + .5, T + H + .5); g.lineTo(L + W + e, T + H + .5); g.stroke(); for (const [x, y, d] of [[L + .5, T - e - 3, 0], [L + W + e + 3, T + H + .5, 1]]) { g.beginPath(); g.moveTo(x, y); d ? (g.lineTo(x - a * 2, y - a * .8), g.lineTo(x - a * 2, y + a * .8)) : (g.lineTo(x - a * .8, y + a * 2), g.lineTo(x + a * .8, y + a * 2)); g.fill(); } g.strokeStyle = C.line; g.fillStyle = C.mute; g.lineWidth = 1; }
  g.textAlign = 'right'; g.fillText(o.xl ?? '', L + W, T + H + 4 + 14 * F); g.textAlign = 'left'; g.fillText(o.yl ?? '', 4, 4 * F);
  let lx = L + W; g.textAlign = 'right'; g.textBaseline = 'top'; for (const s of [...o.s].reverse()) if (s.n) { g.fillStyle = C.ink; g.fillText(s.n, lx, 17 * F); lx -= g.measureText(s.n).width + 5; g.fillStyle = s.c; g.fillRect(lx - 11, 22 * F, 11, 3); lx -= 24; }
  g.save(); g.beginPath(); g.rect(L, T - 1, W, H + 2); g.clip();
  for (const s of o.s) {
    const pts = s.f ? Array.from({ length: Math.min(260, W | 0) }, (_, i, a) => { const u = x0 + (x1 - x0) * i / (Math.min(260, W | 0) - 1), x = o.lx ? 10 ** u : u; return [x, s.f(x)]; }) : s.p; if (!pts?.length) continue; g.fillStyle = g.strokeStyle = s.c;
    if (s.t === 'bar') { const bw = Math.max(1, (s.bw ? Math.abs(X(pts[0][0] + s.bw) - X(pts[0][0])) : W / pts.length) - 1); for (const [x, y] of pts) if (y > 0) g.fillRect(X(x) - bw / 2, Y(y), bw, T + H - Y(y)); }
    else if (s.t === 'dot') for (const [x, y, c] of pts) { g.fillStyle = c ?? s.c; g.beginPath(); g.arc(X(x), Y(y), s.w ?? 2.6, 0, 7); g.fill(); }
    else { g.beginPath(); let pen = false; pts.forEach(([x, y], i) => { if (!isFinite(y)) { pen = false; return; } const a = X(x), b = Y(y); if (!pen) g.moveTo(a, b); else { if (s.t === 'step') g.lineTo(a, Y(pts[i - 1][1])); g.lineTo(a, b); } pen = true; }); g.lineWidth = s.w ?? 2; g.setLineDash(s.d ?? []); g.stroke(); g.setLineDash([]); if (s.fill) { g.lineTo(X(pts[pts.length - 1][0]), T + H); g.lineTo(X(pts[0][0]), T + H); g.fillStyle = rgba(hex(s.c), .16); g.fill(); } }
  }
  for (const v of o.v ?? []) { const x = X(v.x); line(g, [[x, T], [x, T + H]], v.c ?? C.accent, 1.5, [4, 3]); if (v.n) { g.fillStyle = v.c ?? C.accent; g.textAlign = x > L + W * .6 ? 'right' : 'left'; g.textBaseline = 'top'; g.fillText(v.n, x + (x > L + W * .6 ? -4 : 4), T + 2); } }
  g.restore();
  if (hv && hv[0] > L && hv[0] < L + W) { const u = x0 + (hv[0] - L) / W * (x1 - x0), x = o.lx ? 10 ** u : u; line(g, [[hv[0], T], [hv[0], T + H]], C.mute, 1); const rows = [`${(o.xl ?? 'x').split(' (')[0]} = ${tick(+x.toPrecision(3))}`]; for (const s of o.s) { let y; if (s.f) y = s.f(x); else if (s.p?.length) { let b = s.p[0]; for (const p of s.p) if (Math.abs(fx(p[0]) - u) < Math.abs(fx(b[0]) - u)) b = p; y = b[1]; } if (y !== undefined && isFinite(y)) { rows.push(`${s.n ? s.n + ': ' : ''}${tick(+y.toPrecision(4))}`); if (Y(y) > T - 1) { g.fillStyle = s.c; g.beginPath(); g.arc(hv[0], Y(y), 3.5, 0, 7); g.fill(); } } } g.font = `500 ${12 * F}px ${FONT}`; const bw = Math.max(...rows.map(r => g.measureText(r).width)) + 14, bh = rows.length * 16 * F + 8, bx = hv[0] + bw + 12 > w ? hv[0] - bw - 8 : hv[0] + 8; box(g, bx, T + 4, bw, bh, 6, C.panel2, C.line2); g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'top'; rows.forEach((r, i) => g.fillText(r, bx + 7, T + 9 + i * 16 * F)); }
  return { X, Y, L, T, W, H, F };
}
