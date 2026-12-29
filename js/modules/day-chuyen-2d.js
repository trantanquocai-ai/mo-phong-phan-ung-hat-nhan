/* ============================================================
   3c. PHẢN ỨNG DÂY CHUYỀN DẠNG 2D: mỗi cột là một thế hệ, đọc từ trái sang phải
   ============================================================ */
const D2 = {
  z: 1, x: 0, y: 0,
  init(c) { let a = null; c.onpointerdown = e => { a = [e.clientX - this.x, e.clientY - this.y]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (a) { this.x = e.clientX - a[0]; this.y = e.clientY - a[1]; } }; c.onpointerup = c.onpointercancel = () => { a = null; }; c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY < 0 ? .88 : 1.136, e.offsetX, e.offsetY); }, { passive: false }); },
  /** Phóng quanh điểm (px, py); k = 0 thì về khung đầu. */
  zoom(k, px, py) { if (!k) { this.z = 1; this.x = this.y = 0; return; } const c = $('#c2'), z = clamp(this.z / k, 1, 6), r = z / this.z; px ??= c.clientWidth / 2; py ??= c.clientHeight / 2; this.x = px - (px - this.x) * r; this.y = py - (py - this.y) * r; this.z = z; if (z === 1) this.x = this.y = 0; },
};
/* số phân hạch của từng thế hệ */
const G2 = { s: [4, 2, 1], c: [1, 1, 1, 1, 1], h: [1, 2, 4, 8, 16], b: [1, 3, 9, 27] }, T2 = 2.6, F2 = 1.75;
def({
  id: 'day-2d', g: 'ph', o: 1, n: 'Phản ứng dây chuyền', d2: 1, fit: [40, 20],
  P: [{ t: 'tray', one: 1, k: 'n', l: 'Hệ số nhân neutron', v: 'h', o: [['s', null, 'k < 1', 'Dưới hạn'], ['c', null, 'k = 1', 'Tới hạn'], ['h', null, 'k = 2', 'Vượt hạn'], ['b', null, 'k = 3', 'Vượt hạn']] }],
  ph: S => G2[S.p.n].map((_, i) => [i * T2 + (i ? .8 : 0), 'Thế hệ ' + (i + 1)]).concat([[G2[S.p.n].length * T2 + 1.6]]),
  /** Cây phản ứng: mỗi hạt nhân biết hạt nhân đã gửi neutron tới nó; neutron không gây phân hạch thì bị bắt (a) hoặc thoát ra (e). */
  reset(S) {
    const L = G2[S.p.n], k = S.p.n; S.N = []; S.X = []; L.forEach((c, g) => { for (let i = 0; i < c; i++) S.N.push({ g, i, c, f: g ? S.N.findIndex(q => q.g === g - 1 && q.i === (k === 's' ? i * 2 : Math.floor(i / (c / L[g - 1])))) : -1, a: Math.random() * 6.28 }); });
    S.N.forEach((q, j) => { const m = S.N.filter(x => x.f === j).length, last = q.g === L.length - 1, nu = Math.max(m, last ? k === 'b' ? 3 : 2 : k === 'c' ? 3 : k === 's' ? 2 : m); for (let i = m; i < nu; i++) { const e = last && k !== 's' ? 'o' : (k === 's' ? i - m : i - m + q.i + q.g) % 2 ? 'e' : 'a'; S.X.push({ j, e, y: last && k !== 's' ? (i - (nu - 1) / 2) : (k === 's' ? (q.i < q.c / 2) !== !!((i - m) % 2) : m && !((i - m) % 2)) ? -1 : 1 }); } });
    S.seed = Array.from({ length: 60 }, () => Math.random());
  },
  done: S => G2[S.p.n].map((c, g) => S.t >= (g + 1) * T2 ? c : 0),
  geo(S, w, h) {
    const L = G2[S.p.n], G = L.length, z = UI.scale, l = G3.lw + 14 * z, r = w - G3.pw - 14 * z, t = G3.ht + 58 * z, b = h - G3.hb - 8 * z, X = (r - l) / (G + .75), H = b - t, m = Math.max(...L), sp = g => S.p.n === 's' ? H / 4.3 : L[g] > 1 ? H / L[g] : H, R = g => Math.min(46 * z, X * .3, H * .13, (S.p.n === 's' ? H / 4.3 : H / L[g]) * .42);
    return { X, H, t, b, l, R, x: g => l + X * (g + .55), y: q => t + H / 2 + (q.i - (q.c - 1) / 2) * sp(q.g) };
  },
  draw(S, raw) {
    const [g, w, h] = fit($('#c2')), t = S.t, K = this.geo(S, w, h), L = UI.theme === 'light', z = UI.scale; g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
    g.save(); g.translate(D2.x, D2.y); g.scale(D2.z, D2.z); const A = (a, f) => { if (a <= .01) return; const o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); f(); g.globalAlpha = o; };
    const glow = (x, y, r, c, a) => A(a, () => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }), nuc = (k, x, y, r, a = 0, sx = 1, sy = 1) => { const p = pic(k, r * D2.z > 26 ? 64 : 30); g.save(); g.translate(x, y); g.scale(sx, sy); g.rotate(a); g.drawImage(p, -r, -r, 2 * r, 2 * r); g.restore(); };
    const rn = K.R(0) * .119, /* neutron luôn đúng cỡ nucleon của hạt nhân nơi nó bay ra, nên thế hệ sau càng nhỏ */ sz = R => Math.max(R * .119, .9 * z) / rn, neu = (x, y, dx, dy, s = 1, a = 1) => A(a, () => { const r = rn * s, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, T = r * 8, q = g.createLinearGradient(x, y, x - ux * T, y - uy * T); q.addColorStop(0, C.nh + 'cc'); q.addColorStop(1, C.nh + '00'); g.strokeStyle = q; g.lineWidth = r * 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * T, y - uy * T); g.stroke(); glow(x, y, r * 2.8, C.nh, .7); const b = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); b.addColorStop(0, '#fff'); b.addColorStop(.32, C.n); b.addColorStop(1, '#0a1f66'); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }), path = (x0, y0, x1, y1, k, a) => A(a, () => { g.strokeStyle = L ? '#7cc98a' : '#9cdda6'; g.lineWidth = 1.4 * z; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); g.stroke(); });
    /* cột của từng thế hệ */
    const D = this.done(S), Ls = G2[S.p.n]; Ls.forEach((c, i) => { const x = K.x(i), on = t >= i * T2 + (i ? .8 : 0), W = K.X * .84; A(on ? 1 : .45, () => { g.fillStyle = L ? '#ffffff80' : '#7fb4e012'; g.beginPath(); g.roundRect(x - W / 2, K.t - 50 * z, W, K.H + 54 * z, 14 * z); g.fill(); g.textAlign = 'center'; g.fillStyle = C.mute; g.font = `500 ${14.5 * z}px ${FONT}`; g.fillText('Thế hệ ' + (i + 1), x, K.t - 29 * z, W - 8); g.fillStyle = D[i] ? C.gold : C.mute; g.font = `700 ${16.5 * z}px ${FONT}`; g.fillText(D[i] + ' phân hạch', x, K.t - 8 * z, W - 8); }); });
    const P = S.N.map(q => [K.x(q.g), K.y(q)]), ex = q => q.f < 0 ? [K.l - 4, P[S.N.indexOf(q)][1]] : P[q.f];
    /* đường neutron đã đi: giữ lại để thấy cả cây */
    S.N.forEach((q, j) => { const u = t - q.g * T2; if (u > 0) path(...ex(q), ...P[j], smooth(u / F2), .5); });
    for (const x of S.X) { const q = S.N[x.j], u = t - (q.g + 1) * T2, [px, py] = P[x.j], R = K.R(q.g), last = x.e === 'o'; x.p = [px + K.X * (x.e === 'a' ? .5 : last ? .5 : .62), py + (last ? x.y * R * .9 : x.y * (x.e === 'a' ? Math.max(R * 2.3, K.H * .16) : S.p.n === 's' ? R * 1.7 : K.H * .36))]; if (S.p.n === 's') x.p[1] = py + x.y * R * .8; if (x.e === 'a') { const r = R * .68, k = clamp((u - 1.2) / .5, 0, 1); A(k > 0 ? 1 : .3, () => { nuc('U238', ...x.p, r, q.a); }); if (k > 0) { glow(...x.p, r * 2, C.nu, .6 * k); nuc('U238', ...x.p, r, q.a); } } if (u > 0) { const k = u / 1.3, v = [x.p[0] - px, x.p[1] - py]; path(px, py, ...x.p, Math.min(1, k), .32); if (x.e === 'a' ? k < 1 : true) neu(px + v[0] * Math.min(k, x.e === 'a' ? 1 : 1.7), py + v[1] * Math.min(k, x.e === 'a' ? 1 : 1.7), ...v, sz(R), x.e === 'a' ? 1 : 1.7 - k); } }
    /* hạt nhân */
    S.N.forEach((q, j) => {
      const u = t - q.g * T2, [x, y] = P[j], R = K.R(q.g); if (u < F2) A(u > 0 ? .45 + .55 * smooth(u / F2 * 1.6 - .6) : .24, () => nuc('U235', x, y, R, q.a));
      else if (u < T2) { const k = (u - F2) / (T2 - F2), s = .1 * Math.sin(u * 24) * (1 - k); const pu = 1 + .06 * Math.sin(u * 15); glow(x, y, R * 2.1 * pu, C.g, .3 + .3 * k); glow(x, y, R * 1.6 * pu, C.g, .55 + .4 * k); glow(x, y, R * 1.32, '#f5edce', .5 + .4 * k); nuc('U235', x, y, R, q.a, 1 - .16 * k + s, 1 + .26 * k - s); }
      else { const v = u - T2, e = 1 - Math.exp(-v * 3.2), d = R * .74 * e, a = lerp(1, .62, smooth((v - 1.2) / 1)), s = R * .66; A(a, () => { nuc('Kr92', x + R * .1 * e, y - d, s * .9, q.a + e); nuc('Ba141', x - R * .1 * e, y + d, s * 1.04, q.a - e); }); glow(x, y, R * (1.4 + 1.2 * e), C.g, .85 * Math.max(0, 1 - v / .8)); glow(x, y, R * 1.7, '#ffffff', Math.max(0, 1 - v / .22)); }
    });
    S.N.forEach((q, j) => { const u = t - q.g * T2; if (u > 0 && u < F2) { const [x0, y0] = ex(q), [x1, y1] = P[j], l = Math.hypot(x1 - x0, y1 - y0), k = u / F2 * (1 - K.R(q.g) * .85 / l); neu(lerp(x0, x1, k), lerp(y0, y1, k), x1 - x0, y1 - y0, sz(K.R(q.g))); } }); g.restore();
  },
  leg: [['p', 'Proton'], ['n', 'Neutron'], ['nu', 'Bị ²³⁸U bắt']],
  info(S) { const L = G2[S.p.n], D = this.done(S), n = sum(D, x => x), k = S.p.n; return kv([['Hệ số nhân k', { s: '0,5', c: '1', h: '2', b: '3' }[k]], ['Tổng số phân hạch', `<b>${n}</b>`], ['Năng lượng tỏa ra', `<b class="ok">${int(n * 200)} MeV</b>`]]) + `<table class="t" style="margin:.7rem 0"><tr><th>Thế hệ</th><th>Số phân hạch</th></tr>${L.map((c, g) => `<tr><td>${g + 1}</td><td>${D[g] || '–'}</td></tr>`).join('')}</table>` + th({ s: '<b>k &lt; 1:</b> phần lớn neutron bị bắt hoặc thoát ra ngoài. Mỗi thế hệ còn một nửa, phản ứng tắt.', c: '<b>k = 1:</b> mỗi phân hạch phóng ra 2 đến 3 neutron nhưng chỉ đúng 1 neutron gây phân hạch tiếp. Số còn lại bị bắt hoặc thoát ra. Lò phản ứng chạy ở chế độ này.', h: '<b>k = 2:</b> mỗi thế hệ gấp đôi thế hệ trước: 1, 2, 4, 8, 16… Sau 80 thế hệ là khoảng 10²⁴ phân hạch.', b: '<b>k = 3:</b> mỗi thế hệ gấp ba. Đây là trường hợp lí tưởng, coi như không neutron nào bị mất.' }[k]); },
});
