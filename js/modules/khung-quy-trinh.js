/* ============================================================
   KHUNG TRÌNH CHIẾU TỪNG BƯỚC, dùng cho hai mục "Quy trình thực tế"
   Mỗi bước: [tên, số giây, mô tả (mảng dòng), khung nhìn [rộng, cao], góc nhìn]. Mô tả hiện ở cột phải, song song với hình.
   ============================================================ */
const stStart = L => { let t = 0; return L.map(s => { const a = t; t += s[1]; return a; }); };
const jump = i => { const L = cur.steps(cur.S), a = stStart(L); cur.S.t = a[i] + (i ? 2e-3 : 0); cur.S.end = false; stopAt = null; run = true; refresh(true); };
const staged = m => def({
  fit: [60, 32], view: {}, dstep: 1, wide: 1, ...m,
  ph(S) { const L = m.steps(S), a = stStart(L); return a.map(x => [x, '']).concat([[a[a.length - 1] + L[L.length - 1][1]]]); },
  now(S) { const a = stStart(m.steps(S)); let i = 0; while (i < a.length - 1 && S.t > a[i + 1] + 1e-3) i++; return [i, Math.max(0, S.t - a[i])]; },
  reset(S) { S.si = -1; S.cv = null; m.start(S); },
  /** Máy quay lướt sang khung nhìn của bước mới trong 1,4 giây, sau đó người xem tự xoay. */
  fly(S, i, raw) {
    const s = m.steps(S)[i], to = { w: s[3][0], h: s[3][1], yaw: 0, pit: .2, at: [0, 0, 0], ...s[4] };
    if (S.si !== i) { const p = G3.cam.position, o = G3.o.target, d = V3().subVectors(p, o), l = d.length() || 1; S.fr = S.cv ? { ...S.cv, yaw: Math.atan2(d.x, d.z), pit: Math.asin(clamp(d.y / l, -1, 1)), at: [o.x, o.y, o.z] } : to; S.si = i; S.fk = S.cv ? 0 : 1; S.cv = null; this.enter?.(S, i); }
    if (S.cv && S.fk >= 1) return; S.fk = Math.min(1, S.fk + raw / 1.4); const k = smooth(S.fk), a = S.fr, L = (x, y) => lerp(x, y, k); S.cv = { w: L(a.w, to.w), h: L(a.h, to.h) }; G3.fit = [S.cv.w, S.cv.h]; G3.view = { yaw: L(a.yaw, to.yaw), pit: L(a.pit, to.pit), at: a.at.map((v, j) => L(v, to.at[j])) }; G3.place();
  },
  draw(S, raw) { const [i, u] = this.now(S); this.fly(S, i, raw); m.show.call(this, S, i, u, u / m.steps(S)[i][1], raw); },
  info(S) { const L = m.steps(S), [i] = this.now(S), s = L[i]; return `<div class="sn">Bước ${i + 1} trên ${L.length}</div><div class="sh">${s[0]}</div><div class="sd">${s[2].map(x => `<p>${keep(x)}</p>`).join('')}</div><ol class="sl">${L.map((q, j) => `<li><button class="${j < i ? 'dn' : ''}" aria-current="${j === i}" onclick="jump(${j})"><b>${j + 1}</b><span>${q[0]}</span></button></li>`).join('')}</ol>`; },
});
/** Ống tròn trục x có bề dày, khoét mở một góc g ở phía trước bên trên để thấy bên trong. */
const cutTube = (g, x0, x1, ri, ro, mat, gap = 1.9, r2 = null, mid = .62, sh = true) => {
  const n = 56, P = [], I = [], a0 = mid + gap / 2, A = 6.28318 - gap, [ri1, ro1] = r2 ?? [ri, ro], q = (x, r, a) => [x, r * Math.sin(a), r * Math.cos(a)], quad = (a, b, c, d) => { const k = P.length; P.push(a, b, c, d); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let i = 0; i < n; i++) { const a = a0 + A * i / n, b = a0 + A * (i + 1) / n; quad(q(x0, ro, a), q(x0, ro, b), q(x1, ro1, b), q(x1, ro1, a)); quad(q(x0, ri, b), q(x0, ri, a), q(x1, ri1, a), q(x1, ri1, b)); quad(q(x0, ri, a), q(x0, ri, b), q(x0, ro, b), q(x0, ro, a)); quad(q(x1, ro1, a), q(x1, ro1, b), q(x1, ri1, b), q(x1, ri1, a)); }
  if (gap > 0) for (const a of [a0, a0 + A]) quad(q(x0, ri, a), q(x0, ro, a), q(x1, ro1, a), q(x1, ri1, a));
  const G = new THREE.SphereGeometry(1, 3, 2), F = new Float32Array(P.flat()); G.deleteAttribute('uv'); G.setAttribute('position', new THREE.BufferAttribute(F, 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(F.length), 3)); G.setIndex(I); G.computeVertexNormals(); mat.side = THREE.DoubleSide; return mk(g, G, mat, null, sh);
};
/** Cáp hoặc ống mềm đi qua các điểm P. */
const cable = (g, P, r, mat, sh = true) => mk(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => V3(...p)), false, 'catmullrom', .3), 90, r, 12), mat, null, sh);
/** Phân tử hai nguyên tử. */
const mole = (p, i, t, r, c, c2 = c) => { const a = i * 1.7 + t * (1 + i % 3 * .4), d = [Math.cos(a) * r * .72, Math.sin(a) * r * .72, Math.sin(i) * r * .4]; G3.ball(...add3(p, d), r, c); G3.ball(...add3(p, d, -1), r, c2); };
