/* ============================================================
   NGƯỜI BỆNH NẰM NGỬA: da, tóc, quần như người thật; mở cửa sổ trên thân thì thấy xương sườn, tim, phổi, khí quản, tuyến giáp thật tỉ lệ
   Đơn vị cm, cao 170 cm. x dương là bên trái cơ thể, y dương là phía trước, z âm về phía đầu.
   Mô hình nằm trong assets/models/patient-glb.js (GLB gói Base64), chỉ nạp khi mở một trong ba cảnh y học;
   nạp bằng thẻ script nên mở thẳng tệp (file://) vẫn chạy.
   Thứ tự vẽ: da, quần, xương, tim, khối u, tuyến giáp (0, đục) → phổi, lông mày (1) → chùm tia (4).
   ============================================================ */
const Body = (() => {
  const H = Math.hypot;
  /** Lưới bề mặt (surface nets); khối nào ở xa bề mặt thì bỏ qua. */
  const mesh = (f, b, h) => {
    const n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / h) + 1), [X, Y, Z] = n, F = new Float32Array(X * Y * Z).fill(9), B = 6, R = B * h * .95 + .6, id = (i, j, k) => i + X * (j + Y * k);
    for (let k = 0; k < Z; k += B) for (let j = 0; j < Y; j += B) for (let i = 0; i < X; i += B) { const c = f(b[0] + (i + B / 2) * h, b[1] + (j + B / 2) * h, b[2] + (k + B / 2) * h); if (Math.abs(c) > R) { if (c < 0) for (let r = k; r < Math.min(Z, k + B); r++) for (let q = j; q < Math.min(Y, j + B); q++) F.fill(-9, id(i, q, r), id(Math.min(X, i + B), q, r)); continue; } for (let r = k; r < Math.min(Z, k + B); r++) for (let q = j; q < Math.min(Y, j + B); q++) for (let p = i; p < Math.min(X, i + B); p++) F[id(p, q, r)] = f(b[0] + p * h, b[1] + q * h, b[2] + r * h); }
    const V = new Int32Array(X * Y * Z).fill(-1), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float32Array(8);
    for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) { let m = 0; for (let c = 0; c < 8; c++) { g[c] = F[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (g[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; let x = 0, y = 0, z = 0, q = 0; for (const [a, c] of E) if ((g[a] < 0) !== (g[c] < 0)) { const t = g[a] / (g[a] - g[c]); x += lerp(a & 1, c & 1, t); y += lerp(a >> 1 & 1, c >> 1 & 1, t); z += lerp(a >> 2, c >> 2, t); q++; } V[id(i, j, k)] = P.length / 3; P.push(b[0] + (i + x / q) * h, b[1] + (j + y / q) * h, b[2] + (k + z / q) * h); }
    const st = [1, X, X * Y]; for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = id(i, j, k), s = F[o] < 0; for (let a = 0; a < 3; a++) { if (s === F[o + st[a]] < 0) continue; const u = st[(a + 1) % 3], v = st[(a + 2) % 3], A = V[o], C1 = V[o - u], D = V[o - u - v], G = V[o - v]; if (A < 0 || C1 < 0 || D < 0 || G < 0) continue; s ? I.push(A, C1, D, A, D, G) : I.push(A, D, C1, A, G, D); } }
    return { P, I };
  };
  const geo = (f, parts, col) => {
    const P = [], I = [], K = [], N = []; for (const [b, h] of parts) { const m = mesh(f, b, h), o = P.length / 3; for (const v of m.P) P.push(v); for (const i of m.I) I.push(i + o); }
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], e = .12, c = f(x, y, z), u = f(x + e, y, z) - c, v = f(x, y + e, z) - c, w = f(x, y, z + e) - c, l = H(u, v, w) || 1; N.push(u / l, v / l, w / l); if (col) K.push(...col(x, y, z, u / l, v / l, w / l)); }
    const g = new THREE.SphereGeometry(1, 3, 2), A = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.deleteAttribute('uv'); g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); if (col) g.setAttribute('color', A(K, 4)); g.setIndex(I); return g;
  };
  const MODEL = 'assets/models/patient-glb.js', part = {}; let state = 0; const wait = [];
  /** Nạp mô hình một lần duy nhất: thẻ script → Base64 → ArrayBuffer → GLTFLoader.parse. */
  const load = f => {
    if (state === 2) return f(); wait.push(f); if (state === 1) return; state = 1; const s = document.createElement('script'); s.src = MODEL; s.onerror = () => { state = 0; wait.length = 0; s.remove(); };
    s.onload = () => { const X = window.PATIENT_TEX, b = atob(window.PATIENT_GLB), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); delete window.PATIENT_GLB; delete window.PATIENT_TEX; s.remove(); new THREE.GLTFLoader().parse(a.buffer, '', g => { g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) part[o.name] = o; }); Promise.all(Object.entries(X).map(([k, v]) => pic(k, v))).then(() => { state = 2; for (const q of wait.splice(0)) q(); }); }, () => { state = 0; }); }; document.head.append(s);
  };
  /** Ảnh dán của da, tóc, lông mày: nằm trong cùng tệp mô hình dưới dạng data URI nên file:// vẫn dùng được. */
  const tex = {}, pic = (k, src) => new Promise(ok => { const i = new Image(); i.onload = () => { const lo = G3.q0 === 0 && k === 'da' && matchMedia('(pointer:coarse)').matches; let q = i; if (lo) { q = document.createElement('canvas'); q.width = q.height = 1024; q.getContext('2d').drawImage(i, 0, 0, 1024, 1024); } const t = tex[k] = new THREE.Texture(q); if (k !== 'san') t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ok(); }; i.onerror = ok; i.src = src; });
  /* CỬA SỔ NHÌN TRONG. Da và quần là mặt đục như thật; phần nằm giữa mắt người xem và cơ quan cần xem được mở ra thành ô bầu dục.
     Ô luôn quay về phía máy quay nên xoay hướng nào cũng thấy bên trong. lc: tâm, lr: nửa bề ngang và nửa bề dọc (cm), lk: độ mở 0 → 1. */
  const V0 = `uniform vec3 lc, lo; uniform vec2 lr; uniform float lk, ls; varying vec3 vB; varying vec3 vA;`,
    V1 = `vB = position * ls + lo; { vec3 w = (modelMatrix * vec4((lc - lo) / ls, 1.)).xyz, e = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : cameraPosition - w; vA = normalize(transpose(mat3(modelMatrix)) * e); }`,
    F0 = `uniform vec3 lc; uniform vec2 lr; uniform float lk, lz; varying vec3 vB; varying vec3 vA;
      float cua() { vec3 d = vB - lc, a = normalize(vA); float t = dot(d, a); if (lk < .004 || t < -1.) return 9.; vec3 q = d - a * t, z = vec3(0., 0., 1.) - a * a.z; float l = length(z); z = l > .02 ? z / l : vec3(0., 1., 0.); float y = dot(q, z), x = length(q - z * y); vec2 r = lr * lk; vec2 k = pow(abs(vec2(x, y)) / r, vec2(2.7)); return (pow(k.x + k.y, .37037) - 1.) * min(r.x, r.y); }`;
  /** Gắn cửa sổ vào một vật liệu. skin: thêm ánh hồng ở viền như da thật. */
  const cut = (m, U, s, o, skin) => { m.side = THREE.DoubleSide; m.onBeforeCompile = h => { Object.assign(h.uniforms, U, { ls: { value: s }, lo: { value: o } }); h.vertexShader = V0 + '\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + V1); h.fragmentShader = F0 + '\n' + h.fragmentShader
    .replace('#include <map_fragment>', `float cw = cua(); if (cw < 0. || vB.z > lz) discard;\n#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(.36, .105, .085); else { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .13, .10), smoothstep(1., .5, cw) * .42); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .74, .58), smoothstep(.55, .4, cw)); ${skin ? '' : 'float bz = vB.z - vB.y * .05; diffuseColor.rgb *= bz < 18.6 ? (bz > 18.2 ? .72 : 1.08) : 1.; '}}`)
    .replace('#include <opaque_fragment>', skin ? 'if (gl_FrontFacing) { float fr = pow(clamp(1. - abs(dot(normal, normalize(vViewPosition))), 0., 1.), 2.5); outgoingLight += diffuseColor.rgb * vec3(.55, .2, .13) * fr; }\n#include <opaque_fragment>' : '#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'cua' + (skin ? 1 : 0); return m; };
  /** Bóng đổ: khi mở cửa sổ thì ánh sáng lọt được vào trong, nên vùng quanh cơ quan không che sáng. */
  const shade = (U, s, o) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = h => { Object.assign(h.uniforms, U, { ls: { value: s }, lo: { value: o } }); h.vertexShader = 'uniform vec3 lo; uniform float ls; varying vec3 vB;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position * ls + lo;'); h.fragmentShader = 'uniform vec3 lc; uniform vec2 lr; uniform float lk, lz; varying vec3 vB;\n' + h.fragmentShader.replace('void main() {', 'void main() { { vec3 d = (vB - lc) / vec3(lr.x * 1.5, lr.x * 1.5, lr.y * 1.2); if (lk > .3 && dot(d, d) < 1. || vB.z > lz) discard; }'); }; m.customProgramCacheKey = () => 'cuabong'; return m; };
  /** Vách trong của khoang bụng dưới và khoang chậu: che khe hở giữa mép da và mép quần khi nhìn từ trong ra. Chỉ vẽ mặt trong nên không bao giờ lộ ra ngoài. */
  const lining = U => { const g = new THREE.CylinderGeometry(1, 1, 1, 56, 18, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), z = 12.5 + 28.5 * (.5 - p.getY(i)), c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7) ** -.37037, e = z > 30 ? Math.sqrt(Math.max(0, 1 - ((z - 30) / 11) ** 2)) : 1; p.setXYZ(i, c * r * e * lerp(12.3, 15.6, smooth((z - 12) / 12)), (yy => yy > 0 ? yy * lerp(1, .45, smooth((z - 24) / 9)) : yy)(.4 - s * r * e * lerp(8.9, 9.9, smooth((z - 12) / 7))), z); } /* phía trước phần chậu thu lại để không nhô qua quần */ g.computeVertexNormals(); const m = new THREE.Mesh(g, cut(new THREE.MeshStandardMaterial({ roughness: .8 }), U, 1, V3(), false)); m.material.side = THREE.BackSide; return m; };
  const WEAR = {
    da: () => G3.q0 ? new THREE.MeshPhysicalMaterial({ map: tex.da, color: '#f3ebe3', bumpMap: tex.san, bumpScale: 1.6, roughness: .5, clearcoat: .06, clearcoatRoughness: .5 }) : new THREE.MeshStandardMaterial({ map: tex.da, color: '#f3ebe3', roughness: .55 }),
    quan: () => new THREE.MeshStandardMaterial({ color: UI.theme === 'light' ? '#6f9dbb' : '#5b8caa', roughness: .92 }),
    toc: () => new THREE.MeshStandardMaterial({ map: tex.toc, color: '#8d8782', roughness: .58, side: THREE.DoubleSide, alphaTest: .3, alphaToCoverage: true }),
    may: () => new THREE.MeshStandardMaterial({ map: tex.may, color: '#6a625c', roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    mi: () => new THREE.MeshStandardMaterial({ map: tex.mi, color: '#555', roughness: .8, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  };
  /** Chỉnh kích thước cơ quan cho hợp với người cao 170 cm: [tỉ lệ theo x, y, z], [điểm giữ nguyên chỗ] (cm).
      Tim khoảng 10 × 10 × 13 cm kể cả gốc mạch lớn; dạ dày sau bữa ăn nhẹ, nằm lệch trái dưới vòm hoành; bàng quang chứa vừa phải khoảng 200 ml, ngay sau xương mu. */
  const FITO = { tim: [[.92, .92, .92], [2, 1, -5]], 'da-day': [[1.12, 1.06, 1.14], [6.5, 2.5, -1]], 'bang-quang': [[1.3, 1.2, 1.55], [0, 0, 34.6]] };
  const phys = (color, o) => new THREE.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .3, ...o }), LOOK = {
    suon: () => phys('#eadfc4', { roughness: .62, clearcoat: .1 }), song: () => phys('#ddd0b2', { roughness: .66, clearcoat: .1 }), tim: () => phys('#8e1c22', { roughness: .36, clearcoat: .6 }), 'khi-quan': () => phys('#d9c3ae'), 'thanh-quan': () => phys('#cfd8dc'), 'da-day': () => phys('#c98672'), 'bang-quang': () => phys('#c9b36c'), giap: () => phys('#b4553f', { roughness: .4 }),
    'phoi-phai': () => phys('#e2989a', { transparent: true, opacity: .62, depthWrite: false, roughness: .55 }) }; LOOK['phoi-trai'] = LOOK['phoi-phai'];
  return {
    geo, load, get ready() { return state === 2; },
    /** Dựng người bệnh: pose 'ha' hoặc 'gio' là tay hạ, tay giơ; parts là các cơ quan cần hiện; win = [tâm, [nửa ngang, nửa dọc]] của cửa sổ nhìn trong (cm). */
    man(pose, parts, win = [[0, 1, -9], [12.5, 17]], done) {
      const g = new THREE.Group(), U = { lc: { value: V3(...win[0]) }, lr: { value: new THREE.Vector2(...win[1]) }, lk: { value: Body.k }, lz: { value: 1e3 } }, fill = () => {
        const M = {}, put = (n, m, o) => { const s = part[n], q = new THREE.Mesh(s.geometry, m); q.position.copy(s.position); q.scale.copy(s.scale); if (FITO[n]) { const [k, c] = FITO[n], K = V3(...k), P = V3(...c); q.scale.multiply(K); q.position.sub(P).multiply(K).add(P); } q.renderOrder = o; q.castShadow = q.receiveShadow = o === 0; g.add(q); return q; }; for (const n of parts) { const m = LOOK[n](); M[n] = put(n, m, m.transparent ? 1 : 0); }
        for (const [n, w] of [['vo-' + pose, 'da'], ['quan', 'quan']]) { const s = part[n]; (M[w] = put(n, cut(WEAR[w](), U, s.scale.x, s.position, w === 'da'), 0)).customDepthMaterial = shade(U, s.scale.x, s.position); } if (win[0][2] + win[1][1] > 14) g.add(lining(U)); for (const n of ['toc', 'may', 'mi']) put(n, WEAR[n](), n === 'toc' ? 0 : 1).receiveShadow = true; g.userData.M = M; done?.(M);
      };
      g.userData.U = U; if (state === 2) fill(); else { const now = G3.gen; load(() => { if (G3.gen === now) rebuild(); }); } return g;
    },
    /** Độ mở hiện tại của cửa sổ và độ mở cần tới; gọi look mỗi khung hình để cửa sổ mở, khép êm. */
    k: 0, look(g, v, dt) { const e = v - Body.k; if (Math.abs(e) > .002) { Body.k += e * Math.min(1, dt * 4.5); G3.shT = performance.now() + 200; wake(200); } else Body.k = v; g.userData.U.lk.value = Body.k; },
    /** Thân người bị cắt ngang ngực, giữ phần phía đầu; mặt cắt là ảnh dựng từ chính các mô hình cơ quan tại z = −7,6 cm. Tay giơ lên khỏi mặt cắt. */
    slab() { const g = Body.man('gio', []); g.userData.U.lk = { value: 0 }; g.userData.U.lz.value = -7.6; const M = g.userData.M; if (M) { g.remove(M.quan); const p = new THREE.Mesh(new THREE.PlaneGeometry(42, 24.5), new THREE.MeshStandardMaterial({ map: tex.lat, roughness: .5, transparent: true, alphaTest: .5 })); p.position.set(0, .35, -7.58); p.receiveShadow = true; g.add(p); } return g; },
    /** Khối u bờ không đều, bán kính r cm. */
    tumor: r => { const f = (x, y, z) => H(x, y, z) - r * (1 + .16 * Math.sin(x * 2.6 + 1) * Math.sin(y * 2.9) + .13 * Math.sin(z * 3.3 + x * 1.7)), m = new THREE.Mesh(geo(f, [[[-r * 1.5, -r * 1.5, -r * 1.5, r * 1.5, r * 1.5, r * 1.5], r / 7]]), new THREE.MeshStandardMaterial({ color: '#e0405f', emissive: '#c8284a', emissiveIntensity: .35, roughness: .5 })); m.castShadow = true; return m; },
  };
})();
