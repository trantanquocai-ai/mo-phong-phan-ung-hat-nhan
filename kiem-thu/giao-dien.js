/* Soát giao diện tự động: mở từng mục ở nhiều cỡ màn hình, báo chỗ đè nhau, tràn màn, cắt chữ, nút quá nhỏ, cảnh quá hẹp.
   node kiem-thu/giao-dien.js                     soát mọi cỡ
   node kiem-thu/giao-dien.js doc                 chỉ một nhóm: doc (điện thoại dọc), ngang (điện thoại ngang), may (máy tính, máy tính bảng)
   node kiem-thu/giao-dien.js doc 1/3             chia việc để chạy song song: phần 1 trong 3 phần
   CHUP=thu-muc node kiem-thu/giao-dien.js ngang  chụp thêm ảnh từng mục vào thư mục đó
   Cần Playwright và Chromium. Mã thoát 1 nếu có lỗi. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
/* Chiều cao đã trừ thanh trạng thái và thanh địa chỉ, vì đó mới là phần trang thật sự có. Các máy dài 20:9, 21:9 nằm ở đây. */
const CO = {
  doc: [[360, 640], [360, 700], [360, 800], [375, 547], [384, 750], [390, 664], [393, 873], [411, 960], [412, 780], [414, 896], [430, 740], [320, 568]],
  ngang: [[640, 300], [667, 375], [740, 360], [780, 300], [800, 360], [844, 340], [852, 393], [896, 414], [915, 350], [932, 380], [960, 330], [1080, 440]],
  may: [[768, 1024], [820, 1180], [800, 600], [1024, 600], [1024, 768], [1093, 614], [1280, 585], [1280, 720], [1366, 625], [1366, 768], [1536, 730], [1920, 945], [1920, 1080], [2560, 1300], [3840, 2160]],
};
const MUC = (process.env.MUC || 'trang-dau,dinh-nghia,quy-trinh-ph,phan-hach,the-he,quy-trinh,nhiet-hach,alpha,gamma,ban-ra,tia-truong,dam-xuyen,ion-hoa,nha-may,tokamak,pet,xa-tri,danh-dau,tuoi-c14').split(',');
const nhom = process.argv[2] && CO[process.argv[2]] ? [process.argv[2]] : Object.keys(CO), [k, n] = (process.argv[3] || '1/1').split('/').map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let tong = 0;
  for (const g of nhom) for (const [w, h] of CO[g].filter((_, i) => i % n === k - 1)) {
    const dt = g !== 'may', c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: dt, isMobile: dt }), p = await c.newPage(), loi = {}, them = (x, id) => (loi[x] ??= new Set()).add(id);
    p.on('pageerror', e => them('LỖI ' + e.message, '')); p.on('console', m => m.type() === 'error' && them('CONSOLE ' + m.text().slice(0, 160), ''));
    await p.addInitScript(() => { if (!localStorage.getItem('phnhn1:ui')) localStorage.setItem('phnhn1:ui', '{"q":0}'); sessionStorage.setItem('phnhn1:fs', '1'); }); await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
    if (!process.env.CHUP) await p.evaluate(() => { G3.end = function () { this.labels(); this.grips(); }; });
    for (const id of MUC) for (const st of ['mới mở', 'chạy lâu', 'thu bảng']) {
      const r = await p.evaluate(async ([id, st]) => {
        if (st === 'mới mở') { UI.panel = true; open(id); $('.pb').scrollTop = 0; } else if (cur.doc) return []; else if (st === 'chạy lâu') { for (let i = 0; i < 90; i++) advance(.06); refresh(true); hintOff(); } else { UI.panel = false; layout(); } await new Promise(r => setTimeout(r, st === 'mới mở' ? 600 : 420));
        const vis = e => { if (!e || e.hidden || e.closest('[hidden]')) return null; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? r : null; }, chu = e => { if (!vis(e)) return null; const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return r.width > 2 ? r : null; };
        const T = {}, add = (k, r) => { if (r) T[k] = r; }, pt = tall(), dt = pt || wide1(), o = [];
        add('tên mục', chu($('#mt'))); add('bảng số', vis($('#now'))); if (!pt && !$('#intro').classList.contains('shut')) add('giới thiệu', vis($('#intro'))); if (!$('#leg').closest('#panel')) add('kí hiệu', vis($('#leg'))); add('định vị', chu($('#where'))); if (pt || !document.body.classList.contains('no-panel')) add('thông số', vis($('#panel'))); add('góc phải', vis($('#corner'))); add('thanh chạy', vis($('#run'))); add('kết luận', vis($('#vd'))); add('MENU', vis($('#mb'))); add('tên web', chu($('.tt'))); add('2D 3D', vis($('#dim'))); add('trường', chu($('.school b'))); add('thẻ', vis($('#tabs'))); add('công cụ', vis($('.tools')));
        const K = Object.keys(T); K.forEach((a, i) => { const A = T[a]; if (A.left < -1 || A.right > innerWidth + 1 || A.top < -1 || A.bottom > innerHeight + 1) o.push(a + ' tràn màn'); for (const z of K.slice(i + 1)) { const B = T[z], x = Math.min(A.right, B.right) - Math.max(A.left, B.left), y = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (x > 2 && y > 2) o.push(`${a} × ${z}`); } });
        const run = vis($('#run')); if (run) for (const e of $('#run').querySelectorAll('button')) { const r = vis(e); if (r && (r.left < run.left - 1 || r.right > run.right + 1)) o.push('nút lòi ra ngoài thanh chạy'); }
        for (const e of document.querySelectorAll('.tt,.school b,#run button,.tools button,.top button,#ctl button,#tray button,.kv dt,.kv dd,.lb,label')) if (!e.closest('.rng') && vis(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') o.push('cắt chữ: ' + (e.innerText || e.id).trim().slice(0, 24));
        if (dt) for (const e of document.querySelectorAll('header button,#run button,#corner button,#ctl button,#ctl select,.cta')) { const r = vis(e); if (r && !e.closest('.tk') && Math.min(r.width, r.height) < 34) o.push(`nút nhỏ ${Math.round(r.width)}×${Math.round(r.height)}: ${(e.innerText || e.id || e.title).trim().slice(0, 14)}`); }
        if (document.documentElement.scrollWidth > innerWidth + 1) o.push('trang trượt ngang được');
        if (!cur.doc) { const t = Math.max(T['bảng số']?.bottom ?? 0, pt || !wide1() ? T['tên mục']?.bottom ?? 0 : 0, $('header').offsetHeight), d = (T['kết luận'] ?? run)?.top ?? innerHeight, r = innerWidth - G3.lwT - G3.pwT; if (d - t < innerHeight * (pt ? .17 : .33)) o.push('cảnh quá thấp'); if (r < innerWidth * (cur.wr ? .4 : .36)) o.push('cảnh quá hẹp'); } return [...new Set(o)];
      }, [id, st]).catch(e => ['LỖI ' + e.message.slice(0, 120)]); for (const x of r) them(x, id + (st === 'mới mở' ? '' : '/' + st));
      if (process.env.CHUP && st === 'mới mở') { fs.mkdirSync(process.env.CHUP, { recursive: true }); await p.waitForTimeout(700); await p.screenshot({ path: path.join(process.env.CHUP, `${id}_${w}x${h}.png`) }); }
    }
    const L = Object.entries(loi); tong += L.length; console.log(`${g} ${w}×${h}  ${L.length ? '' : 'sạch'}` + L.map(([x, s]) => { const v = [...s].filter(Boolean); return `\n    ${x}  ← ${v.slice(0, 4).join(', ')}${v.length > 4 ? ` … (${v.length})` : ''}`; }).join('')); await c.close();
  }
  await b.close(); console.log(tong ? `${tong} loại lỗi` : 'Không có lỗi giao diện.'); process.exit(tong ? 1 : 0);
})();
