/* ============================================================
   TRANG ĐẦU: phòng trưng bày các thí nghiệm. Ảnh chụp thẳng từ mô phỏng, ở assets/images/thi-nghiem/.
   ASK: câu hỏi gợi mở của từng mục, hiện dưới tên mục và trên thẻ ở trang đầu.
   HINT: lời mời thao tác, hiện một lần rồi tự mất khi người dùng chạm vào cảnh.
   ============================================================ */
const ASK = {
  'quy-trinh-ph': 'Lấy neutron từ đâu để bắn phá uranium?',
  'phan-hach': 'Neutron chậm hay nhanh dễ làm vỡ hạt nhân hơn?',
  'the-he': 'Khi nào phản ứng tự duy trì, khi nào bùng nổ?',
  'day-2d': 'Khi nào phản ứng tự duy trì, khi nào bùng nổ?',
  'quy-trinh': 'Làm sao giữ được plasma nóng hàng trăm triệu độ?',
  'nhiet-hach': 'Vì sao hai hạt nhân phải lao vào nhau thật nhanh?',
  'alpha': 'Hạt α bay đi, hạt nhân con chuyển động thế nào?',
  'beta-tru': 'Trong hạt nhân không có electron, vậy electron từ đâu ra?',
  'beta-cong': 'Positron bay ra rồi biến đi đâu?',
  'gamma': 'Phát tia γ xong, số proton và neutron có đổi không?',
  'ban-ra': 'Sau thời gian 2T còn lại bao nhiêu phần số hạt nhân?',
  'tia-truong': 'Tia nào lệch nhiều nhất, tia nào đi thẳng?',
  'dam-xuyen': 'Muốn chặn từng loại tia thì dùng vật gì, dày bao nhiêu?',
  'ion-hoa': 'Tia nào ion hóa không khí mạnh nhất?',
  'nha-may': 'Cắm sâu thanh điều khiển thì công suất thay đổi ra sao?',
  'tokamak': 'Tăng nhiệt độ thì phản ứng nhanh lên bao nhiêu?',
  'pet': 'Máy tìm ra vị trí khối u bằng cách nào?',
  'xa-tri': 'Vì sao phải chiếu khối u từ nhiều hướng?',
  'danh-dau': 'Theo dấu một chất trong cơ thể hay trong cây bằng cách nào?',
  'tuoi-c14': 'Biết lượng ¹⁴C còn lại, tính tuổi cổ vật ra sao?',
};
const HINT = {
  'dam-xuyen': 'Kéo núm vàng để đổi bề dày từng lớp',
  'nha-may': 'Kéo núm vàng để cắm hoặc rút thanh điều khiển',
  'ban-ra': 'Kéo thanh thời gian bên dưới để xem lúc bất kì',
};
/* Mục lí thuyết: một dòng nói rõ có gì bên trong */
const TQD = { 'dinh-nghia': 'Phản ứng hạt nhân là gì, khác phản ứng hóa học ở đâu', 'phan-loai': 'Tự phát và kích thích, tỏa và thu năng lượng', 'bao-toan': 'Số khối, điện tích, động lượng, năng lượng', 'lich-su': 'Từ Becquerel 1896 tới NIF 2022' };
/** Tên trên thẻ: hai mục cùng tên "Quy trình thực tế" thì nói rõ của phản ứng nào. */
const NAME = m => m.id === 'quy-trinh-ph' ? 'Quy trình phân hạch' : m.id === 'quy-trinh' ? 'Quy trình nhiệt hạch' : m.n;
const PLAY = '<path d="M7 4.500v15c0 .9 1 1.400 1.700.9l11-7.500c.6-.4.6-1.400 0-1.800l-11-7.500C8 3.100 7 3.600 7 4.500z"/>';
def({
  id: 'trang-dau', g: 'home', n: 'Trang đầu', home: 1, fit: [40, 20], reset() { }, draw() { },
  doc() {
    const lk = store.get('last', ''), last = Object.hasOwn(byId, lk) ? byId[lk] : null, again = !!last && !last.doc, h = again ? (PAIR[last.id] === UI.dim ? byId[last.id === 'the-he' ? 'day-2d' : 'the-he'] : last) : byId['phan-hach'];
    const card = m => `<button class="cd" data-go="${m.id}"><span class="im"><img src="${shot(m)}" alt="" loading="lazy" decoding="async"><i>${IG(PLAY)}</i></span><b>${NAME(m)}</b><small>${ASK[m.id]}</small></button>`, sec = (g, n) => `<section class="hg" style="--n:${n}"><h2>${I(GIC[g])}${GRP.find(x => x[0] === g)[1]}</h2><div class="cds">${inGrp(g).map(card).join('')}</div></section>`;
    return `<section class="hero"><img src="${shot(h)}" alt=""><div><p>${again ? 'Xem tiếp' : 'Bắt đầu từ đây'}</p><h2>${NAME(h)}</h2><p class="q">${ASK[h.id]}</p><button class="cta" data-go="${h.id}">${IG(PLAY)}Mở thí nghiệm</button></div></section>
    <div class="h2g">${sec('ph', 3)}${sec('nh', 2)}</div>${sec('px', 4)}${sec('ud', 3)}
    <section class="hg"><h2>${I(GIC.tq)}Lí thuyết và lịch sử</h2><div class="tcs">${inGrp('tq').map(m => `<button class="tc" data-go="${m.id}"><b>${m.n}</b><small>${TQD[m.id]}</small></button>`).join('')}</div></section>`;
  },
});
