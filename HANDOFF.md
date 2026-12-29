# HANDOFF: tài liệu bàn giao cho người (hoặc AI) tiếp tục dự án

Đọc hết tệp này trước khi sửa. Bạn không cần biết gì về các lần làm trước: mọi thứ cần thiết đều ở đây và trong mã.

## 1. Dự án là gì

Trang web mô phỏng phần Vật lí hạt nhân lớp 12, dùng để **giáo viên dạy trên máy chiếu** và **học sinh tự vọc trên điện thoại**.

- Trang đang chạy: <https://trantanquocai-ai.github.io/mo-phong-phan-ung-hat-nhan/>
- 19 mục mô phỏng (đều có 2D và 3D) và 4 trang lí thuyết.
- HTML, CSS, JavaScript thuần. **Không framework, không bước build, không ES module.**
- Phải chạy được cả khi nhấp đúp `index.html` (`file://`, không mạng) lẫn trên GitHub Pages.

## 2. Bắt đầu trong 2 phút

```bash
node .github/kiem-tra.mjs          # cú pháp, tệp thiếu, đường dẫn (cũng là bước CI)
npm i --no-save playwright && npx playwright install chromium   # chỉ khi máy chưa có
node kiem-thu/hanh-vi.js           # bấm, kéo, chạm như người dùng
node kiem-thu/vat-li.js            # số liệu và định luật
node kiem-thu/giao-dien.js         # đè, tràn, cắt chữ ở 39 cỡ màn hình (lâu; xem mục 8)
```

Mở `index.html` bằng trình duyệt để xem. Mở thẳng một mục: `index.html#tokamak`.

**Đăng web:** đẩy lên nhánh `main` là xong. Workflow `Đăng web` (`.github/workflows/pages.yml`) kiểm tra rồi tự đăng; chỉ các thư mục `css js vendor assets` và `index.html` được đăng. Sau khi đẩy, chờ workflow xanh rồi mở trang thật xem lại. Trình duyệt có thể giữ bản cũ, bấm Ctrl + F5.

## 3. Bản đồ mã

| Tệp | Vai trò |
| --- | --- |
| `index.html` | Khung trang, thứ tự nạp script (thứ tự này quan trọng), hộp Cài đặt `#dSet`, hộp trợ giúp `#dHelp` |
| `css/tokens.css` | Mọi màu, cỡ chữ, bo góc. Tệp khác chỉ dùng biến ở đây. `:root` là nền tối, `[data-theme=light]` là nền sáng |
| `css/layout.css` | Vị trí các khung trên máy tính |
| `css/components.css` | Nút, bảng, thanh trượt, nhãn, hộp thoại |
| `css/dien-thoai.css` | **Mọi luật riêng cho điện thoại** (lớp `.pt`, `.ls`) |
| `css/overview.css` | Trang đầu và 4 trang lí thuyết |
| `js/core/physics.js` | Số liệu hạt nhân, công thức, bộ sinh ngẫu nhiên |
| `js/core/util.js` | Lớp `Nucleus`, kí hiệu `nz()`, phương trình `eqZ()`, định dạng số `num()` |
| `js/core/stage3d.js` | `G3`: sân khấu 3D, ánh sáng, máy quay, vẽ hạt, tầng chất lượng, `pack()` gộp hình tĩnh |
| `js/core/ui.js` | Khung ứng dụng: khai báo mục, bảng thông số, thanh chạy, menu, `Perf`, `Opts`, bố cục |
| `js/core/audio.js` | Tiếng va chạm, tiếng máy (tổng hợp bằng Web Audio) |
| `js/core/nhac-nen.js` | Nhạc piano: đàn, 4 bản nhạc, bộ phát |
| `js/modules/*.js` | Mỗi tệp một nhóm mô phỏng |
| `vendor/three.min.js` | three.js r178 đóng gói riêng, **đã sửa** và **không đủ mọi lớp** (xem mục 7) |
| `assets/` | Phông, ảnh, mô hình người bệnh, tượng gỗ, tiếng đàn |
| `kiem-thu/`, `cong-cu/` | Kiểm thử và công cụ dựng tài nguyên, không được đăng lên web |

## 4. Một mục mô phỏng hoạt động thế nào

Mỗi mục là một lần gọi `def({...})`. Biến toàn cục `cur` là mục đang mở, `cur.S` là trạng thái, `cur.S.p` là thông số người dùng chọn.

