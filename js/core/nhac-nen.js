/* ============================================================
   NHẠC NỀN PIANO: chỉ phát ở trang đầu, nhóm Tổng quan và mục Xác định tuổi ¹⁴C.
   Tiếng đàn là mẫu thu từ đàn thật (assets/piano), bản nhạc là dãy nốt viết ở đây rồi chơi trực tiếp, nên lặp không có chỗ nối.

   Cách soạn hai bản nền "Sáng yên" và "Chiều muộn":
   - Để yên thì không vướng tai, lắng nghe thì vẫn có giai điệu.
   - Chậm, nhẹ, độ to gần như đều; giai điệu nằm quanh giữa bàn phím, tránh nốt cao gắt.
   - Hợp âm rải rộng, chuyển ít nốt; tay trái đều nhịp, giai điệu thưa, luôn có chỗ nghỉ.
   - Dài hơn 4 phút, có đoạn đầy, đoạn vắng; câu cuối dừng ở hợp âm treo để tự nhiên quay về câu đầu.
   - Mỗi vòng lặp lại được chơi hơi khác: lực, nhịp và vài nốt lướt thay đổi, nên nghe lâu không thấy máy móc.
   ============================================================ */
/** Đàn: 21 phím mẫu cách nhau ba nửa cung, phím ở giữa thì chỉnh nhanh chậm một chút cho đúng cao độ. */
const Piano = {
  B: {}, st: null,
  /** Nạp tiếng đàn, chỉ khi thật sự cần phát nhạc. */
  load() { return this.st ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/piano/dan-piano.js'; s.onload = ok; s.onerror = no; document.head.append(s); }).then(async () => { const D = window.DAN_PIANO; delete window.DAN_PIANO; for (const m of Object.keys(D)) { const b = atob(D[m]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); this.B[m] = this.trim(await new Promise((ok, no) => Snd.c.decodeAudioData(a.buffer, ok, no))); } this.ok = true; Music.tick(); }).catch(() => { }); },
  /** Bỏ khoảng lặng mà định dạng MP3 thêm vào đầu mẫu, để nốt nào cũng vang đúng lúc. */
  trim(b) { const d = b.getChannelData(0); let p = 0; for (const v of d) p = Math.max(p, Math.abs(v)); let i = 0; while (i < d.length && Math.abs(d[i]) < p * .03) i++; b.at = Math.max(0, i / b.sampleRate - .003); return b; },
  /** Gõ phím m lúc t, lực v (0 đến 1), giữ h giây rồi nhả bàn đạp. */
  hit(c, m, t, v, h, out) {
    const k = clamp(30 + Math.round((m - 30) / 3) * 3, 30, 90), b = this.B[k]; if (!b) return; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), z = clamp(Math.round((m - 62) / 9), -3, 3); /* bè trầm hơi lệch trái, bè cao hơi lệch phải; các nốt cùng vị trí dùng chung một bộ chia */ const p = (out.pans ??= {})[z] ??= (() => { const q = c.createStereoPanner(); q.pan.value = z * .11; q.connect(out); return q; })(); s.buffer = b; s.playbackRate.value = 2 ** ((m - k) / 12);
    /* gõ nhẹ thì tiếng trầm ấm, gõ mạnh thì sáng hơn */ f.type = 'lowpass'; f.Q.value = .4; f.frequency.value = 1100 + 5200 * v + 900 * Math.max(0, (m - 60) / 24);
    g.gain.setValueAtTime(v ** 1.15, t); g.gain.setTargetAtTime(0, t + h, .28); s.connect(f); f.connect(g); g.connect(p); s.start(t, b.at); s.stop(t + h + 1.5);
  },
};
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, mid = s => { const q = s.match(/^([A-G])([#b]?)(\d)$/); return NOTE[q[1]] + (q[2] === '#' ? 1 : q[2] === 'b' ? -1 : 0) + 12 * (+q[3] + 1); };
/** Khung soạn nhạc: đổi ô nhịp và phách thành giây. L: danh sách ô nhịp, mỗi ô là hàm nhận bút viết w; q: giây mỗi phách; n: số phách mỗi ô.
    Nhịp co giãn rất nhẹ như người đàn: cuối câu 8 ô chậm lại một chút, hết đoạn chậm thêm chút nữa. */
function score(L, q, n, breath) {
  const o = [], T = [0]; L.forEach((_, i) => { const e = i % 8 === 7 ? breath : i % 4 === 3 ? 1 + (breath - 1) * .4 : 1; T.push(T[i] + n * q * e * (1 + .012 * Math.sin(i * 1.7))); }); const at = b => { const i = Math.min(L.length - 1, Math.floor(b / n)), d = (T[i + 1] - T[i]) / n; return T[i] + (b - i * n) * d; }, J = s => (Math.random() + Math.random() - 1) * s;
  L.forEach((f, i) => { const arch = .93 + .12 * Math.sin((i % 8 + .5) / 8 * Math.PI); f((b, m, v, h) => { const t = Math.max(0, at(i * n + b) + J(.014)); o.push([t, m, clamp(v * arch * (1 + J(.09)), .05, .9), at(i * n + b + h) - t]); }); }); return [o, T[L.length]];
}
/** Giai điệu viết dạng "phách:nốt:độ dài", dấu ~ là nốt lướt, vòng lặp sau có thể bỏ bớt. */
const tune = s => s.split('|').map(b => b.trim() ? b.trim().split(/\s+/).map(x => { const g = x[0] === '~', [p, m, h] = x.slice(g ? 1 : 0).split(':'); return { p: +p, m: mid(m), h: +h, g }; }) : []);
const SANG = {
  /* hợp âm từng ô: bè trầm, quãng năm, quãng mười, nốt màu */ H: s => s.split('|').map(x => x.trim().split(' ').map(mid)),
  get A() { return this.H('D2 A2 F#3 E4|C#2 A2 E3 C#4|B1 F#2 D3 A3|G2 D3 B3 A3|F#2 D3 A3 D4|G2 D3 B3 F#4|E2 B2 G3 D4|A2 E3 D4 B3'); },
  get B() { return this.H('B1 F#2 D3 A3|G2 D3 B3 D4|F#2 D3 A3 D4|A2 E3 C#4 B3|B1 F#2 D3 A3|G2 D3 B3 A3|E2 B2 G3 F#4|A2 E3 D4 B3'); },
  get C() { return this.H('G2 D3 B3 F#4|G2 D3 B3 A3|F#2 C#3 A3 E4|F#2 C#3 A3 E3|E2 B2 G3 F#4|E2 B2 G3 D4|B1 F#2 D3 C#4|A2 E3 D4 B3'); },
  a: tune('0:F#5:2.5 3:E5:1|0:E5:1.5 ~1.5:C#5:.5 2:A4:2|1:D5:1 2:F#5:2|0:E5:1.5 ~1.5:D5:.5 2:B4:2|0:A4:1 1:D5:1 ~2:E5:.5 2.5:F#5:1.5|0:G5:1.5 ~1.5:F#5:.5 2:D5:2|0:B4:1 1:E5:1.5 ~2.5:D5:.5 3:B4:1|0:A4:3'),
  b: tune('0:D5:1 ~1:C#5:.5 1.5:B4:.5 2:F#4:2|0:D5:1 1:B4:1 2:G4:2|0:F#4:1 1:A4:1 2:D5:2|0:C#5:1.5 ~1.5:B4:.5 2:A4:2|0:D5:1 1:E5:1 2:F#5:1.5 ~3.5:E5:.5|0:A5:2 2:F#5:1 3:D5:1|0:F#5:1.5 ~1.5:E5:.5 2:B4:2|0:D5:2 2:B4:2'),
  c: tune('1:D5:3|1:B4:1 2:A4:2|1:C#5:3|1:A4:1 2:E4:2|1:B4:3|~1:G4:1 2:F#4:2|1:D5:1 2:C#5:2|0:B4:2 2:A4:2'),
};
/** Mỗi bản: [tên, ghi chú, hàm viết nốt, có thay đổi theo vòng lặp]. Hàm trả về [dãy nốt, độ dài một vòng (giây)]; số cuối là hệ số cân độ to giữa các bản; mỗi nốt: [lúc gõ, phím, lực, thời gian giữ]. */
const PIECES = [
  /* Sáng yên: Rê trưởng, 4/4, 63 phách mỗi phút. Vào nhẹ, A, A đầy hơn, B, A, đoạn vắng C, B, A xuống trầm, C xa dần rồi quay lại. */
  ['Sáng yên', 'piano nền, soạn riêng cho trang này', pass => {
    const L = [], add = (H, M, k) => H.forEach((h, i) => L.push(w => {
      const [r, f, t, c] = h, lh = { thua: [[0, r, .34], [1, f, .2], [2, t, .22]], deu: [[0, r, .34], [.5, f, .19], [1, t, .22], [2, c, .2], [3, t, .16]], day: [[0, r, .36], [.5, f, .2], [1, t, .22], [1.5, c, .19], [2, f + 12 === t ? c : f + 12, .19], [3, t, .18], [3.5, c, .14]], tram: [[0, r, .33], [0, r + 12, .16], [1.5, t, .19], [2.5, c, .17]] }[k.l]; for (const [b, m, v] of lh) w(b, m, v * (k.v ?? 1), 4.05 - b);
      if (!M) return; for (const x of M[i]) { if (x.g && (k.gon || pass && Math.random() < .35)) continue; const m = x.m + (k.up ?? 0); w(x.p, m, (x.p === 0 || x.h >= 2 ? .47 : .4) * (k.v ?? 1), Math.max(x.h + .4, x.p >= 2 ? 4.05 - x.p : x.h + .6)); if (k.be && x.h >= 1.5) { /* bè phụ: nốt hợp âm gần nhất phía dưới */ const S = [r, f, t, c].map(z => z % 12); let z = m - 3; while (!S.includes(z % 12)) z--; w(x.p + .02, z, .23 * (k.v ?? 1), x.h + .4); } if (k.vang && x.h >= 2 && m < 75 && Math.random() < .6) w(x.p + 1, m + 12, .15, 2.5); }
    }));
    const { A, B, C, a, b, c } = SANG; add(A.slice(0, 4), null, { l: 'thua', v: .85 }); add(A.slice(4), [[], [], [], [{ p: 3, m: mid('E5'), h: 1 }]], { l: 'thua', v: .9 }); add(A, a, { l: 'deu' }); add(A, a, { l: 'day', be: 1 }); add(B, b, { l: 'deu' }); add(A, a, { l: 'day', be: 1, gon: 1 }); add(C, c, { l: 'thua', v: .82, vang: 1 }); add(B, b, { l: 'day', be: 1 }); add(A, a, { l: 'deu', up: -12, v: .92, gon: 1 }); add(C, c, { l: 'tram', v: .78, vang: 1 }); return score(L, 60 / 63, 4, 1.055);
  }, 1.75],
  /* Chiều muộn: Pha trưởng, nhịp 3/4, 76 phách mỗi phút. Bè trầm một nốt, hợp âm mềm ở phách hai, giai điệu ngân dài; đoạn B mượn hợp âm Rê giáng, Mi giáng cho ấm. */
  ['Chiều muộn', 'piano nền, soạn riêng cho trang này', pass => {
    const L = [], K = { F: ['F2', 'A3 C4 E4', 'G4'], Dm: ['D2', 'F3 C4 E4', 'A3'], Bb: ['Bb1', 'F3 A3 D4', 'C4'], Cs: ['C2', 'F3 Bb3 D4', 'G3'], Am: ['A1', 'G3 C4 E4', 'B3'], Gm: ['G2', 'F3 Bb3 D4', 'A3'], Db: ['Db2', 'F3 Ab3 C4', 'Eb4'], Eb: ['Eb2', 'G3 Bb3 F4', 'D4'] }, seq = s => s.split(' ').flatMap(x => [x, x]);
    const HA = seq('F Dm Bb Cs Am Dm Gm Cs'), HB = 'Bb Bb Am Am Gm Gm F F Db Db Eb Eb F F Cs Cs'.split(' '), HC = seq('F Bb F Bb');
    const a = tune('1:A4:1 2:C5:1|0:E5:3|0:D5:1 ~1:C5:1 2:A4:1|0:A4:3|1:D5:1 2:F5:1|0:E5:2 2:D5:1|0:C5:2 2:D5:1|0:G4:3|1:E5:1 2:G5:1|0:G5:2 2:E5:1|0:F5:1 ~1:E5:1 2:C5:1|0:A4:3|0:Bb4:1 1:D5:1 2:F5:1|0:A5:2 2:F5:1|0:G5:2 2:D5:1|0:C5:3'), b = tune('0:F5:2 2:D5:1|0:A4:3|0:E5:2 2:C5:1|0:G4:3|0:D5:2 2:Bb4:1|~0:F4:1 1:A4:2|0:C5:3||1:Ab4:1 2:C5:1|0:F5:2 ~2:Eb5:1|0:Bb4:1 1:F5:1 2:G5:1|0:F5:2 2:Bb4:1|0:C5:1 1:E5:2|0:G5:3|0:F5:1 1:D5:1 2:Bb4:1|0:C5:3'), c = tune('2:E5:1|0:C5:3|2:D5:1|0:A4:3|1:G5:2||1:F5:1 2:E5:1|0:C5:3');
    const add = (H, M, k) => H.forEach((h, i) => L.push(w => {
      const [r, ch, col] = K[h], R = mid(r), hai = H[i - 1] === h && (i % 2 === 1), V = k.v ?? 1; w(0, hai && !k.thua ? R + (R < 38 ? 12 : 7) : R, (hai ? .27 : .35) * V, 3.05); if (!(k.thua && hai) || k.cuoi && i === H.length - 1) ch.split(' ').forEach((x, j) => w(1 + j * (k.rai ? .5 : .035), mid(x), (.19 + j * .012) * V, 2 - (k.rai ? j * .5 : 0))); if (k.rai && hai) w(2.5, mid(col), .15 * V, .6);
      if (!M) return; for (const x of M[i]) { if (x.g && (k.gon || pass && Math.random() < .35)) continue; const m = x.m + (k.up ?? 0); w(x.p, m, (x.h >= 2 ? .47 : .4) * V, x.h + (x.h >= 2 ? .5 : .35)); if (k.tam && x.h >= 2) w(x.p + .03, m - 12, .22 * V, x.h + .3); if (k.vang && x.h >= 2 && m < 75 && Math.random() < .6) w(x.p + 1.5, m + 12, .14, 2); }
    }));
    add(HC, null, { v: .85, thua: 1 }); add(HA, a, {}); add(HA, a, { rai: 1 }); add(HB, b, { rai: 1 }); add(HC.concat(HC), c.concat(c), { v: .82, thua: 1, vang: 1 }); add(HA, a, { up: -12, v: .92, gon: 1, rai: 1 }); add(HB, b, { rai: 1, tam: 1 }); add(HA, a, { tam: 1, gon: 1 }); add(['F', 'F', 'Bb', 'Bb', 'Gm', 'Gm', 'Cs', 'Cs'], tune('0:C5:3||2:D5:1|0:A4:3|1:F5:2||0:G4:3|'), { v: .8, thua: 1, cuoi: 1 }); return score(L, 60 / 76, 3, 1.07);
  }, 1.75],
  /* Passacaglia: chủ đề và vòng hòa âm tám hợp âm của Handel (HWV 432, 1720), các biến khúc soạn riêng cho ứng dụng này */
  ['Passacaglia', 'chủ đề của G. F. Handel', () => {
    const o = [], q = .86, CH = [['G2', 'G4 Bb4 D5'], ['C3', 'G4 C5 Eb5'], ['F2', 'F4 A4 C5'], ['Bb2', 'F4 Bb4 D5'], ['Eb2', 'Eb4 G4 Bb4'], ['A2', 'Eb4 A4 C5'], ['D2', 'D4 F#4 A4'], ['G2', 'D4 G4 Bb4']].map(([b, r]) => [mid(b), r.split(' ').map(mid)]); let t = .2;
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
  }, .83],
  /* Für Elise: đoạn A – A – B – A */
  ['Für Elise', 'L. van Beethoven', () => {
    const o = [], s = .245; let t = .3; const bar = (r, l, v = 1, k = 1) => { const R = r.split(' '), G = l ? l.split(' ') : [], z = s * k; R.forEach((x, i) => { if (x === '.') return; let h = 1; while (R[i + h] === '.') h++; o.push([t + i * z, mid(x), (i ? .42 : .5) * v * (.95 + Math.random() * .1), Math.max(h, 2) * z]); }); G.forEach((x, i) => { if (x !== '.') o.push([t + i * z, mid(x), (i ? .27 : .36) * v, (6 - i) * z]); }); t += R.length * z; };
    const Am = 'A2 E3 A3', E = 'E2 E3 G#3', up = 'E5 D#5', A = (end, v) => { bar('E5 D#5 E5 B4 D5 C5', '', v); bar('A4 . . C4 E4 A4', Am, v); bar('B4 . . E4 G#4 B4', E, v); bar('C5 . . E4 E5 D#5', Am, v); bar('E5 D#5 E5 B4 D5 C5', '', v); bar('A4 . . C4 E4 A4', Am, v); bar('B4 . . E4 C5 B4', E, v); end(); };
    const B = () => { bar('E5 . . G4 F5 E5', 'C3 G3 C4', 1.12); bar('D5 . . F4 E5 D5', 'G2 G3 B3', 1.08); bar('C5 . . E4 D5 C5', Am, 1.02); bar('B4 . . E4 E5 .', 'E2 E3', .95); bar('. E5 E6 . . D#5', '', .9); bar('E5 . . D#5 E5 D#5', '', .82, 1.12); };
    bar(up, '', .9); A(() => bar('A4 . . . ' + up, Am), 1); A(() => bar('A4 . . B4 C5 D5', Am), .86); B(); A(() => bar('A4 . . B4 C5 D5', Am), 1); B(); A(() => { bar('A4 . . . . .', 'A2 E3 A3 C4 E4 .', .8, 1.5); }, .85); return [o, t + 3.5];
  }, .94],
];
/** Bộ phát. UI.mu: số thứ tự bản đang chọn, 0 là tắt; trình duyệt nhớ lựa chọn. Rời những nơi có nhạc thì nhỏ dần rồi dừng, quay lại thì chơi tiếp từ chỗ cũ. */
const Music = {
  on: false, L: null, k: 0, n: 0, t0: 0, end: 0, pos: 0, pass: 0, bus: null,
  here: () => !!cur && (!!cur.home || cur.g === 'tq' || cur.id === 'tuoi-c14'),
  want() { return this.here() && UI.mu > 0 && !document.hidden; },
  /** Thử phát ngay khi vào trang; trình duyệt chặn thì cú bấm hoặc phím đầu tiên sẽ bật. */
  enter() { this.sy(); if (this.want()) Snd.wake(); this.tick(); },
  /** Gọi đều mỗi 0,2 giây: xếp trước các nốt trong 1,6 giây tới. Hết một vòng thì viết ngay vòng sau, tiếng ngân của vòng trước vẫn còn nên không nghe thấy chỗ nối. */
  tick() {
    const c = Snd.c; if (!this.want()) { if (this.on) this.halt(); return; } if (!c || c.state !== 'running') return; if (!Piano.ok) { Piano.load(); return; } if (this.k !== UI.mu) { this.k = UI.mu; this.pass = 0; this.write(); this.seek(0); }
    if (!this.on) { this.on = true; const b = this.bus = c.createGain(); b.gain.setValueAtTime(1e-4, c.currentTime); b.gain.setTargetAtTime(PIECES[UI.mu - 1][3], c.currentTime, .4); b.connect(Snd.mu); b.connect(Snd.rv); this.t0 = c.currentTime + .25 - this.pos; }
    for (; ;) { const t = c.currentTime - this.t0; while (this.n < this.L.length && this.L[this.n][0] < t + 1.6) { const [a, m, v, h] = this.L[this.n++]; if (a - t > -.08) Piano.hit(c, m, Math.max(c.currentTime, this.t0 + a), v, h, this.bus); } if (this.n < this.L.length || t + 1.6 < this.end) break; this.t0 += this.end; this.pass++; this.write(); this.n = 0; }
  },
  write() { const [L, e] = PIECES[this.k - 1][2](this.pass); this.L = L.sort((a, b) => a[0] - b[0]); this.end = e; },
  seek(p) { this.pos = p; this.n = this.L.findIndex(x => x[0] >= p); if (this.n < 0) this.n = this.L.length; },
  halt() { const c = Snd.c, b = this.bus; this.on = false; this.seek(Math.max(0, c.currentTime - this.t0)); b.gain.cancelScheduledValues(c.currentTime); b.gain.setTargetAtTime(0, c.currentTime, .45); setTimeout(() => b.disconnect(), 3200); this.bus = null; },
  /** Chọn bản số v, 0 là tắt. */
  pick(v) { if (v !== UI.mu) { if (this.on) this.halt(); UI.mu = v; this.k = 0; } if (v) Snd.wake(); saveUI(); this.sy(); this.tick(); },
  /** Bấm nút loa thì hiện danh sách các bản và mục Tắt nhạc, chọn thẳng thay vì bấm nhiều lần để dò. */
  menu(on = $('#muM').hidden) { const e = $('#muM'); e.hidden = !on; $('#snd').setAttribute('aria-expanded', on); if (!on) return; e.innerHTML = [...PIECES.map((p, i) => [i + 1, p[0]]), [0, 'Tắt nhạc']].map(([v, n]) => `<button role="menuitemradio" data-v="${v}" aria-checked="${v === UI.mu}">${n}</button>`).join(''); e.onclick = x => { const b = x.target.closest('button'); if (b) { this.pick(+b.dataset.v); this.menu(false); } }; },
  /** Nút loa đổi vai theo trang: chỉnh nhạc ở nơi có nhạc, chỉnh tiếng mô phỏng ở các mục khác. */
  sy() { const e = $('#snd'), h = this.here(), on = h ? UI.mu > 0 : UI.snd; e.setAttribute('aria-pressed', on); document.body.classList.toggle('co-nhac', h); $('span', e).textContent = !h ? 'Tiếng động' : UI.mu ? PIECES[UI.mu - 1][0] : 'Nhạc'; e.title = !h ? (on ? 'Tắt tiếng động' : 'Bật tiếng động') : 'Chọn nhạc nền hoặc tắt'; e.setAttribute('aria-label', e.title); },
  init() { setInterval(() => this.tick(), 200); document.addEventListener('click', e => { if (!e.target.closest('#muM,#snd')) this.menu(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') this.menu(false); }); },
};
