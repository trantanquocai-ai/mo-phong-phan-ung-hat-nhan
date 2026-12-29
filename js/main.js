/* Khởi động: chờ phông chữ xong mới vẽ, để chữ trên hình khối (canvas) dùng đúng phông. */
(() => {
  let ok = false; const go = () => { if (!ok) { ok = true; start(); } };
  Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 16px "Inter VN"`, 'Phản ứng ²³⁵U'))).then(go, go);
  setTimeout(go, 2500);
})();