```js
def({
  id: 'ten-muc', g: 'px', o: 3, n: 'Tên hiện trên thẻ',      // g: ph phân hạch, nh nhiệt hạch, px phóng xạ, ud ứng dụng, tq tổng quan
  fit: [40, 20], view: { yaw: .3, pit: .2, at: [0, 0, 0] },  // cỡ cảnh cần thấy (rộng, cao) và góc nhìn đầu
  P: [{ t: 'range', k: 'E', l: 'Năng lượng', v: 5, min: 1, max: 9, step: .1, u: 'MeV' }],   // t: range, seg, sel, tray, chk, btn, src
  ph: S => [[0, 'Giai đoạn 1'], [2, 'Giai đoạn 2'], [6]],    // mốc thời gian; phần tử cuối là lúc kết thúc
  build(S) { G3.add(hinh, vatLieu, [x, y, z]); },            // dựng hình tĩnh; gọi lại khi đổi nền, đổi 2D/3D, đổi thông số có build: true
  reset(S) { }, tick(S, dt) { }, draw(S, raw) { },           // đặt lại; tính vật lí; vẽ một khung hình
  info: S => '...', verdict: S => ['y', 'Kết luận', 'Dòng phụ'], leg: [['p', 'Proton']], chart(g, w, h, S) { },
});
```

- Trong `draw` dùng: `G3.ball`, `G3.nucleus`, `G3.photon`, `G3.trail`, `G3.beam`, `G3.flash`, `G3.arrow`, `G3.field`, `G3.label` (nhãn luôn hiện), `G3.note` (nhãn chỉ hiện khi tạm dừng), `G3.grip` (núm kéo màu vàng), `G3.tap` (nút gắn trên vật).
- Vật cần chuyển động hay đổi màu lúc chạy thì gán vào `this.xxx` trong `build`; thứ không gán sẽ bị `pack()` gộp lại thành một khối.
- Cờ khác: `san` có sàn (máy quay không chui xuống dưới), `wr` bảng rộng nửa màn hình, `ct` đồ thị nằm trên bảng số, `d2`/`d3` có hình vẽ riêng cho 2D, 3D, `seek` thanh kéo thời gian, `watch`/`cue` trong `audio.js` để gắn tiếng.
- `flat()` là đang ở 2D. `UI.theme` là `'light'` hoặc `'dark'`.

**Thêm mục mới:** viết tệp trong `js/modules/`, thêm thẻ `<script>` vào `index.html` trước `js/main.js`, thêm câu hỏi gợi mở vào `ASK` (`trang-dau.js`), chụp ảnh nhỏ bằng `cong-cu/anh-thi-nghiem.js`, thêm id vào `kiem-thu/giao-dien.js` và bảng trong `README.md`.

## 5. Những điều chủ trang đã chốt, đừng làm ngược

**Tinh thần:** thuần giáo dục. Không điểm số, huy hiệu, game hóa. Không tự bật bảng hướng dẫn dài.

**Bố cục**
- Lần đầu mở luôn là **nền sáng**. Nền phẳng: không ô ly, chấm bi, ca-rô.
- Tên trường `TRƯỜNG THPT TRẦN QUỐC TOẢN (ĐỒNG THÁP)` ở góc trên phải, luôn rõ, **không bị gì che**, kể cả hộp thoại.
- MENU bên trái; tiêu đề in hoa ở giữa kèm nút 2D | 3D; nút toàn màn hình cố định ở góc dưới phải; bấm vào vùng trống không được bật toàn màn hình.
- Chữ đỏ in hoa ở góc trên trái cho biết đang ở phần nào.
- Nút kéo bảng hẹp, mũi tên ở giữa, viền xanh lơ nhạt, nằm giữa mép bảng.
- Không dùng: chuyển màu neon, nút bóng 3D, nhiều màu sặc sỡ, quầng sáng gắt.

**Vật lí và hình vẽ**
- Proton đỏ đậm, neutron xanh đậm ở mọi mục. Hạt α vẽ bằng 4 nucleon.
- Hạt nhỏ (p, n, γ, e, ν) bay thẳng ra khỏi màn hình; hạt nhân nặng và hạt nhân con ở lại để đọc nhãn.
- Không hạt hay tia nào được xuyên sàn, xuyên tường, xuyên máy.
- Gamma: quầng sáng nằm **sau** hạt nhân, cam rộng → vàng hẹp → tắt; gọi là "hạt nhân ở trạng thái kích thích", không gọi "hạt nhân mẹ".
- Tia trong điện, từ trường: tên tia và vệt mờ chỉ hiện khi hạt đầu tiên bay tới; chấm sáng trên màn chỉ hiện khi có hạt đập vào.
- Màn chắn, màn quan sát tông xám tối, không chói. Mũi tên trường mảnh, trong, nhiều.
- Tuổi ¹⁴C luôn kèm "(tính từ 2026)". Trang Tổng quan dùng thống nhất đơn vị `amu`.
- Không nêu năng lượng liên kết, độ hụt khối. Trang Lịch sử không có nút "Xem mô phỏng".
- Người bệnh là mô hình MakeHuman ghép cơ quan BodyParts3D, giữ nguyên.

