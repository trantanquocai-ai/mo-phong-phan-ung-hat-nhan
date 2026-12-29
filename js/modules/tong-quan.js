/* ============================================================
   1. TỔNG QUAN: phần lí thuyết, không có mô phỏng. Mọi con số tính từ bảng khối lượng AME2020.
   ============================================================ */
/** Phần chữ dưới bảng số: một câu ngắn thì hiện luôn, dài hơn thì gập trong mục Giải thích. */
const th = (...L) => { const s = L.map(s => s.startsWith('<ul') ? s : `<p>${s}</p>`).join(''); return L.length === 1 && L[0].length < 230 ? `<div class="th">${s}</div>` : `<details class="th why"${UI.why ? ' open' : ''}><summary>Giải thích</summary>${s}</details>`; };
const frac = (a, b) => `<span class="fr"><b>${a}</b><b>${b}</b></span>`, fm = (...L) => `<div class="fm">${L.map(x => `<div>${x}</div>`).join('')}</div>`;
const qOf = (a, b) => react(a, b).Q, sec = (h, ...L) => `<section><h2>${h}</h2>${L.map(x => x[0] === '<' && !x.startsWith('<b>') && !x.startsWith('<span') ? x : `<p>${x}</p>`).join('')}</section>`, tab = (h, ...r) => `<table class="t">${h ? `<tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${r.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`, ul = (...L) => `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`, go = (id, l) => `<button class="act" data-go="${id}">${l} ›</button>`;
const QT = { aN: qOf(['He4', 'N14'], ['p', 'O17']), DT: qOf(['H2', 'H3'], ['He4', 'n']), Ra: qOf(['Ra226'], ['He4', 'Rn222']), U: qOf(['n', 'U235'], ['Ba141', 'Kr92', 'n', 'n', 'n']), pLi: qOf(['p', 'Li7'], ['He4', 'He4']), aBe: qOf(['He4', 'Be9'], ['n', 'C12']) };
const vec = s => `<span class="vc">${s}</span>`, mev = (x, d = 1) => num(x, d) + ' MeV';
/** Kí hiệu tổng quát: số khối a, số điện tích z, tên x. ex: một ví dụ bằng số, tách khỏi dạng tổng quát. */
const gz = (a, z, x) => `<span class="nz"><i><u class="ma">${a}</u><br><u class="mz">${z}</u></i>${x}</span>`, ix = (s, n) => `${s}<sub>${n}</sub>`, G4 = n => gz(ix('A', n), ix('Z', n), 'ABCD'[n - 1]), ge = s => `<span class="eq">${s}</span>`, ex = (...L) => `<div class="ex"><b>Ví dụ</b>${L.map(x => `<div>${x}</div>`).join('')}</div>`;
/* Tổng quan: các bảng dài xếp trên dưới, cùng bề rộng */
const LAWT = (...r) => tab(['Định luật', 'Nội dung', 'Biểu thức'], ...r).replace('class="t"', 'class="t law"'), YES = '<b class="ok">Đúng</b>', NOY = '<b class="no">Vi phạm</b>';
const KTH = threshold(sp('He4').m, sp('N14').m, QT.aN), TENS = (...L) => L.map(x => `<div class="ln">${x}</div>`).join('');
const mCal = (a, b) => { const M = L => sum(L, k => sp(k).m) / U; return TENS(`${eqZ(a, b)}, Q = ${mev(qOf(a, b), 2)}`, `<span class="mt">m<sub>trước</sub></span> = ${a.map(k => num(sp(k).m / U, 4)).join(' + ')} = ${num(M(a), 4)} amu`, `<span class="ms">m<sub>sau</sub></span> = ${b.map(k => num(sp(k).m / U, 4)).join(' + ')} = ${num(M(b), 4)} amu`); };
/* ---- Hình minh họa: hạt nhân vẽ đúng số proton, neutron; hạt nhẹ vẽ bằng quả cầu màu ---- */
const LEP = { 'e-': 'e', 'e+': 'po', nu: 'nu', anu: 'nu', g: 'gm' }, picUrl = {}, atom = k => { const s = sp(k); if (LEP[k]) return `<span class="lp" style="--c:var(--${LEP[k]})"></span>`; const w = Math.round(17 * Math.cbrt(s.A) + 8); return `<img src="${picUrl[k] ??= pic(k, 100).toDataURL()}" alt="" style="width:${(w / 15).toFixed(2)}rem">`; };
const side = L => group(L).map(([k, c]) => `<span class="at"><span class="ai">${atom(k).repeat(Math.min(c, 3))}</span><span class="an">${c > 1 ? c : ''}${k === 'g' ? 'γ' : nz(k)}</span></span>`).join('<b class="pl">+</b>');
const RXF = (a, b) => `<div class="rxf">${side(a)}<svg class="ar" viewBox="0 0 64 24" aria-label="biến đổi thành"><path d="M2 12h54M46 4l12 8-12 8" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>${side(b)}</div>`;
/** Hai vế của một định luật, cộng từng hạt: f lấy đại lượng từ một hạt. */
const LED = (n, f, a, b, c = '') => { const T = L => group(L).map(([k, m]) => { const v = f(sp(k)), t = v < 0 ? `(−${-v})` : v; return m > 1 ? `${m}·${t}` : t; }).join(' + '), s = L => sum(L, k => f(sp(k))); return `<div class="led ${c}"><b>${n}</b><span>${T(a)}</span><i>=</i><span>${T(b)}</span><em>${(x => x < 0 ? '−' + -x : x)(s(a))} = ${(x => x < 0 ? '−' + -x : x)(s(b))}</em></div>`; };
const DEMO = [['Rutherford, 1919', ['He4', 'N14'], ['O17', 'p']], ['Phân hạch', ['n', 'U235'], ['Ba141', 'Kr92', 'n', 'n', 'n']], ['Nhiệt hạch', ['H2', 'H3'], ['He4', 'n']], ['Phóng xạ α', ['Ra226'], ['Rn222', 'He4']]];
const demoBody = i => { const [, a, b] = DEMO[i]; return RXF(a, b) + LED('Số khối A', s => s.A, a, b, 'ma') + LED('Điện tích Z', s => s.Z, a, b, 'mz'); };
const demoPick = (e, i) => { const f = e.closest('.fig'); f.querySelectorAll('.fc button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); $('.fb', f).innerHTML = demoBody(i); };
const demo = () => `<figure class="fig"><div class="fc" role="group" aria-label="Chọn phản ứng">${DEMO.map((d, i) => `<button aria-pressed="${!i}" onclick="demoPick(this, ${i})">${d[0]}</button>`).join('')}</div><div class="fb">${demoBody(0)}</div></figure>`;
const pair = (t1, h1, t2, h2) => `<figure class="fig two"><div><figcaption>${t1}</figcaption>${h1}</div><div><figcaption>${t2}</figcaption>${h2}</div></figure>`;
/** Nguyên tử: chỗ biến đổi được tô sáng. */
const atomFig = nuc => { const c = nuc ? '--mute' : '--touch', e = [20, 95, 170, 245, 320].map(a => { const t = a * Math.PI / 180; return `<circle cx="${(110 + 78 * Math.cos(t)).toFixed(1)}" cy="${(85 + 62 * Math.sin(t)).toFixed(1)}" r="5.500" fill="var(--e)" opacity="${nuc ? .45 : 1}"/>`; }).join(''); return `<svg class="af" viewBox="0 0 220 170" aria-hidden="true"><ellipse cx="110" cy="85" rx="78" ry="62" fill="none" stroke="var(${c})" stroke-width="${nuc ? 1.2 : 3}" opacity="${nuc ? .6 : 1}"/><ellipse cx="110" cy="85" rx="44" ry="34" fill="none" stroke="var(--mute)" stroke-width="1.200" opacity=".6"/><circle cx="154" cy="85" r="5.500" fill="var(--e)" opacity=".45"/><circle cx="66" cy="85" r="5.500" fill="var(--e)" opacity=".45"/>${e}${nuc ? '<circle cx="110" cy="85" r="25" fill="none" stroke="var(--touch)" stroke-width="3"/>' : ''}<image href="${picUrl.N14 ??= pic('N14', 100).toDataURL()}" x="${nuc ? 91 : 98}" y="${nuc ? 66 : 73}" width="${nuc ? 38 : 24}" height="${nuc ? 38 : 24}" opacity="${nuc ? 1 : .5}"/></svg>`; };
/** Sơ đồ mức: tổng năng lượng nghỉ trước và sau phản ứng. */
const lvFig = up => { const y1 = up ? 112 : 40, y2 = up ? 40 : 112, c = up ? '--bad' : '--good'; return `<svg class="lv" viewBox="0 0 340 150" role="img" aria-label="${up ? 'Khối lượng nghỉ tăng, phải cung cấp năng lượng' : 'Khối lượng nghỉ giảm, tỏa năng lượng'}"><path d="M20 ${y1}h110M210 ${y2}h110" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M130 ${y1}H212" stroke="var(--line2)" stroke-width="1.500" stroke-dasharray="4 5"/><path d="M170 ${y1 + (up ? -4 : 4)}V${y2 + (up ? 12 : -12)}" stroke="var(${c})" stroke-width="3"/><path d="M162 ${y2 + (up ? 14 : -14)}l8 ${up ? -14 : 14} 8 ${up ? 14 : -14}z" fill="var(${c})"/><text x="75" y="${y1 - 12}" text-anchor="middle">m<tspan dy="4" font-size="11">trước</tspan><tspan dy="-4">c²</tspan></text><text x="265" y="${y2 - 12}" text-anchor="middle">m<tspan dy="4" font-size="11">sau</tspan><tspan dy="-4">c²</tspan></text><text x="184" y="82" style="fill:var(${c});font-weight:700">${up ? '|Q|' : 'Q'}</text></svg>`; };
const DOC = [
  ['dinh-nghia', 'Khái niệm', ['Phản ứng hạt nhân', 'So với phản ứng hóa học'], () => sec('<span class="dfn"><b>Phản ứng hạt nhân:</b> là quá trình biến đổi từ hạt nhân này thành hạt nhân khác.</span>', demo(), tab(null,
      ['<b>Dạng tổng quát</b>', ge(`${G4(1)} + ${G4(2)} → ${G4(3)} + ${G4(4)}`)],
      ['<b>Trước phản ứng</b>', 'A, B: các hạt tương tác với nhau.'],
      ['<b>Sau phản ứng</b>', 'C, D: các hạt sản phẩm.'],
      ['<b>Loại hạt</b>', 'Hạt nhân, neutron, proton, electron, positron, photon…'],
      ['<b>Ví dụ</b>', eqZ(['He4', 'N14'], ['O17', 'p'])]).replace('class="t"', 'class="t kvw"'))
    + sec('So với phản ứng hóa học', pair('Phản ứng hóa học: electron lớp ngoài thay đổi', atomFig(0), 'Phản ứng hạt nhân: chính hạt nhân biến đổi', atomFig(1)), tab(['', 'Phản ứng hóa học', 'Phản ứng hạt nhân'], ['<b>Phần biến đổi</b>', 'Lớp electron ngoài của nguyên tử', 'Hạt nhân'], ['<b>Nguyên tố</b>', 'Giữ nguyên', 'Có thể đổi thành nguyên tố khác'], ['<b>Năng lượng mỗi phản ứng</b>', 'Cỡ eV', 'Cỡ MeV, lớn hơn khoảng một triệu lần'], ['<b>Khối lượng nghỉ</b>', 'Thay đổi quá nhỏ, không đo được bằng cân', 'Thay đổi rõ: cỡ 0,1% trong phân hạch, 0,4% trong nhiệt hạch D–T'], ['<b>Nhiệt độ, áp suất</b>', 'Ảnh hưởng mạnh', 'Phóng xạ hầu như không phụ thuộc. Phản ứng nhiệt hạch cần nhiệt độ rất cao']).replace('class="t"', 'class="t cmp"'))],
  ['phan-loai', 'Phân loại', ['Theo cơ chế', 'Theo hiệu ứng năng lượng'], () => sec('Theo cơ chế', pair('Tự phát: hạt nhân không bền tự phân rã', RXF(['C14'], ['N14', 'e-', 'anu']), 'Kích thích: phải có hạt bắn vào', RXF(['He4', 'N14'], ['O17', 'p'])), tab(['', 'Phản ứng tự phát (phóng xạ)', 'Phản ứng kích thích'],
      ['<b>Bản chất</b>', 'Hạt nhân không bền tự biến đổi thành hạt nhân khác, kèm phát bức xạ. Không cần tác nhân bên ngoài.', 'Hạt nhân tương tác với tác nhân bên ngoài (neutron, proton, hạt α, photon…) hoặc chịu điều kiện cưỡng bức để biến đổi.'],
      ['<b>Tổng quát</b>', ge(`${G4(1)} → ${G4(2)} + ${G4(3)}`), ge(`${G4(1)} + ${G4(2)} → ${G4(3)} + ${G4(4)}`)],
      ['<b>Ví dụ</b>', TENS(`<i>Phóng xạ α</i> ${eqZ(['U238'], ['Th234', 'He4'])}`, `<i>Phóng xạ β⁻</i> ${eqZ(['C14'], ['N14', 'e-', 'anu'])}`, `<i>Phóng xạ β⁺</i> ${eqZ(['F18'], ['O18', 'e+', 'nu'])}`, `<i>Phóng xạ γ</i> ${ge(gz('99m', 43, 'Tc') + ' → ' + gz(99, 43, 'Tc') + ' + γ')}`), TENS(`<i>Phân hạch</i> ${eqZ(['U235', 'n'], ['Ba141', 'Kr92', 'n', 'n', 'n'])}`, `<i>Nhiệt hạch</i> ${eqZ(['H2', 'H3'], ['He4', 'n'])}`, `<i>Phản ứng nhân tạo</i> ${eqZ(['N14', 'He4'], ['O17', 'p'])}`)]).replace('class="t"', 'class="t cmp"'))
    + sec('Theo hiệu ứng năng lượng', pair('Tỏa năng lượng: khối lượng nghỉ giảm', lvFig(0), 'Thu năng lượng: khối lượng nghỉ tăng', lvFig(1)), `<div class="qd"><p><b>Xét phản ứng:</b> <span>${ge(`${G4(1)} + ${G4(2)} → ${G4(3)} + ${G4(4)}`)}</span></p><p><b>Năng lượng phản ứng:</b> <span><strong>Q = (<span class="mt">m<sub>trước</sub></span> − <span class="ms">m<sub>sau</sub></span>)·c²</strong> <i>với</i> <nobr><span class="mt">m<sub>trước</sub></span> = m<sub>A</sub> + m<sub>B</sub></nobr>; <nobr><span class="ms">m<sub>sau</sub></span> = m<sub>C</sub> + m<sub>D</sub></nobr></span></p></div>`, tab(['', '<span class="mid">Tỏa năng lượng (Q &gt; 0)</span>', '<span class="mid">Thu năng lượng (Q &lt; 0)</span>'],
      ['<b>Khối lượng nghỉ</b>', '<span class="mt">m<sub>trước</sub></span> &gt; <span class="ms">m<sub>sau</sub></span>: tổng khối lượng nghỉ giảm', '<span class="mt">m<sub>trước</sub></span> &lt; <span class="ms">m<sub>sau</sub></span>: tổng khối lượng nghỉ tăng'],
      ['<b>Năng lượng</b>', 'Giải phóng dưới dạng động năng của các hạt sản phẩm và bức xạ.', 'Phải cung cấp động năng tối thiểu bằng năng lượng ngưỡng thì phản ứng mới xảy ra. Ngưỡng lớn hơn |Q| một ít vì động lượng phải bảo toàn.'],
      ['<b>Tổng quát</b>', ge(`${G4(1)} + ${G4(2)} → ${G4(3)} + ${G4(4)} + Q`), ge(`${G4(1)} + ${G4(2)} + |Q| → ${G4(3)} + ${G4(4)}`)],
      ['<b>Tính thử</b>', mCal(['H2', 'H3'], ['He4', 'n']), mCal(['He4', 'N14'], ['O17', 'p'])],
      ['<b>Ví dụ khác</b>', TENS(`${eqZ(['U235', 'n'], ['Ba141', 'Kr92', 'n', 'n', 'n'])}, Q = ${mev(QT.U, 0)}`), TENS(`Hạt α bắn vào ¹⁴N đứng yên cần động năng ít nhất ${mev(KTH, 2)}`)]).replace('class="t"', 'class="t cmp"'))],
  ['bao-toan', 'Các định luật bảo toàn', ['Tầng cơ bản', 'Tầng hạt nhân và phân rã', 'Tầng hạt cơ bản và tương tác'], () => { const pv = x => `${vec('p')}<sub>${x}</sub>`; return sec('Tầng cơ bản: bốn định luật hay gặp nhất', demo(), fm(ge(`${G4(1)} + ${G4(2)} → ${G4(3)} + ${G4(4)}`)), LAWT(
      ['<b>Bảo toàn số khối</b><br>(số nucleon)', 'Tổng số khối trước và sau phản ứng bằng nhau.', TENS('<u class="ma">A<sub>1</sub> + A<sub>2</sub> = A<sub>3</sub> + A<sub>4</sub></u>')],
      ['<b>Bảo toàn điện tích</b>', 'Tổng đại số các điện tích không đổi.', TENS('<u class="mz">Z<sub>1</sub> + Z<sub>2</sub> = Z<sub>3</sub> + Z<sub>4</sub></u>')],
      ['<b>Bảo toàn động lượng</b>', 'Tổng vectơ động lượng không đổi khi hệ không chịu lực ngoài.', TENS(`${pv('A')} + ${pv('B')} = ${pv('C')} + ${pv('D')}`)],
      ['<b>Bảo toàn năng lượng toàn phần</b><br>(gồm cả năng lượng nghỉ)', 'Tổng năng lượng nghỉ (mc²) và động năng (K) của tất cả các hạt không đổi.', TENS('<span class="mt">m<sub>trước</sub></span>c² + K<sub>trước</sub> = <span class="ms">m<sub>sau</sub></span>c² + K<sub>sau</sub>', 'hay K<sub>sau</sub> − K<sub>trước</sub> = Q')]),
      '<b>Không có định luật bảo toàn riêng cho:</b> khối lượng nghỉ, động năng, số proton, số neutron.')
    + sec('Tầng hạt nhân và phân rã: thêm các số lượng tử', `<figure class="fig"><div class="fb">${RXF(['C14'], ['N14', 'e-', 'anu'])}${LED('Số baryon B', s => s.A, ['C14'], ['N14', 'e-', 'anu'], 'ma')}${LED('Số lepton L', s => s.L, ['C14'], ['N14', 'e-', 'anu'], 'mz')}</div></figure>`, LAWT(
      ['<b>Bảo toàn số baryon B</b>', 'Proton, neutron có B = 1, phản hạt của chúng có B = −1. Electron, neutrino, photon có B = 0. Trong phản ứng hạt nhân thông thường, đây chính là bảo toàn số khối.', TENS('B<sub>trước</sub> = B<sub>sau</sub>')],
      ['<b>Bảo toàn số lepton L</b>', 'Electron, neutrino có L = 1. Positron, phản neutrino có L = −1. Vì vậy β⁻ kèm phản neutrino, còn β⁺ kèm neutrino.', TENS('L<sub>trước</sub> = L<sub>sau</sub>')],
      ['<b>Bảo toàn mômen động lượng toàn phần</b><br>(quỹ đạo và spin)', `Tổng ${vec('J')} = ${vec('L')} + ${vec('S')} của hệ không đổi cả độ lớn lẫn hướng.`, TENS(`${vec('J')}<sub>trước</sub> = ${vec('J')}<sub>sau</sub>`)]))
    + sec('Tầng hạt cơ bản và tương tác: các định luật có điều kiện', '<b>Đọc thêm, ngoài chương trình lớp 12.</b> Các đại lượng dưới đây gắn với đối xứng hoặc với từng loại tương tác. Một số chỉ đúng gần đúng.', tab(['Đại lượng', 'Mạnh', 'Điện từ', 'Yếu', 'Ghi chú'],
      ['<b>Chẵn lẻ P</b>', YES, YES, NOY, 'Thí nghiệm của Ngô Kiện Hùng (C. S. Wu) với ⁶⁰Co, 1957: electron β⁻ bay ra ưu tiên ngược chiều spin hạt nhân.'],
      ['<b>Điện tích liên hợp C</b>', YES, YES, NOY, 'Đổi hạt thành phản hạt. Tương tác yếu chỉ gặp neutrino xoáy trái và phản neutrino xoáy phải.'],
      ['<b>Đối xứng CP</b>', YES, YES, '<b class="no">Vi phạm nhỏ</b>', 'Phát hiện ở kaon trung hòa năm 1964. Tương tác mạnh: chưa thấy vi phạm trong thực nghiệm.'],
      ['<b>Số lạ S</b> và các hương quark khác', YES, YES, NOY, 'Λ⁰ → p + π⁻: S đổi từ −1 thành 0, chỉ xảy ra nhờ tương tác yếu.'],
      ['<b>Spin đồng vị I</b>', '<b class="gd">Gần đúng</b>', NOY, NOY, 'Proton và neutron gần giống nhau đối với lực hạt nhân. Lệch do khối lượng quark u, d và điện tích khác nhau.'],
      ['<b>Đối xứng CPT</b>', YES, YES, YES, 'Hệ quả: hạt và phản hạt có cùng khối lượng, cùng thời gian sống.']).replace('class="t"', 'class="t con"'),
      '<b>Đúng với cả ba tương tác:</b> năng lượng, động lượng, mômen động lượng, điện tích. Số baryon và số lepton toàn phần cho tới nay chưa thấy vi phạm trong thực nghiệm.'); }],
];
/* ---- Lịch sử: dòng thời gian, mỗi mốc một khung ảnh vuông; hai đồng tác giả chung một ảnh.
   Ảnh ở assets/images/history/, nguồn ghi trong NGUON-ANH.txt cùng thư mục. ---- */
const PHOTO = {
  'becquerel': 'Henri Becquerel',
  'curie': 'Pierre Curie và Marie Curie',
  'rutherford': 'Ernest Rutherford',
  'rutherford-villard': 'Ernest Rutherford và Paul Villard',
  'einstein': 'Albert Einstein',
  'chadwick': 'James Chadwick',
  'cockcroft-walton': 'John Cockcroft và Ernest Walton',
  'irene-joliot': 'Irène Curie và Frédéric Joliot',
  'oliphant-harteck': 'Mark Oliphant và Paul Harteck',
  'hahn-meitner': 'Otto Hahn và Lise Meitner',
  'fermi': 'Enrico Fermi',
  'y-hoc': 'Máy xạ trị cobalt-60',
  'libby': 'Willard Libby',
  'obninsk': 'Nhà máy điện hạt nhân Obninsk',
  'dalat': 'Lò phản ứng hạt nhân Đà Lạt',
  't3': 'Lò tokamak T-3',
  'nif': 'Buồng bia của hệ laser NIF',
};
const photo = k => `<div class="ph2"><img src="assets/images/history/${k}.webp" alt="${PHOTO[k]}" title="${PHOTO[k]}" loading="lazy" decoding="async"></div>`;
/** Biểu tượng nét cho năm lĩnh vực: cùng khung 24, cùng độ dày nét, đặt trong ô vuông bo góc. */
const FIC = {
  y: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>',
  nn: '<path d="M12 20.500V11M12 13.500c0-3.600-2.600-6-7-6 0 4 2.600 6 7 6zM12 10.500c0-3.800 2.700-6.500 7.500-6.500 0 4.300-2.700 6.500-7.500 6.500zM7.500 20.500h9"/>',
  cn: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3.500v2.700M12 17.800v2.700M3.500 12h2.700M17.800 12h2.700M6 6l1.900 1.900M16.100 16.100L18 18M18 6l-1.900 1.900M7.900 16.100L6 18"/>',
  kc: '<path d="M9.500 3.500h5M10.300 3.500v3.200C7.600 8 6.200 10.300 6.200 13c0 3 1.600 5.500 3.600 7.500h4.400c2-2 3.600-4.500 3.600-7.500 0-2.700-1.400-5-4.100-6.300V3.500M6.600 11h10.800M6.600 15h10.800"/>',
  vt: '<path d="M10 14l-5.500 5.500M7 11a6.400 6.400 0 0 0 6 6M13.500 10.500l2.700-2.700"/><path d="M8.200 6.700a7.300 7.300 0 0 0 9.100 9.100zM17.300 3.500a3.200 3.200 0 0 1 3.200 3.200"/><circle cx="16.900" cy="7.100" r=".9"/>',
};
const fic = k => `<span class="fc1"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${FIC[k]}</svg></span>`;
const FLD = `<h3 class="fh">Trong các lĩnh vực khác</h3><div class="fl">${[['nn', 'Nông nghiệp', 'Chiếu xạ hạt giống để chọn giống mới, làm bất dục côn trùng gây hại, bảo quản nông sản.'], ['cn', 'Công nghiệp', 'Dùng tia γ để kiểm tra mối hàn, đo độ dày vật liệu, khử trùng dụng cụ y tế.'], ['kc', 'Khảo cổ, địa chất', 'Tính tuổi di vật bằng ¹⁴C, tính tuổi đá bằng uranium – chì, potassium – argon.'], ['vt', 'Thám hiểm vũ trụ', 'Pin nhiệt điện dùng ²³⁸Pu cấp điện cho tàu bay xa Mặt Trời, như Voyager.']].map(([k, h, x]) => `<div class="fi">${fic(k)}<div><b>${h}</b><p>${x}</p></div></div>`).join('')}</div>`;
const HS = (t, ...L) => `<section class="hs"><h2>${t}</h2><div class="tl">${L.map(([y, ph, h, x, e]) => `<article class="ev">${photo(ph)}<div><div class="ey">${y}</div><h3>${h}</h3><p>${x}</p>${e ? `<div class="ee">${e}</div>` : ''}</div></article>`).join('')}</div></section>`;
DOC.push(['lich-su', 'Lịch sử', ['Tìm ra hạt nhân', 'Neutron và phân hạch', 'Ứng dụng'], () => HS('1896 – 1919: tìm ra phóng xạ và hạt nhân',
    ['1896', 'becquerel', 'Henri Becquerel', 'Muối uranium làm đen kính ảnh đã bọc kín, dù không được phơi nắng. Hiện tượng phóng xạ được phát hiện từ đây.'],
    ['1898', 'curie', 'Marie Curie và Pierre Curie', 'Phát hiện trong quặng uranium hai nguyên tố phóng xạ mới: polonium (tháng 7) và radium (tháng 12). Tới năm 1902 mới tách được muối radium tinh khiết. Nobel Vật lí 1903, cùng Becquerel.', ge(gz(226, 88, 'Ra')) + ' &nbsp; ' + ge(gz(210, 84, 'Po'))],
    ['1899 – 1900', 'rutherford-villard', 'Ernest Rutherford, Paul Villard', 'Rutherford phân biệt tia α và tia β theo khả năng đâm xuyên. Một năm sau, Villard tìm ra tia γ.'],
    ['1905', 'einstein', 'Albert Einstein', 'Nêu hệ thức giữa khối lượng và năng lượng. Hệ thức này giải thích năng lượng tỏa ra trong phản ứng hạt nhân.', 'E = mc²'],
    ['1911', 'rutherford', 'Ernest Rutherford', 'Từ thí nghiệm bắn hạt α vào lá vàng của Geiger và Marsden, ông kết luận: điện tích và gần hết khối lượng nguyên tử tập trung ở một vùng rất nhỏ tại tâm, về sau gọi là hạt nhân.'],
    ['1919', 'rutherford', 'Ernest Rutherford', 'Bắn hạt α vào nitrogen và thu được proton: phản ứng hạt nhân nhân tạo đầu tiên. Năm 1925, Blackett chụp được vết và xác định hạt nhân tạo thành là ¹⁷O.', eqZ(['He4', 'N14'], ['O17', 'p'])])
  + HS('1932 – 1942: từ neutron tới lò phản ứng',
    ['1932', 'chadwick', 'James Chadwick', 'Bắn hạt α vào beryllium và chứng minh hạt bay ra là neutron, không mang điện. Ông nhận giải Nobel Vật lí năm 1935.', eqZ(['He4', 'Be9'], ['C12', 'n'])],
    ['1932', 'cockcroft-walton', 'John Cockcroft, Ernest Walton', 'Lần đầu tiên gây phản ứng hạt nhân bằng hạt được tăng tốc trong máy: proton bắn vỡ hạt nhân lithium.', eqZ(['p', 'Li7'], ['He4', 'He4'])],
    ['1934', 'irene-joliot', 'Irène Curie, Frédéric Joliot', 'Bắn hạt α vào lá nhôm, tạo ra phosphorus phóng xạ β⁺. Đó là đồng vị phóng xạ nhân tạo đầu tiên.', ge(`${nz('He4')} + ${gz(27, 13, 'Al')} → ${gz(30, 15, 'P')} + ${nz('n')}`)],
    ['1934', 'oliphant-harteck', 'Oliphant, Harteck, Rutherford', 'Bắn hạt nhân deuterium vào deuterium, quan sát được phản ứng nhiệt hạch D–D và tìm ra tritium.', eqZ(['H2', 'H2'], ['H3', 'p'])],
    ['1938', 'hahn-meitner', 'Hahn, Strassmann, Meitner, Frisch', 'Hahn và Strassmann tìm thấy barium sau khi chiếu neutron vào uranium. Đầu năm 1939, Meitner và Frisch giải thích: hạt nhân uranium đã vỡ làm hai, gọi là phân hạch.'],
    ['1942', 'fermi', 'Enrico Fermi', 'Ngày 2/12, lò CP-1 ở Chicago duy trì được phản ứng dây chuyền có điều khiển. Năm 1945, phân hạch bị dùng làm bom nguyên tử ném xuống Hiroshima và Nagasaki.'])
  + HS('1946 tới nay: ứng dụng của phản ứng hạt nhân và phóng xạ',
    ['1946 – 1976', 'y-hoc', `${fic('y')}Y học hạt nhân`, 'Năm 1946: công bố kết quả chữa ung thư tuyến giáp bằng ¹³¹I. Năm 1951: xạ trị bằng tia γ của ⁶⁰Co. Năm 1976: lần đầu chụp PET ở người với đường gắn ¹⁸F (FDG).'],
    ['1949', 'libby', 'Willard Libby', 'Công bố phép xác định tuổi cổ vật bằng ¹⁴C. Ông nhận giải Nobel Hóa học năm 1960.'],
    ['1954', 'obninsk', 'Nhà máy Obninsk, Liên Xô', 'Nhà máy điện hạt nhân đầu tiên hòa điện vào lưới, công suất điện khoảng 5 MW.'],
    ['1963 – 1984', 'dalat', 'Lò phản ứng Đà Lạt', 'Lò nghiên cứu chạy từ năm 1963, dừng năm 1968. Được khôi phục, lò hoạt động lại chính thức ngày 20/3/1984 với công suất 500 kW, sản xuất đồng vị phóng xạ cho y tế.'],
    ['1968', 't3', 'Lò tokamak T-3, Liên Xô', 'Giữ được plasma nóng khoảng 10 triệu K. Từ đó tokamak trở thành kiểu lò nhiệt hạch được nghiên cứu nhiều nhất.'],
    ['2022', 'nif', 'Hệ laser NIF, Hoa Kỳ', 'Ngày 5/12, lần đầu năng lượng nhiệt hạch thu được (3,15 MJ) lớn hơn năng lượng laser chiếu vào bia (2,05 MJ).', eqZ(['H2', 'H3'], ['He4', 'n'])]).replace(/<\/section>$/, FLD + '<p class="phn">Ảnh chân dung và công trình là ảnh minh họa phục dựng, không phải ảnh chụp gốc. Riêng ảnh máy xạ trị cobalt-60 là ảnh tư liệu.</p></section>')]);
/** Mỗi lần chỉ hiện một phần; nút đang chọn được nhớ cho tới khi đóng trang. */
const docTab = i => { const S = cur.S; $('#doc').scrollTop = 0; if (cur.home) return; S.b = i; document.querySelectorAll('#doc .db button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); document.querySelectorAll('#doc section').forEach((e, j) => { e.hidden = j !== i; }); $('#doc').scrollTop = 0; };
for (const [id, n, b, html] of DOC) def({ id, g: 'tq', n, fit: [40, 20], doc: () => `<div class="db" role="group">${b.map((x, i) => `<button onclick="docTab(${i})">${x}</button>`).join('')}</div>` + html(), reset() { }, draw() { } });
