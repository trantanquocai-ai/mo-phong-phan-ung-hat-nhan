/* ============================================================
   ỨNG DỤNG 5. XÁC ĐỊNH TUỔI BẰNG ¹⁴C: khúc cây đang sống và tượng Phật bằng gỗ, mỗi bên phóng to một mẫu nhỏ
   ============================================================ */
const CN = 300, CTH = 5730, CLX = 4.7, CLR = 4.2;
def({
  id: 'tuoi-c14', ct: 1, g: 'ud', o: 6, n: 'Xác định tuổi ¹⁴C', fit: [42, 27], view: { yaw: .1, pit: .15, at: [0, -2.2, 0] },
  P: [{ t: 'range', k: 'pc', l: '¹⁴C còn lại trong gỗ tượng', v: 82, min: 1, max: 100, step: 1, f: v => num(v, 0) + '%' }],
  age: p => CTH * Math.log2(100 / p.pc), ph: () => [[0, 'Lấy một mẫu gỗ sống và một mẫu gỗ tượng'], [1, '¹⁴C trong gỗ tượng phân rã dần theo năm tháng'], [6, 'So hai mẫu, suy ra tuổi của gỗ'], [7]],
  build() {
    const L = UI.theme === 'light', R = G3.root, st = () => new THREE.MeshPhysicalMaterial({ color: L ? '#dfe7ee' : '#2d3644', roughness: .5, clearcoat: .4 }); for (const x of [-14.2, 14.2]) { G3.add(new THREE.CylinderGeometry(5, 5.3, .7, 72), st(), [x, -9.05, 0]); G3.add(new THREE.TorusGeometry(5.02, .07, 10, 90).rotateX(Math.PI / 2), metal('#c9a24a', .3, .9), [x, -8.72, 0]); }
    const t = Flora.trunk(9, 2.75); t.scale.setScalar(1.28); t.position.set(-14.2, -8.7, 0); R.add(t); const gen = G3.gen, put = () => { if (gen !== G3.gen) return; const m = Buddha.mesh(); m.scale.setScalar(.142); m.position.set(14.2, -8.75 - Buddha.low * .142, 0); m.rotation.y = -.16; R.add(m); G3.lean(); G3.shT = performance.now() + 700; wake(); }; Buddha.load().then(put);
    for (const s of [-1, 1]) { const c = [s * CLX, -.2, 2]; mk(R, new THREE.SphereGeometry(CLR, 48, 32), shell(s < 0 ? '#a6e08a' : '#d5b58a', .42, 2.4), c, false); mk(R, new THREE.TorusGeometry(CLR + .06, .16, 16, 110), metal('#c9a24a', .25, .95), c); }
    plate('Khúc cây đang sống', -14.2, 9.4, 5.8, -10.3); plate('Tượng Phật gỗ (Óc Eo)', 14.2, 10.6, 5.8, -10.3);
  },
  reset(S) { S.X = Array.from({ length: CN }, () => { const d = rnd3(), r = (CLR - .35) * Math.cbrt(Math.random()); return d.map(v => v * r); }); S.life = Array.from({ length: CN }, (_, i) => -Math.log2((i + .5) / CN)); },
  yr(S) { return this.age(S.p) * clamp((S.t - 1) / 5, 0, 1); },
  draw(S) {
    const T = this.yr(S) / CTH, t = S.t, L = UI.theme === 'light';
    /* chỗ lấy mẫu và hai đường dóng tới vòng phóng to */ for (const [s, p] of [[-1, [-11.9, -2.6, 2.9]], [1, [13.4, -1.2, .9]]]) { G3.flash(...p, .8 + .1 * Math.sin(t * 5), C.g, .8); const c = [s * CLX, -.2, 2]; for (const k of [1, -1]) G3.beam(p, [c[0] + s * CLR * .42, c[1] + k * CLR * .9, 2], .05, L ? '#8a6a1e' : '#e8ce91', .9); G3.beam(p, [c[0] + s * CLR * .42, c[1] + CLR * .9, 2], .05, C.g, .5); }
    const ray = (q, p, z) => { const d = unit(add3(p, [.01, 0, 1.2])); G3.flash(...q, .9, C.e, 1 - z); G3.trail(add3(q, d, 1 + z * 5), add3(q, d, z * 3), .13, C.e, 1 - z); };
    S.X.forEach((p, i) => { const h = t * .5 + hash(i) * 14, u = h % 14, a = [p[0] - CLX, p[1] - .2, p[2] + 2], q = [p[0] + CLX, a[1], a[2]]; G3.ball(...a, .23 * (u < .5 ? u / .5 : 1), C.gold, .8); if (u < .15 && t > .3) ray(a, p, u / .15); const z = T - S.life[i]; if (z < 0) G3.ball(...q, .23, C.gold, .8); else { G3.ball(...q, .16, '#93a6ba', .75); const w = z / Math.max(.004, .05 * this.age(S.p) / CTH); if (w < 1) ray(q, p, w); } });
    G3.label([-CLX, CLR + .9, 2], 'Mẫu gỗ sống', '#a6e08a'); G3.label([CLX, CLR + .9, 2], 'Mẫu gỗ lấy từ tượng', C.gold); G3.label([-CLX, -CLR - 1.2, 2], '¹⁴C luôn được bù', '', 'sm'); G3.label([CLX, -CLR - 1.2, 2], `¹⁴C còn ${num(100 * 2 ** -T, 0)}%`, '', 'sm');
  },
  leg: [['gold', '¹⁴C'], ['#93a6ba', '¹⁴N (đã phân rã)'], ['e', 'Tia β⁻']],
  verdict(S) { if (S.t < 6) return null; const y = this.age(S.p), r = Math.round(y / 10) * 10, n = 2026 - r; return y < 1326 ? ['r', r ? `Gỗ khoảng ${int(r)} năm tuổi` : 'Gỗ mới đốn', 'Trẻ hơn thời văn hóa Óc Eo, có thể là tượng làm lại sau này'] : y < 1926 ? ['y', `Gỗ tượng khoảng ${int(r)} năm tuổi`, `Cây bị đốn vào khoảng năm ${n}, hợp với niên đại tượng Phật gỗ Óc Eo (thế kỉ II đến VII)`] : ['x', `Mẫu gỗ ${int(r)} năm tuổi`, 'Già hơn các tượng Phật gỗ Óc Eo đã biết (thế kỉ II đến VII)']; },
  info(S) { const y = this.yr(S); return kv([['Tuổi tính theo công thức', `<b>${int(Math.round(y / 10) * 10)} năm</b>`], ['¹⁴C còn lại', num(100 * 2 ** (-y / CTH), 0) + '%'], ['Chu kì bán rã', '5.730 năm']]) + th('Cây đang sống liên tục lấy carbon từ không khí. ¹⁴C phân rã bao nhiêu được bù lại bấy nhiêu nên tỉ lệ ¹⁴C giữ gần như không đổi, cỡ 1 nguyên tử trong 10¹² nguyên tử carbon.', 'Khi cây bị đốn để tạc tượng, ¹⁴C không được bù nữa mà chỉ phân rã β⁻ thành ¹⁴N. So với mẫu đang sống thì tính được tuổi: t = T·log₂(N₀/N).', 'Chỉ cần vài chục miligam gỗ lấy ở chỗ khuất nên tượng gần như không bị hại. Kết quả là tuổi của <b>gỗ</b>, không phải năm tạc tượng.', '<b>Giới hạn:</b> chỉ dùng cho mẫu có nguồn gốc sinh vật, tới khoảng 50.000 năm. Tỉ lệ ¹⁴C trong khí quyển từng thay đổi nên kết quả phải hiệu chỉnh, chẳng hạn theo vòng cây. Chu kì 5.730 năm lấy theo sách giáo khoa; đánh giá mới (NUBASE2020) là khoảng 5.700 năm.', 'Tượng trong hình được dựng lại để minh họa theo dáng tượng Phật gỗ của văn hóa Óc Eo ở Nam Bộ. Phần trăm ¹⁴C là số giả định, không phải kết quả đo của một hiện vật cụ thể.'); },
  chart(g, w, h, S, hv) { const y = this.yr(S), M = this.age(S.p) < 4500 ? 6000 : 40000; plot(g, w, h, { x: [0, M], y: [0, 100], xl: 'thời gian (năm)', yl: '¹⁴C còn lại (%)', s: [{ c: C.gold, f: t => 100 * 2 ** (-t / CTH) }, { c: C.accent, t: 'dot', w: 5, p: [[Math.min(y, M), 100 * 2 ** (-y / CTH)]] }] }, hv); },
});