**Âm thanh:** không có giọng đọc. Nhạc piano phát ngay từ trang đầu, và ở nhóm Tổng quan, mục Xác định tuổi ¹⁴C, nối mạch giữa các nơi đó; rời đi thì nhỏ dần rồi dừng. Tiếng động mô phỏng tắt sẵn.

**Chữ nghĩa:** 100% tiếng Việt; dấu kiểu mới (hóa, thủy); phẩy thập phân, chấm hàng nghìn (`num`, `int` lo việc này); vectơ có mũi tên (`vec`); không để rớt một chữ xuống dòng riêng (`keep`). Câu ngắn, nói điều người dùng thấy, không quảng cáo.

## 6. Cách thiết kế giao diện ở đây

Mục tiêu: người chưa thấy trang bao giờ tự dùng được ngay, không cần ai chỉ.

1. **Mỗi màn hình một việc chính.** Màu vàng (`--touch`) chỉ dành cho nút Chạy và thứ kéo được trong cảnh. Thêm chỗ vàng khác là làm loãng tín hiệu này.
2. **Hình dạng nói lên chức năng.** Thẻ chuyển mục: chữ có gạch chân. Chọn một trong nhiều: rãnh xám, ô đang chọn tô đậm. Nút phụ: nền xám nhạt. Đừng dùng một kiểu cho hai việc.
3. **Nút có chữ.** Chỉ được bỏ chữ với hình ai cũng biết (đóng, cộng, trừ, nhà, toàn màn hình).
4. **Chọn thẳng, không bấm dò.** Có nhiều lựa chọn thì hiện danh sách.
5. **Điều hay dùng ở ngoài, điều ít dùng cất đi.** Phần chỉnh hình cho máy yếu nằm trong mục gập của Cài đặt.
6. **Thấy kết quả ngay khi chỉnh.** Bảng thông số không bao giờ che cảnh.
7. **Câu hỏi thay cho hướng dẫn.** Mỗi mục mở bằng một câu hỏi (`ASK`) gợi người học thử.
8. **Bớt khung và viền.** Phân nhóm bằng khoảng trắng và độ đậm của chữ trước, viền là cách sau cùng.

**Điện thoại.** `layout()` trong `ui.js` gắn lớp cho `<body>`:

| Lớp | Khi nào | Bố cục |
| --- | --- | --- |
| `pt` | rộng ≤ 760 px và cao hơn rộng | Cảnh chiếm phần trên (`--pv`), bảng thông số cuộn riêng ở dưới, bấm "Thông số" để thu |
| `ls` | cao ≤ 480 px, cầm ngang | Đầu trang một hàng, thanh chạy một hàng, bấm tên mục để mở menu |
| `few`, `hep` | màn hẹp vừa (máy tính bảng, cửa sổ nhỏ) | Chú giải dồn vào bảng, thanh chạy chừa chỗ cho góc phải |

Phần trang thật sự có trên điện thoại **thấp hơn màn hình nhiều** vì thanh trạng thái và thanh địa chỉ: máy 360 × 800 cầm ngang chỉ còn khoảng 800 × 300. Nút cảm ứng cao ít nhất khoảng 40 px (`--tap`, `--hop`). Cỡ chữ gốc tính trong `setFs()`, mọi kích thước dùng `rem`.

## 7. Bẫy đã gặp

- **Mọi script dùng chung một phạm vi.** `const` trùng tên giữa hai tệp làm hỏng cả tệp sau mà `node --check` không phát hiện (đã từng mất một mục vì trùng `DR`). Đừng đặt tên đè lên `Set`, `Map`, `open`, `run`, `cur`, `C`.
- **`file://` chặn `fetch`, module, ảnh khác nguồn trên canvas.** Dữ liệu nặng được gói thành tệp `.js` chứa base64 rồi nạp bằng thẻ `<script>` khi cần (người bệnh, tượng gỗ, tiếng đàn).
- **`vendor/three.min.js` thiếu một số lớp**: không có `RingGeometry`, `CircleGeometry`, `LatheGeometry`, `CapsuleGeometry`, `MeshLambertMaterial`, `ShaderChunk`, `SpotLight`... Chỉ có hình Box, RoundedBox, Sphere, Cylinder, Cone, Torus, Tube, Plane, Extrude, Instanced; vật liệu Standard, Physical, Basic, Depth, Shader; đèn Directional, Hemisphere. Thay bản khác sẽ mất phần sửa bóng đổ (ghi ở `vendor/GIAY-PHEP-THREE.txt`).
- **`RoundedBoxGeometry` mỏng dẹt** có pháp tuyến nghiêng nên mặt phẳng bị loang sáng; mặt lớn cần phẳng màu thì dùng `BoxGeometry`.
- **`Material.prototype.onBeforeCompile` đã bị thay** (đầu `stage3d.js`) để dùng ánh sáng gọn ở tầng Thấp và Trung bình.
- **Đừng tự hạ độ nét khi thấy ít khung hình.** `Perf` đo thời gian card vẽ xong một khung rồi mới quyết định; màn hình khóa 30 Hz hay máy bận việc khác thì hạ nét chỉ làm mờ mà không nhanh hơn.
- **Đổi tầng chất lượng, đổi nền, đổi 2D/3D đều gọi `rebuild()`**: `build` phải chạy lại được nhiều lần và không giữ tham chiếu cũ. Việc tải không đồng bộ phải so `G3.gen` trước khi thêm hình.
- **Mục đang ẩn không có kích thước**; đo bố cục sau `layout()`.
- **Trình duyệt chặn tự phát nhạc** tới cú bấm đầu tiên. Đó là bình thường.
- Cài đặt lưu ở `localStorage['phnhn1:ui']`; giá trị lạ bị bỏ qua (danh sách hợp lệ ở đầu `ui.js`). Thêm cài đặt mới thì sửa cả `UI`, danh sách hợp lệ, `saveUI` và `Opts.R`.
- Chữ γ trong phông đã được vẽ lại để không giống chữ Y. Thay phông sẽ mất.

## 8. Kiểm trước khi đẩy

1. `node .github/kiem-tra.mjs`
2. `node kiem-thu/hanh-vi.js` và `node kiem-thu/vat-li.js`
3. Sửa giao diện thì chạy `kiem-thu/giao-dien.js`. Cả bộ khá lâu, nên chạy song song:
   ```bash
   for i in 1 2 3; do node kiem-thu/giao-dien.js doc $i/3 & done; wait
   for i in 1 2 3; do node kiem-thu/giao-dien.js ngang $i/3 & done; wait
   for i in 1 2 3 4; do node kiem-thu/giao-dien.js may $i/4 & done; wait
   ```
   Chỉ soát vài mục: `MUC=pet,gamma node kiem-thu/giao-dien.js doc`. Chụp ảnh kèm: `CHUP=/tmp/anh ...`
4. **Nhìn ảnh thật.** Bộ soát không biết hình có đẹp, có đúng vật lí hay không. Xem ít nhất: 2D và 3D, sáng và tối, máy tính 1366 × 768, điện thoại dọc 360 × 700 và ngang 800 × 300.
5. Hình của mục thay đổi thì chụp lại ảnh nhỏ bằng `cong-cu/anh-thi-nghiem.js`.

Chưa từng kiểm được bằng máy: card đồ họa yếu thật, Safari trên iPhone, độ hay của nhạc. Ai có thiết bị thì nên thử.

## 9. Nhạc nền

Bản nhạc là dãy nốt viết bằng mã trong `nhac-nen.js`, mỗi nốt `[giây, phím MIDI, lực 0–1, giữ bao lâu]`. Hai bản "Sáng yên", "Chiều muộn" soạn riêng: giai điệu viết dạng `'phách:nốt:độ dài'` qua `tune()`, hợp âm và tay trái ở `SANG` và bảng `K`. Thêm bản mới: thêm một phần tử vào `PIECES`, mở rộng danh sách hợp lệ của `mu` trong `ui.js`. Hàm nhận số vòng lặp nên vòng sau có thể chơi khác vòng trước.

## 10. Nguồn và giấy phép

Bảng nguồn ở cuối `README.md`. Khi thêm tài nguyên mới phải ghi nguồn và giấy phép ở đó và trong hộp trợ giúp nếu giấy phép yêu cầu. BodyParts3D (CC BY 4.0) và tiếng đàn Salamander (CC BY 3.0) bắt buộc ghi tên tác giả. Mã của dự án chưa có tệp LICENSE vì chủ trang chưa chọn.

## 11. Quy ước khi làm việc trong repo

- Mã viết gọn, chú thích tiếng Việt giải thích *vì sao*. Giữ kiểu viết sẵn có, đừng định dạng lại cả tệp.
- Chỉnh từng phần, không đập đi làm lại, trừ khi được yêu cầu.
- Tên commit bằng tiếng Việt, nói điều thay đổi với người dùng.
- Repo công khai: không đưa thông tin cá nhân, khóa, mật khẩu vào mã hay commit.
- Sửa điều gì trong tài liệu này thì cập nhật luôn tệp này.
